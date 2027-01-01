import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignLeft,
  ArrowRight,
  BookOpen,
  Keyboard,
  RotateCcw,
  Trophy,
  Type,
} from 'lucide-react';
import {
  KOREAN_KEYBOARD_ROWS,
  LONG_PASSAGES,
  POSITION_STAGES,
  SHORT_SENTENCES,
  WORD_PRACTICE_COURSES,
  buildPositionSequence,
  type BasicPracticeTab,
  type PositionKeyTarget,
} from '../data/basicPracticeData';
import type { AuthUser, GameSettings, RunResult } from '../types/metro';
import {
  applyBackspaceToStrokes,
  decomposeStringToKeystrokes,
  evaluateKoreanTyping,
  mapPhysicalKeyToKorean,
} from '../utils/hangulEngine';
import { soundEngine } from '../utils/sound';
import { formatDuration } from '../utils/storage';
import { TopAppBar } from './TopAppBar';

interface BasicPracticeScreenProps {
  user: AuthUser | null;
  userLevel: number;
  settings: GameSettings;
  onSaveResult: (result: RunResult) => void;
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onShowToast: (msg: string) => void;
}

const TABS: { id: BasicPracticeTab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'position', label: '자리 연습', icon: Keyboard },
  { id: 'word', label: '단어 연습', icon: Type },
  { id: 'short', label: '단문 연습', icon: AlignLeft },
  { id: 'long', label: '장문 연습', icon: BookOpen },
];

function countKeystrokes(text: string): number {
  return decomposeStringToKeystrokes(text).length;
}

