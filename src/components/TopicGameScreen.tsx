import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  RotateCcw,
  Settings,
  Tag,
} from 'lucide-react';
import type { TopicCourse } from '../data/typingTopics';
import type { GameSettings, RunResult } from '../types/metro';
import {
  applyBackspaceToStrokes,
  decomposeStringToKeystrokes,
  evaluateKoreanTyping,
  mapPhysicalKeyToKorean,
} from '../utils/hangulEngine';
import { soundEngine } from '../utils/sound';
import { formatDuration } from '../utils/storage';
import { ExitConfirmModal } from './ExitConfirmModal';
import { SpeedometerGauge } from './SpeedometerGauge';

interface TopicGameScreenProps {
  topicTitle: string;
  course: TopicCourse;
  settings: GameSettings;
  onFinish: (result: RunResult) => void;
  onExit: () => void;
  onOpenSettings: () => void;
}

export const TopicGameScreen: React.FC<TopicGameScreenProps> = ({
  topicTitle,
  course,
  settings,
  onFinish,
  onExit,
  onOpenSettings,
}) => {
  const words = course.words;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);

  const [typedStrokes, setTypedStrokes] = useState<string[]>([]);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [typoCount, setTypoCount] = useState(0);
  const [shakeError, setShakeError] = useState(false);
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);

  // Mobile IME support
  const [imeValue, setImeValue] = useState('');
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const [isMobileLayout, setIsMobileLayout] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 900;
  });

  const mobileInputRef = useRef<HTMLInputElement | null>(null);
  const finishedRef = useRef(false);
  const advanceWordRef = useRef<() => void>(() => {});
  const prevImeMatchedRef = useRef(0);
  const prevImeLengthRef = useRef(0);

  useEffect(() => {
    const updateLayout = () => {
      setIsMobileLayout(
        window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 900
      );
    };
    window.addEventListener('resize', updateLayout);
    return () => window.removeEventListener('resize', updateLayout);
  }, []);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const handleViewport = () => {
      const offset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setKeyboardOffset(offset > 40 ? Math.round(offset) : 0);
    };
    vv.addEventListener('resize', handleViewport);
    vv.addEventListener('scroll', handleViewport);
    handleViewport();
    return () => {
      vv.removeEventListener('resize', handleViewport);
      vv.removeEventListener('scroll', handleViewport);
    };
  }, []);

  const currentWord = words[currentIndex] ?? words[0];
  const nextWord = currentIndex + 1 < words.length ? words[currentIndex + 1] : null;
  const evaluation = useMemo(
    () => evaluateKoreanTyping(currentWord.name, typedStrokes),
    [currentWord.name, typedStrokes]
  );

  const accuracy =
    totalKeystrokes === 0
      ? 100
      : Math.max(0, Math.min(100, Math.round((correctKeystrokes / totalKeystrokes) * 100)));

  const cpm = useMemo(() => {
    if (!startedAt || elapsedMs < 500) return 0;
    return Math.round(correctKeystrokes / (elapsedMs / 60000));
  }, [startedAt, elapsedMs, correctKeystrokes]);

  useEffect(() => {
    if (!startedAt) return;
    let rafId = 0;
    const tick = (now: number) => {
      if (finishedRef.current) return;
      setElapsedMs(now - startedAt);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [startedAt]);

  const finishCourse = useCallback(
    (doneCount: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      soundEngine.playFinishChime(settings.typeSoundVolume);
      const finalElapsed = startedAt ? Math.max(100, performance.now() - startedAt) : elapsedMs;
      const finalCpm = finalElapsed > 300 ? Math.round(correctKeystrokes / (finalElapsed / 60000)) : 0;
      const finalAcc =
        totalKeystrokes === 0
          ? 100
          : Math.max(0, Math.min(100, Math.round((correctKeystrokes / totalKeystrokes) * 100)));

      onFinish({
        lineId: course.id,
        lineName: topicTitle.replace(' 타이핑', ''),
        lineFullName: `${topicTitle} · ${course.name}`,
        lineBadge: course.badge,
        lineColor: course.color,
        directionLabel: course.name,
        playMode: 'typing',
        runMode: 'normal',
        startStation: words[0].name,
        endStation: words[words.length - 1].name,
        finalStation: currentWord.name,
        completedStations: doneCount,
        totalStations: words.length,
        elapsedMs: finalElapsed,
        cpm: finalCpm,
        accuracy: finalAcc,
        typos: typoCount,
        transfersUsed: 0,
        status: 'completed',
        timestamp: Date.now(),
      });
    },
    [
      correctKeystrokes,
      course,
      currentWord.name,
      elapsedMs,
      onFinish,
      settings.typeSoundVolume,
      startedAt,
      topicTitle,
      totalKeystrokes,
      typoCount,
      words,
    ]
  );

  const advanceWord = useCallback(() => {
    if (finishedRef.current) return;
    const nextDone = completedCount + 1;
    setCompletedCount(nextDone);
    setTypedStrokes([]);
    setImeValue('');
    prevImeMatchedRef.current = 0;
    prevImeLengthRef.current = 0;

    if (currentIndex + 1 < words.length) {
      soundEngine.playStationArrival(settings.typeSoundVolume);
      setCurrentIndex((prev) => prev + 1);
    } else {
      finishCourse(nextDone);
    }
  }, [completedCount, currentIndex, finishCourse, settings.typeSoundVolume, words.length]);

  advanceWordRef.current = advanceWord;

  useEffect(() => {
    if (settings.advanceMode === 'auto' && evaluation.isExactMatch && typedStrokes.length > 0) {
      const id = window.setTimeout(() => advanceWordRef.current(), 75);
      return () => window.clearTimeout(id);
    }
  }, [settings.advanceMode, evaluation.isExactMatch, typedStrokes.length, currentIndex]);

  const handleRestart = () => {
    finishedRef.current = false;
    setCurrentIndex(0);
    setCompletedCount(0);
    setTypedStrokes([]);
    setImeValue('');
    prevImeMatchedRef.current = 0;
    prevImeLengthRef.current = 0;
    setStartedAt(null);
    setElapsedMs(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setTypoCount(0);
  };

  const handleImeChange = useCallback(
    (nextVal: string) => {
      if (finishedRef.current) return;
      if (startedAt === null && nextVal.length > 0) {
        setStartedAt(performance.now());
      }
      setImeValue(nextVal);
      const strokes = decomposeStringToKeystrokes(nextVal);
      setTypedStrokes(strokes);

      const nextEval = evaluateKoreanTyping(currentWord.name, strokes);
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
          setTypoCount((t) => t + 1);
          soundEngine.playError(settings.errorSoundVolume);
          setShakeError(true);
          window.setTimeout(() => setShakeError(false), 180);
        } else {
          soundEngine.playKeyClick(settings.typeSoundVolume);
        }
      }
    },
    [currentWord.name, settings.errorSoundVolume, settings.typeSoundVolume, startedAt]
  );

  const pushKeystroke = useCallback(
    (stroke: string) => {
      if (finishedRef.current) return;
      if (startedAt === null) setStartedAt(performance.now());

      setTypedStrokes((prev) => {
        const next = [...prev, stroke];
        const nextEval = evaluateKoreanTyping(currentWord.name, next);
        const prevEval = evaluateKoreanTyping(currentWord.name, prev);
        setTotalKeystrokes((k) => k + 1);
        if (nextEval.matchedKeystrokes > prevEval.matchedKeystrokes && !nextEval.hasAnyError) {
          setCorrectKeystrokes((k) => k + 1);
          soundEngine.playKeyClick(settings.typeSoundVolume);
        } else {
          setTypoCount((t) => t + 1);
          soundEngine.playError(settings.errorSoundVolume);
          setShakeError(true);
          window.setTimeout(() => setShakeError(false), 180);
        }
        return next;
      });
    },
    [currentWord.name, settings.errorSoundVolume, settings.typeSoundVolume, startedAt]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finishedRef.current) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        setExitConfirmOpen(true);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target === mobileInputRef.current || e.isComposing) return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        setTypedStrokes((prev) => applyBackspaceToStrokes(prev, settings.backspaceMode));
        return;
      }

      if (e.key === 'Enter' || e.code === 'Space') {
        if (evaluation.isExactMatch) {
          e.preventDefault();
          advanceWord();
          return;
        }
        e.preventDefault();
        if (typedStrokes.length > 0) {
          soundEngine.playError(settings.errorSoundVolume);
          setShakeError(true);
          window.setTimeout(() => setShakeError(false), 180);
        }
        return;
      }

      const mapped = mapPhysicalKeyToKorean(e.code, e.shiftKey, settings.hangulLayout);
      if (mapped) {
        e.preventDefault();
        pushKeystroke(mapped);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    advanceWord,
    evaluation.isExactMatch,
    pushKeystroke,
    settings.backspaceMode,
    settings.errorSoundVolume,
    settings.hangulLayout,
    typedStrokes.length,
  ]);

  const progressRatio = Math.min(1, completedCount / Math.max(1, words.length));

  return (
    <div
      className={`topic-game-screen ${isMobileLayout ? 'is-mobile' : ''}`}
      style={
        {
          '--line-color': course.color,
          '--topic-accent': course.color,
          '--kb-offset': `${keyboardOffset}px`,
        } as React.CSSProperties
      }
      onClick={() => {
        if (isMobileLayout) mobileInputRef.current?.focus();
      }}
    >
      <div className="setup-backdrop" aria-hidden="true" />
      <div className="topic-ambience" aria-hidden="true" />

      <header className="gameplay-hud-top">
        <div className="hud-top-left">
          <button
            type="button"
            className="hud-back-btn"
            onClick={(e) => {
              e.stopPropagation();
              setExitConfirmOpen(true);
            }}
          >
            <ChevronLeft size={20} strokeWidth={2.5} aria-hidden="true" />
            <span>돌아가기</span>
          </button>
          <span className="hud-mode-title">
            {topicTitle} · {course.name}
          </span>
          <button
            type="button"
            className="hud-pill-action"
            onClick={handleRestart}
            title="처음부터 다시"
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>다시</span>
          </button>
        </div>

        <div className="hud-top-right">
          <div className="hud-progress-group">
            <div className="hud-progress-track" aria-hidden="true">
              <div
                className="hud-progress-fill"
                style={{ transform: `scaleX(${progressRatio})` }}
              />
            </div>
            <span className="hud-progress-count">
              {completedCount} / {words.length}
            </span>
          </div>

          <div className="hud-accuracy">
            <span className="hud-accuracy-label">정확도</span>
            <strong className="hud-accuracy-val">{accuracy}%</strong>
          </div>

          <button
            type="button"
            className="hud-gear-btn"
            aria-label="환경설정 열기"
            onClick={onOpenSettings}
          >
            <Settings size={21} />
          </button>
        </div>
      </header>

      <main className="topic-arena-main">
        <div className="topic-widget-wrap">
          <div className="landmark-dots-strip" aria-hidden="true">
            {words.map((w, idx) => (
              <span
                key={w.code}
                className={`topic-dot ${
                  idx < completedCount ? 'done' : idx === currentIndex ? 'current' : ''
                }`}
                title={w.name}
              />
            ))}
          </div>

          <div className="speed-timer-card" aria-label="타이핑 정보">
            <div className="speed-metric">
              <SpeedometerGauge cpm={cpm} accentColor={course.color} />
              <div className="speed-readout">
                <strong className="speed-number">{cpm}</strong>
                <span className="speed-unit">타/분</span>
              </div>
            </div>
            <div className="timer-metric">
              <span className="timer-label">소요시간</span>
              <strong className="timer-value">{formatDuration(elapsedMs)}</strong>
            </div>
          </div>

          {currentWord.image && (
            <div className="snack-art-card" key={currentWord.code}>
              <img
                src={currentWord.image}
                alt={`${currentWord.name} 수채화 일러스트`}
                className="snack-art-img"
                loading="eager"
              />
            </div>
          )}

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

            <div className="station-target topic-target-word" aria-live="off">
              {evaluation.syllables.map((syl, idx) => {
                const displayChar = syl.typed || syl.expected;
                const isComposing = syl.status === 'current' && Boolean(syl.typed) && !syl.hasError;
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
                    <span className="glyph-char">{displayChar}</span>
                    {(syl.hasError || isComposing) && (
                      <span
                        className={`expected-hint ${isComposing ? 'is-composing' : ''}`}
                        aria-hidden="true"
                      >
                        {syl.expected}
                      </span>
                    )}
                    <span className="jamo-progress" aria-hidden="true">
                      {syl.jamos.map((jm, jIdx) => (
                        <i key={jIdx} className={`jamo-bar ${jm.status}`} />
                      ))}
                    </span>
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
                <span className="current-station-en">{currentWord.en}</span>
              )}
            </div>
          </div>

          {nextWord && (
            <div className="topic-next-preview" aria-label="다음 단어">
              <span className="topic-next-label">다음</span>
              <strong className="topic-next-word">{nextWord.name}</strong>
              <span className="topic-next-cat">{nextWord.category}</span>
            </div>
          )}

          {isMobileLayout && (
            <form
              className="mobile-input-bar"
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => {
                e.preventDefault();
                if (evaluation.isExactMatch) {
                  advanceWord();
                } else if (imeValue.length > 0) {
                  soundEngine.playError(settings.errorSoundVolume);
                  setShakeError(true);
                  window.setTimeout(() => setShakeError(false), 180);
                }
              }}
            >
              <input
                ref={mobileInputRef}
                type="text"
                className="mobile-station-input"
                aria-label="단어 입력"
                placeholder="여기를 터치해 단어 입력"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="go"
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

          {(topicTitle.includes('스낵') || topicTitle.includes('컴퍼니')) && (
            <p className="legal-disclaimer-ingame">
              표시된 상호·제품명은 각 권리자에게 있으며 본 서비스와 제휴 관계가 아닙니다.
            </p>
          )}
        </div>
      </main>

      <ExitConfirmModal
        open={exitConfirmOpen}
        onConfirm={() => {
          setExitConfirmOpen(false);
          onExit();
        }}
        onCancel={() => setExitConfirmOpen(false)}
      />
    </div>
  );
};
