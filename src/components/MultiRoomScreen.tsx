import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Check,
  ChevronLeft,
  Copy,
  Crown,
  Play,
  RotateCcw,
  Send,
  Settings,
  Tag,
  Trophy,
  UserMinus,
  Users,
} from 'lucide-react';
import type { GameSettings } from '../types/metro';
import {
  applyBackspaceToStrokes,
  decomposeStringToKeystrokes,
  evaluateKoreanTyping,
  mapPhysicalKeyToKorean,
} from '../utils/hangulEngine';
import {
  MULTI_MODE_LABELS,
  addBotToRoom,
  leaveMultiRoom,
  recordMultiMatchOutcome,
  removeBotFromRoom,
  resetRoomToWaiting,
  sendRoomChat,
  startMultiRace,
  subscribeMultiRoom,
  togglePlayerReady,
  updateBotsBatch,
  updatePlayerRaceProgress,
  type MultiIdentity,
  type MultiPlayer,
  type MultiRoom,
} from '../utils/multiplayer';
import { soundEngine } from '../utils/sound';
import { formatDuration } from '../utils/storage';
import { SpeedometerGauge } from './SpeedometerGauge';

interface MultiRoomScreenProps {
  roomId: string;
  identity: MultiIdentity;
  spectatingInitial: boolean;
  settings: GameSettings;
  onExit: () => void;
  onOpenSettings: () => void;
  onShowToast: (msg: string) => void;
}