export const BasicPracticeScreen: React.FC<BasicPracticeScreenProps> = ({
  user,
  userLevel,
  settings,
  onSaveResult,
  onBack,
  onOpenAuth,
  onOpenSettings,
  onShowToast,
}) => {
  const [tab, setTab] = useState<BasicPracticeTab>('position');

  // Sub-selections
  const [posStageIdx, setPosStageIdx] = useState(0);
  const [wordCourseIdx, setWordCourseIdx] = useState(0);
  const [passageIdx, setPassageIdx] = useState(0);

  // Position practice sequence
  const [posSeq, setPosSeq] = useState<PositionKeyTarget[]>(() =>
    buildPositionSequence(POSITION_STAGES[0], 30)
  );
  const [posIndex, setPosIndex] = useState(0);
  const [posLastPressed, setPosLastPressed] = useState<{ code: string; ok: boolean } | null>(null);

  // Word practice state
  const [wordIndex, setWordIndex] = useState(0);
  const [wordStrokes, setWordStrokes] = useState<string[]>([]);
  const [wordIme, setWordIme] = useState('');
  const prevWordLenRef = useRef(0);
  const prevWordMatchedRef = useRef(0);

  // Short & Long sentence input state
  const [shortQueue, setShortQueue] = useState<string[]>(() => [...SHORT_SENTENCES].slice(0, 10));
  const [lineIndex, setLineIndex] = useState(0);
  const [lineInput, setLineInput] = useState('');

  // Shared session metrics
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [totalKeys, setTotalKeys] = useState(0);
  const [correctKeys, setCorrectKeys] = useState(0);
  const [typos, setTypos] = useState(0);
  const [shakeError, setShakeError] = useState(false);
  const [finished, setFinished] = useState(false);

  const sentenceInputRef = useRef<HTMLInputElement | null>(null);
  const wordMobileInputRef = useRef<HTMLInputElement | null>(null);
  const advanceWordRef = useRef<() => void>(() => {});

  const currentStage = POSITION_STAGES[posStageIdx] ?? POSITION_STAGES[0];
  const currentWordCourse = WORD_PRACTICE_COURSES[wordCourseIdx] ?? WORD_PRACTICE_COURSES[0];
  const currentPassage = LONG_PASSAGES[passageIdx] ?? LONG_PASSAGES[0];

  const resetSession = useCallback(
    (nextTab = tab, nextPosIdx = posStageIdx) => {
      setStartedAt(null);
      setElapsedMs(0);
      setTotalKeys(0);
      setCorrectKeys(0);
      setTypos(0);
      setFinished(false);
      setShakeError(false);

      setPosIndex(0);
      setPosLastPressed(null);
      setPosSeq(buildPositionSequence(POSITION_STAGES[nextPosIdx] ?? POSITION_STAGES[0], 30));

      setWordIndex(0);
      setWordStrokes([]);
      setWordIme('');
      prevWordLenRef.current = 0;
      prevWordMatchedRef.current = 0;

      setLineIndex(0);
      setLineInput('');

      if (nextTab === 'short') {
        const shuffled = [...SHORT_SENTENCES];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        setShortQueue(shuffled.slice(0, 10));
      }
    },
    [posStageIdx, tab]
  );

  // Live timer
  useEffect(() => {
    if (startedAt === null || finished) return;
    const id = window.setInterval(() => {
      setElapsedMs(performance.now() - startedAt);
    }, 80);
    return () => window.clearInterval(id);
  }, [startedAt, finished]);

  // Focus text input when switching to short/long
  useEffect(() => {
    if ((tab === 'short' || tab === 'long') && !finished) {
      window.setTimeout(() => sentenceInputRef.current?.focus(), 60);
    }
  }, [tab, lineIndex, passageIdx, finished]);

  const cpm = elapsedMs > 300 ? Math.round((correctKeys / (elapsedMs / 1000)) * 60) : 0;
  const accuracy =
    totalKeys === 0 ? 100 : Math.max(0, Math.min(100, Math.round((correctKeys / totalKeys) * 100)));

  const completePractice = useCallback(
    (label: string, totalItems: number, finalCorrect: number, finalTotal: number, finalTypos: number) => {
      const finalElapsed = startedAt !== null ? Math.max(100, performance.now() - startedAt) : 100;
      const finalCpm = Math.round((finalCorrect / (finalElapsed / 1000)) * 60);
      const finalAcc =
        finalTotal === 0 ? 100 : Math.max(0, Math.min(100, Math.round((finalCorrect / finalTotal) * 100)));
      setElapsedMs(finalElapsed);
      setFinished(true);
      soundEngine.playStationArrival(settings.typeSoundVolume);

      onSaveResult({
        lineId: `practice-${tab}`,
        lineName: `기본 연습 · ${label}`,
        lineFullName: `기본 타자 연습 (${label})`,
        lineBadge: '연',
        lineColor: '#34d399',
        directionLabel: label,
        playMode: 'typing',
        runMode: 'normal',
        startStation: '1단계',
        endStation: `${totalItems}완료`,
        finalStation: '완주',
        completedStations: totalItems,
        totalStations: totalItems,
        elapsedMs: finalElapsed,
        cpm: finalCpm,
        accuracy: finalAcc,
        typos: finalTypos,
        transfersUsed: 0,
        status: 'completed',
        timestamp: Date.now(),
      });
    },
    [onSaveResult, settings.typeSoundVolume, startedAt, tab]
  );

  // ==================== 1. POSITION MODE KEYBOARD HANDLER ====================
  const handlePositionKeyAttempt = useCallback(
    (code: string, shiftKey: boolean) => {
      if (finished) return;
      const target = posSeq[posIndex];
      if (!target) return;

      if (startedAt === null) setStartedAt(performance.now());
      const matched = code === target.code && Boolean(target.shift) === shiftKey;
      const nextTotal = totalKeys + 1;
      setTotalKeys(nextTotal);

      if (matched) {
        const nextCorrect = correctKeys + 1;
        setCorrectKeys(nextCorrect);
        setPosLastPressed({ code, ok: true });
        soundEngine.playKeyClick(settings.typeSoundVolume);
        if (posIndex + 1 >= posSeq.length) {
          completePractice(currentStage.name, posSeq.length, nextCorrect, nextTotal, typos);
        } else {
          setPosIndex((i) => i + 1);
        }
      } else {
        const nextTypos = typos + 1;
        setTypos(nextTypos);
        setPosLastPressed({ code, ok: false });
        soundEngine.playError(settings.errorSoundVolume);
        setShakeError(true);
        window.setTimeout(() => setShakeError(false), 180);
      }
    },
    [
      completePractice,
      correctKeys,
      currentStage.name,
      finished,
      posIndex,
      posSeq,
      settings.errorSoundVolume,
      settings.typeSoundVolume,
      startedAt,
      totalKeys,
      typos,
    ]
  );

  useEffect(() => {
    if (tab !== 'position' || finished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;
      if (!e.code.startsWith('Key')) return;
      e.preventDefault();
      handlePositionKeyAttempt(e.code, e.shiftKey);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, finished, handlePositionKeyAttempt]);

  // ==================== 2. WORD MODE LOGIC ====================
  const currentWord = currentWordCourse.words[wordIndex] ?? currentWordCourse.words[0];
  const nextWord = currentWordCourse.words[wordIndex + 1] ?? null;
  const wordEval = useMemo(
    () => evaluateKoreanTyping(currentWord, wordStrokes),
    [currentWord, wordStrokes]
  );

  const advanceWord = useCallback(() => {
    if (finished) return;
    setWordStrokes([]);
    setWordIme('');
    prevWordLenRef.current = 0;
    prevWordMatchedRef.current = 0;
    soundEngine.playStationArrival(settings.typeSoundVolume);

    if (wordIndex + 1 >= currentWordCourse.words.length) {
      completePractice(
        `단어 · ${currentWordCourse.name}`,
        currentWordCourse.words.length,
        correctKeys,
        totalKeys,
        typos
      );
    } else {
      setWordIndex((i) => i + 1);
    }
  }, [
    completePractice,
    correctKeys,
    currentWordCourse.name,
    currentWordCourse.words.length,
    finished,
    settings.typeSoundVolume,
    totalKeys,
    typos,
    wordIndex,
  ]);

  advanceWordRef.current = advanceWord;

  useEffect(() => {
    if (
      tab === 'word' &&
      !finished &&
      settings.advanceMode === 'auto' &&
      wordEval.isExactMatch &&
      wordStrokes.length > 0
    ) {
      const id = window.setTimeout(() => advanceWordRef.current(), 75);
      return () => window.clearTimeout(id);
    }
  }, [tab, finished, settings.advanceMode, wordEval.isExactMatch, wordStrokes.length, wordIndex]);

  useEffect(() => {
    if (tab !== 'word' || finished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target === wordMobileInputRef.current || e.isComposing) return;
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        setWordStrokes((prev) => applyBackspaceToStrokes(prev, settings.backspaceMode));
        return;
      }

      if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        if (wordEval.isExactMatch) {
          advanceWordRef.current();
        } else if (wordStrokes.length > 0) {
          soundEngine.playError(settings.errorSoundVolume);
          setShakeError(true);
          window.setTimeout(() => setShakeError(false), 180);
        }
        return;
      }

      const mapped = mapPhysicalKeyToKorean(e.code, e.shiftKey, settings.hangulLayout);
      if (!mapped) return;
      e.preventDefault();
      if (startedAt === null) setStartedAt(performance.now());

      setWordStrokes((prev) => {
        const next = [...prev, mapped];
        const nextEval = evaluateKoreanTyping(currentWord, next);
        const prevEval = evaluateKoreanTyping(currentWord, prev);
        setTotalKeys((k) => k + 1);
        if (nextEval.matchedKeystrokes > prevEval.matchedKeystrokes && !nextEval.hasAnyError) {
          setCorrectKeys((k) => k + 1);
          soundEngine.playKeyClick(settings.typeSoundVolume);
        } else {
          setTypos((t) => t + 1);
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
    tab,
    finished,
    currentWord,
    settings.backspaceMode,
    settings.errorSoundVolume,
    settings.hangulLayout,
    settings.typeSoundVolume,
    startedAt,
    wordEval.isExactMatch,
    wordStrokes.length,
  ]);

  const handleWordMobileChange = (val: string) => {
    if (finished) return;
    if (startedAt === null && val.length > 0) setStartedAt(performance.now());
    setWordIme(val);
    const strokes = decomposeStringToKeystrokes(val);
    setWordStrokes(strokes);
    const nextEval = evaluateKoreanTyping(currentWord, strokes);
    const prevLen = prevWordLenRef.current;
    const prevMatched = prevWordMatchedRef.current;
    prevWordLenRef.current = strokes.length;
    prevWordMatchedRef.current = nextEval.matchedKeystrokes;
    if (strokes.length > prevLen) {
      setTotalKeys((k) => k + (strokes.length - prevLen));
      if (nextEval.matchedKeystrokes > prevMatched && !nextEval.hasAnyError) {
        setCorrectKeys((k) => k + (nextEval.matchedKeystrokes - prevMatched));
        soundEngine.playKeyClick(settings.typeSoundVolume);
      } else if (nextEval.hasAnyError) {
        setTypos((t) => t + 1);
        soundEngine.playError(settings.errorSoundVolume);
      }
    }
  };

  // ==================== 3 & 4. SHORT / LONG SENTENCE LOGIC ====================
  const activeLines = tab === 'short' ? shortQueue : currentPassage.lines;
  const targetLine = activeLines[lineIndex] ?? '';
  const nextLine = activeLines[lineIndex + 1] ?? null;

  const handleSentenceChange = (val: string) => {
    if (finished) return;
    if (startedAt === null && val.length > 0) setStartedAt(performance.now());
    const prevStrokes = countKeystrokes(lineInput);
    const nextStrokes = countKeystrokes(val);
    setLineInput(val);

    if (nextStrokes > prevStrokes) {
      const diff = nextStrokes - prevStrokes;
      setTotalKeys((k) => k + diff);
      const lastCharIdx = val.length - 1;
      const expectedChar = targetLine[lastCharIdx];
      const typedChar = val[lastCharIdx];
      if (expectedChar === typedChar) {
        setCorrectKeys((k) => k + diff);
        soundEngine.playKeyClick(settings.typeSoundVolume);
      } else {
        // Count partial Hangul composition as non-error until next char
        const isLastTypingChar = lastCharIdx === val.length - 1;
        const targetStrokesPrefix = decomposeStringToKeystrokes(targetLine.slice(0, val.length));
        const valStrokes = decomposeStringToKeystrokes(val);
        const prefixMatches = valStrokes.every((s, idx) => targetStrokesPrefix[idx] === s);
        if (isLastTypingChar && prefixMatches) {
          setCorrectKeys((k) => k + diff);
          soundEngine.playKeyClick(settings.typeSoundVolume);
        } else {
          setTypos((t) => t + 1);
          soundEngine.playError(settings.errorSoundVolume);
        }
      }
    }
  };

  const handleSentenceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (finished) return;
    if (lineInput.trim() === targetLine.trim()) {
      setLineInput('');
      soundEngine.playStationArrival(settings.typeSoundVolume);
      if (lineIndex + 1 >= activeLines.length) {
        completePractice(
          tab === 'short' ? '단문 10문장' : `장문 · ${currentPassage.title}`,
          activeLines.length,
          correctKeys,
          totalKeys,
          typos
        );
      } else {
        setLineIndex((i) => i + 1);
      }
    } else {
      soundEngine.playError(settings.errorSoundVolume);
      setShakeError(true);
      window.setTimeout(() => setShakeError(false), 180);
    }
  };

  const totalCount =
    tab === 'position'
      ? posSeq.length
      : tab === 'word'
      ? currentWordCourse.words.length
      : activeLines.length;
  const currentStepNum =
    tab === 'position' ? posIndex : tab === 'word' ? wordIndex : lineIndex;
  const progressPct = totalCount > 0 ? Math.min(100, Math.round(((finished ? totalCount : currentStepNum) / totalCount) * 100)) : 0;

  const currentTargetKey = posSeq[posIndex];

  return (
    <div className="practice-screen">
      <div className="setup-backdrop" aria-hidden="true" />

      <TopAppBar
        variant="subpage"
        title="기본 타자 연습"
        user={user}
        userLevel={userLevel}
        onBack={onBack}
        onOpenAuth={onOpenAuth}
        onOpenSettings={onOpenSettings}
        onShowToast={onShowToast}
      />

      <main className="practice-main">
        {/* 4 Core Mode Tabs: 자리 / 단어 / 단문 / 장문 */}
        <div className="practice-tab-bar" role="tablist" aria-label="기본 타자 연습 종류">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`practice-tab-btn ${active ? 'active' : ''}`}
                onClick={() => {
                  setTab(t.id);
                  resetSession(t.id, posStageIdx);
                }}
              >
                <Icon size={17} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Sub-course Selector */}
        {tab === 'position' && (
          <div className="practice-sub-pills">
            {POSITION_STAGES.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                className={`practice-sub-pill ${posStageIdx === idx ? 'active' : ''}`}
                onClick={() => {
                  setPosStageIdx(idx);
                  resetSession('position', idx);
                }}
              >
                {st.name}
              </button>
            ))}
          </div>
        )}

        {tab === 'word' && (
          <div className="practice-sub-pills">
            {WORD_PRACTICE_COURSES.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                className={`practice-sub-pill ${wordCourseIdx === idx ? 'active' : ''}`}
                onClick={() => {
                  setWordCourseIdx(idx);
                  resetSession('word', posStageIdx);
                }}
              >
                {c.name} ({c.words.length})
              </button>
            ))}
          </div>
        )}

        {tab === 'long' && (
          <div className="practice-sub-pills">
            {LONG_PASSAGES.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                className={`practice-sub-pill ${passageIdx === idx ? 'active' : ''}`}
                onClick={() => {
                  setPassageIdx(idx);
                  resetSession('long', posStageIdx);
                }}
              >
                {p.title}
              </button>
            ))}
          </div>
        )}

        {/* Shared Stats Strip */}
        <section className="practice-stats-strip" aria-label="연습 현황">
          <div className="practice-stat">
            <span>현재 타수</span>
            <strong>{cpm} 타/분</strong>
          </div>
          <div className="practice-stat">
            <span>정확도</span>
            <strong>{accuracy}%</strong>
          </div>
          <div className="practice-stat">
            <span>진행</span>
            <strong>
              {finished ? totalCount : currentStepNum} / {totalCount}
            </strong>
          </div>
          <div className="practice-stat">
            <span>소요시간</span>
            <strong>{formatDuration(elapsedMs)}</strong>
          </div>
          <button
            type="button"
            className="practice-reset-btn"
            onClick={() => resetSession(tab, posStageIdx)}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>다시 시작</span>
          </button>
        </section>

        <div className="practice-progress-track" aria-hidden="true">
          <div className="practice-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {/* ==================== COMPLETION CARD ==================== */}
        {finished ? (
          <section className="practice-done-card">
            <Trophy size={38} style={{ color: '#facc15' }} />
            <h2>연습 완료!</h2>
            <div className="practice-done-grid">
              <div>
                <span>평균 타수</span>
                <strong>{cpm} 타/분</strong>
              </div>
              <div>
                <span>정확도</span>
                <strong>{accuracy}%</strong>
              </div>
              <div>
                <span>오타 수</span>
                <strong>{typos}회</strong>
              </div>
              <div>
                <span>소요시간</span>
                <strong>{formatDuration(elapsedMs)}</strong>
              </div>
            </div>
            <div className="practice-done-actions">
              <button
                type="button"
                className="multi-create-btn"
                onClick={() => resetSession(tab, posStageIdx)}
              >
                <RotateCcw size={16} aria-hidden="true" />
                <span>한 번 더 연습</span>
              </button>
              {tab === 'position' && posStageIdx + 1 < POSITION_STAGES.length && (
                <button
                  type="button"
                  className="multi-action-btn btn-spectate"
                  onClick={() => {
                    const next = posStageIdx + 1;
                    setPosStageIdx(next);
                    resetSession('position', next);
                  }}
                >
                  <span>다음 단계</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </section>
        ) : tab === 'position' && currentTargetKey ? (
          /* ==================== 1. 자리 연습 UI ==================== */
          <section className="practice-position-wrap">
            <div className={`practice-key-hero ${shakeError ? 'shake-error' : ''}`}>
              <span className="practice-finger-badge">{currentTargetKey.fingerHint}</span>
              <strong className="practice-target-jamo">{currentTargetKey.jamo}</strong>
              <div className="practice-key-queue" aria-label="다음 글자">
                {posSeq.slice(posIndex + 1, posIndex + 8).map((k, idx) => (
                  <span key={idx} className="practice-queue-chip">
                    {k.jamo}
                  </span>
                ))}
              </div>
            </div>

            {/* Interactive 2-Beolsik Korean Keyboard Guide */}
            <div className="practice-keyboard" role="group" aria-label="두벌식 한글 자판 가이드">
              {KOREAN_KEYBOARD_ROWS.map((row, rIdx) => (
                <div key={rIdx} className={`practice-kb-row row-${rIdx}`}>
                  {row.map((keyDef) => {
                    const isTarget = currentTargetKey.code === keyDef.code;
                    const wasWrong =
                      posLastPressed && !posLastPressed.ok && posLastPressed.code === keyDef.code;
                    return (
                      <button
                        key={keyDef.code}
                        type="button"
                        className={`practice-kb-key hand-${keyDef.hand} ${
                          isTarget ? 'is-target' : ''
                        } ${wasWrong ? 'is-wrong' : ''}`}
                        onClick={() =>
                          handlePositionKeyAttempt(keyDef.code, Boolean(currentTargetKey.shift))
                        }
                      >
                        {keyDef.shiftLabel && (
                          <span
                            className={`kb-shift-label ${
                              isTarget && currentTargetKey.shift ? 'active' : ''
                            }`}
                          >
                            {keyDef.shiftLabel}
                          </span>
                        )}
                        <strong className="kb-main-label">{keyDef.label}</strong>
                      </button>
                    );
                  })}
                </div>
              ))}
              {currentTargetKey.shift && (
                <div className="practice-shift-hint">
                  <kbd>Shift</kbd> 키를 누른 상태에서 해당 글자를 입력하세요!
                </div>
              )}
            </div>
          </section>
        ) : tab === 'word' ? (
          /* ==================== 2. 단어 연습 UI ==================== */
          <section className="practice-word-wrap">
            <div
              className={`topic-signboard practice-word-board ${
                wordEval.isExactMatch ? 'is-complete' : ''
              } ${shakeError ? 'shake-error' : ''}`}
            >
              <span className="practice-course-caption">{currentWordCourse.subtitle}</span>
              <div className="station-target topic-target-word" aria-live="off">
                {wordEval.syllables.map((syl, idx) => {
                  const displayChar = syl.typed || syl.expected;
                  const isComposing =
                    syl.status === 'current' && Boolean(syl.typed) && !syl.hasError;
                  return (
                    <span
                      key={idx}
                      className={`syllable-glyph status-${syl.status} ${
                        syl.hasError ? 'has-error' : ''
                      } ${syl.typed && !syl.hasError ? 'has-typed' : ''}`}
                    >
                      {syl.status === 'current' && !wordEval.isExactMatch && (
                        <span className="typing-caret" aria-hidden="true" />
                      )}
                      <span className="glyph-char">{displayChar}</span>
                      {(syl.hasError || isComposing) && (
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
                {wordEval.isExactMatch ? (
                  <span className="press-enter-hint">
                    <kbd>Space</kbd> 또는 <kbd>Enter</kbd> 로 다음 단어
                  </span>
                ) : (
                  <span className="current-station-en">키보드로 단어를 정확히 입력해 보세요</span>
                )}
              </div>
            </div>

            {nextWord && (
              <div className="topic-next-preview">
                <span className="topic-next-label">다음 단어</span>
                <strong className="topic-next-word">{nextWord}</strong>
              </div>
            )}

            <form
              className="practice-mobile-word-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (wordEval.isExactMatch) advanceWord();
              }}
            >
              <input
                ref={wordMobileInputRef}
                type="text"
                className="practice-sentence-input"
                placeholder="모바일·직접 입력 시 여기를 터치하세요"
                value={wordIme}
                onChange={(e) => handleWordMobileChange(e.target.value)}
              />
            </form>
          </section>
        ) : (
          /* ==================== 3 & 4. 단문 / 장문 연습 UI ==================== */
          <section className="practice-sentence-wrap">
            {tab === 'long' && (
              <div className="practice-passage-card">
                <div className="practice-passage-head">
                  <strong>{currentPassage.title}</strong>
                  <span>{currentPassage.author}</span>
                </div>
                <div className="practice-passage-lines">
                  {currentPassage.lines.map((ln, idx) => (
                    <p
                      key={idx}
                      className={`practice-passage-line ${
                        idx < lineIndex ? 'is-done' : idx === lineIndex ? 'is-active' : ''
                      }`}
                    >
                      {ln}
                    </p>
                  ))}
                </div>
              </div>
            )}

            <form
              className={`practice-sentence-box ${shakeError ? 'shake-error' : ''}`}
              onSubmit={handleSentenceSubmit}
            >
              <div className="practice-target-sentence" aria-label="입력할 문장">
                {Array.from(targetLine).map((ch, idx) => {
                  let cls = 'char-pending';
                  if (idx < lineInput.length) {
                    cls = lineInput[idx] === ch ? 'char-ok' : idx === lineInput.length - 1 ? 'char-composing' : 'char-err';
                  } else if (idx === lineInput.length) {
                    cls = 'char-current';
                  }
                  return (
                    <span key={idx} className={cls}>
                      {ch}
                    </span>
                  );
                })}
              </div>

              <div className="practice-input-row">
                <input
                  ref={sentenceInputRef}
                  type="text"
                  className="practice-sentence-input"
                  placeholder="위 문장을 그대로 입력한 뒤 Enter 키를 누르세요"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  value={lineInput}
                  onChange={(e) => handleSentenceChange(e.target.value)}
                />
                <button
                  type="submit"
                  className={`practice-enter-btn ${
                    lineInput.trim() === targetLine.trim() ? 'is-ready' : ''
                  }`}
                >
                  Enter ↵
                </button>
              </div>

              {nextLine && (
                <div className="practice-next-line">
                  <span>다음 문장</span>
                  <p>{nextLine}</p>
                </div>
              )}
            </form>
          </section>
        )}
      </main>
    </div>
  );
};
