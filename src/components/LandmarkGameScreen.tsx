import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  Map as MapIcon,
  MapPin,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Settings,
  Sun,
} from 'lucide-react';
import type { PlacePlayMode, PlaceRunMode } from '../data/placeRegions';
import type { LandmarkCourse } from '../data/seoulLandmarks';
import type { GameSettings, RunResult } from '../types/metro';
import {
  applyBackspaceToStrokes,
  decomposeStringToKeystrokes,
  evaluateEnglishTyping,
  evaluateKoreanTyping,
  getChosungHint,
  mapPhysicalKeyToKorean,
} from '../utils/hangulEngine';
import { soundEngine } from '../utils/sound';
import { formatDuration } from '../utils/storage';
import { ExitConfirmModal } from './ExitConfirmModal';
import { LandmarkMapCanvas } from './LandmarkMapCanvas';
import { SpeedometerGauge } from './SpeedometerGauge';

interface LandmarkGameScreenProps {
  course: LandmarkCourse;
  topicLabel?: string;
  playMode?: PlacePlayMode;
  runMode?: PlaceRunMode;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onFinish: (result: RunResult) => void;
  onExit: () => void;
  onOpenSettings: () => void;
}

export const LandmarkGameScreen: React.FC<LandmarkGameScreenProps> = ({
  course,
  topicLabel = '핫 플레이스',
  playMode = 'typing',
  runMode = 'normal',
  settings,
  onUpdateSettings,
  onFinish,
  onExit,
  onOpenSettings,
}) => {
  const landmarks = course.landmarks;
  const isEnglishMode = runMode === 'english';
  const isMaskedMode = playMode === 'quiz' || runMode === 'memory';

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
  const advanceLandmarkRef = useRef<() => void>(() => {});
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

  const currentLandmark = landmarks[currentIndex] ?? landmarks[0];
  const targetText = isEnglishMode ? currentLandmark.en : currentLandmark.name;

  const evaluation = useMemo(
    () =>
      isEnglishMode
        ? evaluateEnglishTyping(targetText, typedStrokes)
        : evaluateKoreanTyping(targetText, typedStrokes),
    [isEnglishMode, targetText, typedStrokes]
  );

  const maskedPlaceholder = useMemo(() => {
    if (!isMaskedMode) return '';
    return getChosungHint(targetText, playMode === 'quiz' ? 'partial' : 'full');
  }, [isMaskedMode, playMode, targetText]);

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
        lineName: topicLabel,
        lineFullName: `${topicLabel} · ${course.name}`,
        lineBadge: course.badge,
        lineColor: course.color,
        directionLabel: course.name,
        playMode: playMode === 'quiz' ? 'quiz' : 'typing',
        runMode: runMode === 'english' ? 'english' : 'normal',
        startStation: landmarks[0].name,
        endStation: landmarks[landmarks.length - 1].name,
        finalStation: currentLandmark.name,
        completedStations: doneCount,
        totalStations: landmarks.length,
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
      currentLandmark.name,
      elapsedMs,
      landmarks,
      onFinish,
      playMode,
      runMode,
      settings.typeSoundVolume,
      startedAt,
      totalKeystrokes,
      typoCount,
    ]
  );

  const advanceLandmark = useCallback(() => {
    if (finishedRef.current) return;
    const nextDone = completedCount + 1;
    setCompletedCount(nextDone);
    setTypedStrokes([]);
    setImeValue('');
    prevImeMatchedRef.current = 0;
    prevImeLengthRef.current = 0;

    if (currentIndex + 1 < landmarks.length) {
      soundEngine.playStationArrival(settings.typeSoundVolume);
      setCurrentIndex((prev) => prev + 1);
    } else {
      finishCourse(nextDone);
    }
  }, [completedCount, currentIndex, finishCourse, landmarks.length, settings.typeSoundVolume]);

  advanceLandmarkRef.current = advanceLandmark;

  useEffect(() => {
    if (settings.advanceMode === 'auto' && evaluation.isExactMatch && typedStrokes.length > 0) {
      const id = window.setTimeout(() => advanceLandmarkRef.current(), 75);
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
      const strokes = isEnglishMode
        ? Array.from(nextVal)
        : decomposeStringToKeystrokes(nextVal);
      setTypedStrokes(strokes);

      const nextEval = isEnglishMode
        ? evaluateEnglishTyping(targetText, strokes)
        : evaluateKoreanTyping(targetText, strokes);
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
    [isEnglishMode, settings.errorSoundVolume, settings.typeSoundVolume, startedAt, targetText]
  );

  const pushKeystroke = useCallback(
    (stroke: string) => {
      if (finishedRef.current) return;
      if (startedAt === null) setStartedAt(performance.now());

      setTypedStrokes((prev) => {
        const next = [...prev, stroke];
        const nextEval = isEnglishMode
          ? evaluateEnglishTyping(targetText, next)
          : evaluateKoreanTyping(targetText, next);
        const prevEval = isEnglishMode
          ? evaluateEnglishTyping(targetText, prev)
          : evaluateKoreanTyping(targetText, prev);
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
    [isEnglishMode, settings.errorSoundVolume, settings.typeSoundVolume, startedAt, targetText]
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
        setTypedStrokes((prev) =>
          isEnglishMode
            ? prev.slice(0, -1)
            : applyBackspaceToStrokes(prev, settings.backspaceMode)
        );
        return;
      }

      if (e.key === 'Enter' || (e.code === 'Space' && (!isEnglishMode || evaluation.isExactMatch))) {
        if (evaluation.isExactMatch) {
          e.preventDefault();
          advanceLandmark();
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

      if (isEnglishMode) {
        if (e.key.length === 1 && /[a-zA-Z0-9 '&-]/.test(e.key)) {
          e.preventDefault();
          pushKeystroke(e.key);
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
    advanceLandmark,
    evaluation.isExactMatch,
    isEnglishMode,
    pushKeystroke,
    settings.backspaceMode,
    settings.errorSoundVolume,
    settings.hangulLayout,
    typedStrokes.length,
  ]);

  const progressRatio = Math.min(1, completedCount / Math.max(1, landmarks.length));
  const stepProgress =
    evaluation.totalKeystrokes > 0
      ? evaluation.matchedKeystrokes / evaluation.totalKeystrokes
      : 0;

  return (
    <div
      className={`gameplay-screen theme-${settings.mapTheme} ${isMobileLayout ? 'is-mobile' : ''}`}
      style={
        {
          '--line-color': course.color,
          '--kb-offset': `${keyboardOffset}px`,
        } as React.CSSProperties
      }
      onClick={() => {
        if (isMobileLayout) mobileInputRef.current?.focus();
      }}
    >
      <LandmarkMapCanvas
        landmarks={landmarks}
        currentIndex={currentIndex}
        completedCount={completedCount}
        theme={settings.mapTheme}
        cameraMode={settings.cameraMode}
        zoomPercent={settings.mapZoom}
        motionMode={settings.trainMotion}
        stepProgress={stepProgress}
        accentColor={course.color}
        onZoomChange={(z) => onUpdateSettings({ ...settings, mapZoom: z })}
      />

      {/* Top HUD */}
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
            {topicLabel} · {course.name}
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
              {completedCount} / {landmarks.length}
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

      {/* Right Map Control Pill */}
      <aside className="map-control-pill" aria-label="지도 컨트롤">
        <button
          type="button"
          className={`map-ctrl-btn ${settings.mapTheme === 'light' ? 'active' : ''}`}
          aria-pressed={settings.mapTheme === 'light'}
          onClick={() => onUpdateSettings({ ...settings, mapTheme: 'light' })}
        >
          <Sun size={18} aria-hidden="true" />
          <span>라이트</span>
        </button>

        <button
          type="button"
          className={`map-ctrl-btn ${settings.mapTheme === 'dark' ? 'active' : ''}`}
          aria-pressed={settings.mapTheme === 'dark'}
          onClick={() => onUpdateSettings({ ...settings, mapTheme: 'dark' })}
        >
          <Moon size={18} aria-hidden="true" />
          <span>다크</span>
        </button>

        <div className="map-ctrl-divider" />

        <button
          type="button"
          className="map-zoom-icon-btn"
          aria-label="지도 확대"
          onClick={() =>
            onUpdateSettings({ ...settings, mapZoom: Math.min(200, settings.mapZoom + 15) })
          }
        >
          <Plus size={16} />
        </button>

        <div className="map-zoom-slider-wrap">
          <input
            type="range"
            min={40}
            max={200}
            value={settings.mapZoom}
            aria-label="지도 확대 배율"
            className="vertical-zoom-slider"
            onChange={(e) => onUpdateSettings({ ...settings, mapZoom: Number(e.target.value) })}
          />
        </div>

        <button
          type="button"
          className="map-zoom-icon-btn"
          aria-label="지도 축소"
          onClick={() =>
            onUpdateSettings({ ...settings, mapZoom: Math.max(40, settings.mapZoom - 15) })
          }
        >
          <Minus size={16} />
        </button>

        <span className="map-zoom-percent">{settings.mapZoom}%</span>

        <button
          type="button"
          className={`map-ctrl-btn map-overview-btn ${
            settings.cameraMode === 'overview' ? 'active' : ''
          }`}
          aria-label="전체 코스 보기"
          aria-pressed={settings.cameraMode === 'overview'}
          onClick={() =>
            onUpdateSettings({
              ...settings,
              cameraMode: settings.cameraMode === 'overview' ? 'follow' : 'overview',
            })
          }
        >
          <MapIcon size={18} />
        </button>
      </aside>

      {/* Bottom Place Typing Widget */}
      <section className="station-typing-widget landmark-widget" aria-label="핫 플레이스 타이핑 영역">
        <div className="landmark-dots-strip" aria-hidden="true">
          {landmarks.map((lm, idx) => (
            <span
              key={lm.code}
              className={`landmark-dot ${
                idx < completedCount ? 'done' : idx === currentIndex ? 'current' : ''
              }`}
              title={lm.name}
            />
          ))}
        </div>

        <div className="speed-timer-card" aria-label="투어 정보">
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

        <div
          className={`landmark-signboard ${evaluation.isExactMatch ? 'is-complete' : ''} ${
            shakeError ? 'shake-error' : ''
          }`}
        >
          <div className="landmark-meta-row">
            <span className="landmark-cat-pill">
              <MapPin size={13} aria-hidden="true" />
              {currentLandmark.category}
            </span>
            {currentLandmark.hqLabel && (
              <span className="landmark-hq-pill">
                {topicLabel === '컴퍼니'
                  ? `본사 · ${currentLandmark.hqLabel}`
                  : currentLandmark.hqLabel}
              </span>
            )}
            <span className="landmark-desc-text">{currentLandmark.desc}</span>
          </div>

          <div
            className={`station-target ${isEnglishMode ? 'is-english' : ''} ${
              !isEnglishMode && evaluation.syllables.length >= 8
                ? 'is-very-long'
                : !isEnglishMode && evaluation.syllables.length >= 6
                  ? 'is-long'
                  : ''
            }`}
            aria-live="off"
          >
            {evaluation.syllables.map((syl, idx) => {
              const displayChar = (() => {
                if (syl.typed) return syl.typed;
                if (isMaskedMode) return maskedPlaceholder[idx] ?? '○';
                return syl.expected;
              })();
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
                  <span className="glyph-char">
                    {displayChar === ' ' ? '\u00A0' : displayChar}
                  </span>
                  {(syl.hasError || isComposing) && !isMaskedMode && (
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
                <kbd>Space</kbd> 또는 <kbd>Enter</kbd> 로 다음 핫 플레이스 이동
              </span>
            ) : (
              <span className="current-station-en">
                {isEnglishMode ? currentLandmark.name : currentLandmark.en}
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
              if (evaluation.isExactMatch) {
                advanceLandmark();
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
              aria-label="핫 플레이스 이름 입력"
              placeholder="여기를 터치해 핫 플레이스 이름 입력"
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
              이동
            </button>
          </form>
        )}

        {topicLabel === '컴퍼니' && (
          <p className="legal-disclaimer-ingame">
            표시된 상호·제품명은 각 권리자에게 있으며 본 서비스와 제휴 관계가 아닙니다.
          </p>
        )}
      </section>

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