export const MultiRoomScreen: React.FC<MultiRoomScreenProps> = ({
  roomId,
  identity,
  spectatingInitial,
  settings,
  onExit,
  onOpenSettings,
  onShowToast,
}) => {
  const [room, setRoom] = useState<MultiRoom | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [chatText, setChatText] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [isMobileLayout, setIsMobileLayout] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 900 : false
  );

  // Typing state during race
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [typedStrokes, setTypedStrokes] = useState<string[]>([]);
  const [imeValue, setImeValue] = useState('');
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [shakeError, setShakeError] = useState(false);
  const [localFinished, setLocalFinished] = useState(false);
  const [localFinishTimeMs, setLocalFinishTimeMs] = useState(0);

  const prevImeLengthRef = useRef(0);
  const prevImeMatchedRef = useRef(0);
  const advanceRef = useRef<() => void>(() => {});
  const raceIdRef = useRef<number>(0);
  const recordedOutcomeRef = useRef<number>(0);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const sync = () => setIsMobileLayout(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const unsub = subscribeMultiRoom(roomId, (nextRoom) => {
      if (!nextRoom) {
        setNotFound(true);
        setRoom(null);
        return;
      }
      setNotFound(false);
      setRoom(nextRoom);
    });
    return () => unsub();
  }, [roomId]);

  // Reset local race state whenever a new match starts
  useEffect(() => {
    if (!room) return;
    if (room.status === 'playing' && room.startedAt !== raceIdRef.current) {
      raceIdRef.current = room.startedAt;
      recordedOutcomeRef.current = 0;
      setCurrentIndex(0);
      setCompletedCount(0);
      setTypedStrokes([]);
      setImeValue('');
      prevImeLengthRef.current = 0;
      prevImeMatchedRef.current = 0;
      setTotalKeystrokes(0);
      setCorrectKeystrokes(0);
      setLocalFinished(false);
      setLocalFinishTimeMs(0);
    }
  }, [room?.status, room?.startedAt]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [room?.chat.length]);

  // Clock tick during countdown & active race
  useEffect(() => {
    if (!room || room.status !== 'playing') return;
    const id = window.setInterval(() => setNowMs(Date.now()), 80);
    return () => window.clearInterval(id);
  }, [room?.status]);

  const myPlayer = useMemo(
    () => room?.players.find((p) => p.id === identity.id) ?? null,
    [room?.players, identity.id]
  );
  const isHost = Boolean(myPlayer?.isHost);
  const isSpectating = spectatingInitial || !myPlayer;

  const isCountingDown = Boolean(room && room.status === 'playing' && nowMs < room.startedAt);
  const countdownSec = room ? Math.max(1, Math.ceil((room.startedAt - nowMs) / 1000)) : 3;
  const elapsedMs =
    room && room.status === 'playing' && nowMs >= room.startedAt
      ? localFinished
        ? localFinishTimeMs
        : nowMs - room.startedAt
      : 0;

  const words = room?.words ?? [];
  const currentWord = words[currentIndex] ?? words[0];
  const isEnglishMode = room?.mode === 'english';
  const isMemoryMode = room?.mode === 'memory';
  const targetText = currentWord ? (isEnglishMode ? currentWord.en : currentWord.name) : '';

  const evaluation = useMemo(
    () => evaluateKoreanTyping(targetText, typedStrokes),
    [targetText, typedStrokes]
  );

  const accuracy =
    totalKeystrokes === 0
      ? 100
      : Math.max(0, Math.min(100, Math.round((correctKeystrokes / totalKeystrokes) * 100)));

  const cpm =
    elapsedMs > 400 ? Math.round((correctKeystrokes / (elapsedMs / 1000)) * 60) : 0;

  // Host simulates AI bots smoothly during live race
  useEffect(() => {
    if (!room || !isHost || room.status !== 'playing') return;
    const bots = room.players.filter((p) => p.isBot);
    if (bots.length === 0) return;

    const totalWords = room.words.length;
    const botSpeeds = new Map<string, number>();
    bots.forEach((b, idx) => {
      // Varied realistic bot speed: ~240–390 CPM (~2.1 to 3.4 sec per word)
      botSpeeds.set(b.id, 240 + ((idx * 55 + 45) % 160));
    });

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - room.startedAt;
      if (elapsed < 0) return;
      const updates: Record<
        string,
        { progress: number; cpm: number; finished: boolean; finishTimeMs: number }
      > = {};

      for (const b of bots) {
        if (b.finished) continue;
        const speedCpm = botSpeeds.get(b.id) ?? 280;
        const msPerWord = Math.max(1400, Math.round((9 / (speedCpm / 60)) * 1000));
        const expectedDone = Math.min(totalWords, Math.floor(elapsed / msPerWord));
        if (expectedDone > b.progress) {
          const done = expectedDone >= totalWords;
          updates[b.id] = {
            progress: expectedDone,
            cpm: speedCpm + Math.floor(Math.random() * 24 - 12),
            finished: done,
            finishTimeMs: done ? elapsed : 0,
          };
        }
      }

      if (Object.keys(updates).length > 0) {
        void updateBotsBatch(room.id, updates);
      }
    }, 900);

    return () => window.clearInterval(interval);
  }, [room, isHost]);

  const advanceWord = useCallback(() => {
    if (!room || isSpectating || localFinished || isCountingDown) return;
    const nextDone = completedCount + 1;
    const nowElapsed = Math.max(1, Date.now() - room.startedAt);
    const liveCpm = Math.round((correctKeystrokes / Math.max(0.5, nowElapsed / 1000)) * 60);
    const finished = nextDone >= words.length;

    setCompletedCount(nextDone);
    setTypedStrokes([]);
    setImeValue('');
    prevImeLengthRef.current = 0;
    prevImeMatchedRef.current = 0;
    soundEngine.playStationArrival(settings.typeSoundVolume);

    if (finished) {
      setLocalFinished(true);
      setLocalFinishTimeMs(nowElapsed);
    } else {
      setCurrentIndex((prev) => prev + 1);
    }

    void updatePlayerRaceProgress(room.id, identity.id, {
      progress: nextDone,
      cpm: liveCpm,
      accuracy,
      finished,
      finishTimeMs: finished ? nowElapsed : 0,
    }).then(({ isWinner }) => {
      if (finished && recordedOutcomeRef.current !== room.startedAt) {
        recordedOutcomeRef.current = room.startedAt;
        void recordMultiMatchOutcome(identity, isWinner, liveCpm);
      }
    });
  }, [
    accuracy,
    completedCount,
    correctKeystrokes,
    identity,
    isCountingDown,
    isSpectating,
    localFinished,
    room,
    settings.typeSoundVolume,
    words.length,
  ]);

  advanceRef.current = advanceWord;

  useEffect(() => {
    if (
      room?.status === 'playing' &&
      !isSpectating &&
      !localFinished &&
      !isCountingDown &&
      settings.advanceMode === 'auto' &&
      evaluation.isExactMatch &&
      typedStrokes.length > 0
    ) {
      const id = window.setTimeout(() => advanceRef.current(), 75);
      return () => window.clearTimeout(id);
    }
  }, [
    room?.status,
    isSpectating,
    localFinished,
    isCountingDown,
    settings.advanceMode,
    evaluation.isExactMatch,
    typedStrokes.length,
    currentIndex,
  ]);

  const handleImeChange = useCallback(
    (nextVal: string) => {
      if (!room || room.status !== 'playing' || isSpectating || localFinished || isCountingDown) {
        return;
      }
      setImeValue(nextVal);
      const strokes = isEnglishMode
        ? Array.from(nextVal)
        : decomposeStringToKeystrokes(nextVal);
      setTypedStrokes(strokes);

      const nextEval = evaluateKoreanTyping(targetText, strokes);
      const prevLen = prevImeLengthRef.current;
      const prevMatched = prevImeMatchedRef.current;
      prevImeLengthRef.current = strokes.length;
      prevImeMatchedRef.current = nextEval.matchedKeystrokes;

      if (strokes.length > prevLen) {
        const added = strokes.length - prevLen;
        setTotalKeystrokes((k) => k + added);
        if (nextEval.matchedKeystrokes > prevMatched && !nextEval.hasAnyError) {
          setCorrectKeystrokes((k) => k + (nextEval.matchedKeystrokes - prevMatched));
          soundEngine.playKeyClick(settings.typeSoundVolume);
        } else if (nextEval.hasAnyError) {
          soundEngine.playError(settings.errorSoundVolume);
          setShakeError(true);
          window.setTimeout(() => setShakeError(false), 180);
        } else {
          soundEngine.playKeyClick(settings.typeSoundVolume);
        }
      }
    },
    [
      isCountingDown,
      isEnglishMode,
      isSpectating,
      localFinished,
      room,
      settings.errorSoundVolume,
      settings.typeSoundVolume,
      targetText,
    ]
  );

  // Desktop keyboard typing listener during active race
  useEffect(() => {
    if (
      !room ||
      room.status !== 'playing' ||
      isSpectating ||
      localFinished ||
      isCountingDown
    ) {
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        setTypedStrokes((prev) => applyBackspaceToStrokes(prev, settings.backspaceMode));
        return;
      }

      if (e.key === 'Enter' || (e.key === ' ' && !targetText.includes(' '))) {
        e.preventDefault();
        if (evaluation.isExactMatch) {
          advanceRef.current();
        } else if (typedStrokes.length > 0) {
          soundEngine.playError(settings.errorSoundVolume);
          setShakeError(true);
          window.setTimeout(() => setShakeError(false), 180);
        }
        return;
      }

      let stroke: string | null = null;
      if (isEnglishMode) {
        if (e.key.length === 1) stroke = e.key;
      } else {
        stroke = mapPhysicalKeyToKorean(e.code, e.shiftKey, settings.hangulLayout);
      }
      if (!stroke) return;

      e.preventDefault();
      setTypedStrokes((prev) => {
        const next = [...prev, stroke!];
        const nextEval = evaluateKoreanTyping(targetText, next);
        const prevEval = evaluateKoreanTyping(targetText, prev);
        setTotalKeystrokes((k) => k + 1);
        if (nextEval.matchedKeystrokes > prevEval.matchedKeystrokes && !nextEval.hasAnyError) {
          setCorrectKeystrokes((k) => k + 1);
          soundEngine.playKeyClick(settings.typeSoundVolume);
        } else {
          soundEngine.playError(settings.errorSoundVolume);
          setShakeError(true);
          window.setTimeout(() => setShakeError(false), 180);
        }
        return next;
      });
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    evaluation.isExactMatch,
    isCountingDown,
    isEnglishMode,
    isSpectating,
    localFinished,
    room,
    settings.errorSoundVolume,
    settings.hangulLayout,
    settings.typeSoundVolume,
    targetText,
    typedStrokes.length,
  ]);

  const handleLeave = async () => {
    if (!isSpectating) {
      await leaveMultiRoom(roomId, identity.id);
    }
    onExit();
  };

  const handleCopyInvite = async () => {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.id);
      onShowToast(`초대 코드 '${room.id}'를 복사했습니다! 친구에게 공유해 보세요.`);
    } catch {
      onShowToast(`초대 코드: ${room.id}`);
    }
  };

  const handleStart = async () => {
    if (!room) return;
    const res = await startMultiRace(room.id);
    if (!res.ok && res.error) {
      onShowToast(res.error);
    }
  };

  const handleAddBot = async () => {
    if (!room) return;
    const res = await addBotToRoom(room.id);
    if (!res.ok && res.error) onShowToast(res.error);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!room || !chatText.trim()) return;
    const msg = chatText;
    setChatText('');
    await sendRoomChat(room.id, identity, msg);
  };

  const sortedRacers = useMemo<MultiPlayer[]>(() => {
    if (!room) return [];
    return [...room.players].sort((a, b) => {
      if (a.finished && b.finished) return (a.rank || 99) - (b.rank || 99);
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.progress - a.progress || b.cpm - a.cpm;
    });
  }, [room]);

  if (notFound) {
    return (
      <div className="multi-lobby-screen">
        <div className="setup-backdrop" aria-hidden="true" />
        <div className="multi-empty-state" style={{ margin: 'auto', zIndex: 10 }}>
          <strong>방이 종료되었거나 찾을 수 없습니다.</strong>
          <button type="button" className="multi-create-btn" onClick={onExit}>
            로비로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="multi-lobby-screen">
        <div className="setup-backdrop" aria-hidden="true" />
        <div className="multi-empty-state" style={{ margin: 'auto', zIndex: 10 }}>
          <p>방에 연결하는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="multi-room-screen"
      style={{ '--topic-accent': room.topicColor } as React.CSSProperties}
      onClick={() => {
        if (isMobileLayout && room.status === 'playing' && !isSpectating && !localFinished) {
          mobileInputRef.current?.focus();
        }
      }}
    >
      <div className="setup-backdrop" aria-hidden="true" />

      {/* Top HUD */}
      <header className="gameplay-hud-top">
        <div className="hud-top-left">
          <button
            type="button"
            className="hud-back-btn"
            onClick={(e) => {
              e.stopPropagation();
              void handleLeave();
            }}
          >
            <ChevronLeft size={20} strokeWidth={2.5} aria-hidden="true" />
            <span>나가기</span>
          </button>
          <span className="hud-mode-title">
            {room.title} · {room.courseLabel} ({MULTI_MODE_LABELS[room.mode]})
          </span>
        </div>

        <div className="hud-top-right">
          <button
            type="button"
            className="multi-invite-pill"
            onClick={(e) => {
              e.stopPropagation();
              void handleCopyInvite();
            }}
          >
            <span>초대코드 {room.id}</span>
            <Copy size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="hud-gear-btn"
            aria-label="환경설정"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSettings();
            }}
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* ==================== WAITING ROOM ==================== */}
      {room.status === 'waiting' && (
        <main className="multi-waiting-grid">
          <section className="multi-players-panel">
            <div className="multi-panel-head">
              <h2>
                <Users size={18} aria-hidden="true" />
                <span>
                  참가자 ({room.players.length} / {room.maxPlayers}명)
                </span>
              </h2>
              {isHost && room.players.length < room.maxPlayers && (
                <button
                  type="button"
                  className="multi-bot-btn"
                  onClick={() => void handleAddBot()}
                >
                  <Bot size={15} aria-hidden="true" />
                  <span>AI 봇 추가</span>
                </button>
              )}
            </div>

            <div className="multi-slot-grid">
              {Array.from({ length: room.maxPlayers }).map((_, idx) => {
                const p = room.players[idx];
                if (!p) {
                  return (
                    <div key={idx} className="multi-player-slot is-empty">
                      <span>빈 자리</span>
                    </div>
                  );
                }
                return (
                  <div
                    key={p.id}
                    className={`multi-player-slot ${p.ready ? 'is-ready' : ''} ${
                      p.id === identity.id ? 'is-me' : ''
                    }`}
                  >
                    <div className="multi-slot-top">
                      <span className="multi-slot-avatar" aria-hidden="true">
                        {p.isBot ? <Bot size={17} /> : p.nickname.slice(0, 1).toUpperCase()}
                      </span>
                      <div className="multi-slot-identity">
                        <strong>
                          {p.isHost && <Crown size={14} className="host-crown" />}
                          {p.nickname}
                        </strong>
                        <span>{p.isHost ? '방장' : p.isBot ? 'AI 봇' : '참가자'}</span>
                      </div>
                      {isHost && p.isBot && (
                        <button
                          type="button"
                          className="multi-kick-btn"
                          title="봇 제거"
                          onClick={() => void removeBotFromRoom(room.id, p.id)}
                        >
                          <UserMinus size={14} />
                        </button>
                      )}
                    </div>
                    <span className={`multi-ready-badge ${p.ready ? 'ready' : ''}`}>
                      {p.isHost ? '방장 준비됨' : p.ready ? '준비 완료' : '대기 중'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="multi-waiting-actions">
              {isHost ? (
                <button
                  type="button"
                  className="multi-start-btn"
                  onClick={() => void handleStart()}
                >
                  <Play size={18} fill="currentColor" aria-hidden="true" />
                  <span>게임 시작 ({room.words.length}문제)</span>
                </button>
              ) : myPlayer ? (
                <button
                  type="button"
                  className={`multi-ready-btn ${myPlayer.ready ? 'is-ready' : ''}`}
                  onClick={() => void togglePlayerReady(room.id, identity.id)}
                >
                  <Check size={18} aria-hidden="true" />
                  <span>{myPlayer.ready ? '준비 취소' : '준비 완료'}</span>
                </button>
              ) : null}
            </div>
          </section>

          <aside className="multi-chat-panel">
            <div className="multi-panel-head">
              <h2>대기실 채팅</h2>
            </div>
            <div className="multi-chat-messages">
              {room.chat.map((msg) => (
                <div
                  key={msg.id}
                  className={`multi-chat-line ${msg.senderId === 'system' ? 'is-system' : ''}`}
                >
                  {msg.senderId !== 'system' && <strong>{msg.senderName}</strong>}
                  <span>{msg.text}</span>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form className="multi-chat-form" onSubmit={handleSendChat}>
              <input
                type="text"
                className="auth-input"
                placeholder="메시지를 입력하세요..."
                maxLength={120}
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
              />
              <button type="submit" className="multi-chat-send" aria-label="전송">
                <Send size={16} />
              </button>
            </form>
          </aside>
        </main>
      )}

      {/* ==================== LIVE RACE ==================== */}
      {room.status === 'playing' && (
        <main className="multi-race-main">
          {isCountingDown && (
            <div className="multi-countdown-overlay" role="status">
              <span>곧 시작합니다</span>
              <strong>{countdownSec}</strong>
            </div>
          )}

          {/* Live Race Lanes */}
          <section className="multi-lanes-card" aria-label="실시간 레이스 현황">
            {sortedRacers.map((p, idx) => {
              const pct = words.length > 0 ? Math.min(100, Math.round((p.progress / words.length) * 100)) : 0;
              return (
                <div
                  key={p.id}
                  className={`multi-lane-row ${p.id === identity.id ? 'is-me' : ''}`}
                >
                  <span className={`multi-lane-rank rank-${idx + 1}`}>{idx + 1}</span>
                  <span className="multi-lane-name">
                    {p.isBot ? '🤖 ' : ''}
                    {p.nickname}
                  </span>
                  <div className="multi-lane-track">
                    <div
                      className="multi-lane-fill"
                      style={{
                        width: `${pct}%`,
                        background: p.id === identity.id ? room.topicColor : '#60a5fa',
                      }}
                    />
                  </div>
                  <span className="multi-lane-stats">
                    {p.finished
                      ? `완주 ${formatDuration(p.finishTimeMs)}`
                      : `${p.progress}/${words.length} · ${p.cpm}타`}
                  </span>
                </div>
              );
            })}
          </section>

          {isSpectating ? (
            <div className="multi-spectate-banner">
              <strong>관전 모드</strong>
              <p>진행 중인 경기를 실시간으로 관전하고 있습니다. 경기가 끝나면 다음 판에 참가할 수 있습니다.</p>
            </div>
          ) : localFinished ? (
            <div className="multi-spectate-banner is-done">
              <Trophy size={26} style={{ color: '#facc15' }} />
              <strong>완주 완료! ({formatDuration(localFinishTimeMs)} · {cpm} 타/분)</strong>
              <p>다른 참가자가 완주할 때까지 실시간 순위를 확인하세요.</p>
            </div>
          ) : currentWord ? (
            <div className="topic-widget-wrap" style={{ marginTop: 8 }}>
              <div className="speed-timer-card">
                <div className="speed-metric">
                  <SpeedometerGauge cpm={cpm} accentColor={room.topicColor} />
                  <div className="speed-readout">
                    <strong className="speed-number">{cpm}</strong>
                    <span className="speed-unit">타/분</span>
                  </div>
                </div>
                <div className="timer-metric">
                  <span className="timer-label">
                    {completedCount} / {words.length}
                  </span>
                  <strong className="timer-value">{formatDuration(elapsedMs)}</strong>
                </div>
              </div>

              <div
                className={`topic-signboard ${evaluation.isExactMatch ? 'is-complete' : ''} ${
                  shakeError ? 'shake-error' : ''
                }`}
              >
                <div className="landmark-meta-row">
                  <span className="topic-cat-pill">
                    <Tag size={13} aria-hidden="true" />
                    {currentWord.category}
                  </span>
                  <span className="landmark-desc-text">{currentWord.desc}</span>
                </div>

                <div
                  className={`station-target topic-target-word ${
                    isEnglishMode ? 'is-english' : ''
                  }`}
                  aria-live="off"
                >
                  {evaluation.syllables.map((syl, idx) => {
                    const displayChar = syl.typed
                      ? syl.typed
                      : isMemoryMode
                      ? '○'
                      : syl.expected;
                    const isComposing =
                      syl.status === 'current' && Boolean(syl.typed) && !syl.hasError;
                    return (
                      <span
                        key={idx}
                        className={`syllable-glyph status-${syl.status} ${
                          syl.hasError ? 'has-error' : ''
                        } ${syl.typed && !syl.hasError ? 'has-typed' : ''}`}
                      >
                        {syl.status === 'current' && !evaluation.isExactMatch && (
                          <span className="typing-caret" aria-hidden="true" />
                        )}
                        <span className="glyph-char">
                          {displayChar === ' ' ? '\u00A0' : displayChar}
                        </span>
                        {(syl.hasError || isComposing) && !isMemoryMode && (
                          <span
                            className={`expected-hint ${isComposing ? 'is-composing' : ''}`}
                            aria-hidden="true"
                          >
                            {syl.expected}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>

                <div className="current-station-sub">
                  {evaluation.isExactMatch && settings.advanceMode === 'manual' ? (
                    <span className="press-enter-hint">
                      <kbd>Space</kbd> 또는 <kbd>Enter</kbd> 로 다음 단어
                    </span>
                  ) : (
                    <span className="current-station-en">
                      {isEnglishMode ? currentWord.name : currentWord.en}
                    </span>
                  )}
                </div>
              </div>

              {isMobileLayout && (
                <form
                  className="mobile-input-bar"
                  onClick={(e) => e.stopPropagation()}
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (evaluation.isExactMatch) advanceWord();
                  }}
                >
                  <input
                    ref={mobileInputRef}
                    type="text"
                    className="mobile-station-input"
                    placeholder="여기를 터치해 입력"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    value={imeValue}
                    onChange={(e) => handleImeChange(e.target.value)}
                  />
                  <button
                    type="submit"
                    className={`mobile-submit-btn ${evaluation.isExactMatch ? 'is-ready' : ''}`}
                  >
                    다음
                  </button>
                </form>
              )}
            </div>
          ) : null}
        </main>
      )}

      {/* ==================== POST-MATCH PODIUM ==================== */}
      {room.status === 'finished' && (
        <main className="multi-result-main">
          <div className="multi-result-card">
            <div className="multi-result-header">
              <Trophy size={32} style={{ color: '#facc15' }} />
              <h1>멀티플레이 시상식</h1>
              <p>
                {room.title} · {room.courseLabel}
              </p>
            </div>

            <div className="multi-podium-list">
              {sortedRacers.map((p, idx) => (
                <div
                  key={p.id}
                  className={`multi-podium-row rank-${idx + 1} ${
                    p.id === identity.id ? 'is-me' : ''
                  }`}
                >
                  <span className="multi-podium-medal">
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}위`}
                  </span>
                  <div className="multi-podium-name">
                    <strong>
                      {p.isBot ? '🤖 ' : ''}
                      {p.nickname}
                    </strong>
                    <span>정확도 {p.accuracy}%</span>
                  </div>
                  <div className="multi-podium-metrics">
                    <strong>{p.cpm} 타/분</strong>
                    <span>{formatDuration(p.finishTimeMs)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="multi-result-actions">
              {isHost && (
                <button
                  type="button"
                  className="multi-start-btn"
                  onClick={() => void resetRoomToWaiting(room.id)}
                >
                  <RotateCcw size={17} aria-hidden="true" />
                  <span>대기실로 (재대결)</span>
                </button>
              )}
              <button
                type="button"
                className="btn-secondary-full"
                onClick={() => void handleLeave()}
              >
                로비로 나가기
              </button>
            </div>
          </div>
        </main>
      )}
    </div>
  );
};
