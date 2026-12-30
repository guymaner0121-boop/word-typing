import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  Eye,
  Flag,
  Flame,
  Map as MapIcon,
  Megaphone,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Settings,
  Sun,
  Timer,
} from 'lucide-react';
import { SEOUL_LINES } from '../data/seoulLines';
import type { GameSettings, RunConfig, RunResult, Station, SubwayLine } from '../types/metro';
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
import { RouteBadge } from './RouteBadge';
import { SpeedometerGauge } from './SpeedometerGauge';
import { SubwayMapCanvas } from './SubwayMapCanvas';

interface GameplayScreenProps {
  config: RunConfig;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onFinish: (result: RunResult) => void;
  onExit: () => void;
  onOpenSettings: () => void;
}

function buildRouteSlice(
  line: SubwayLine,
  directionId: string,
  startIdx: number,
  endIdx: number
): { directionLabel: string; isLoop: boolean; route: Station[] } {
  const dir = line.directions.find((d) => d.id === directionId) ?? line.directions[0];
  const all = dir.stations;
  const s = Math.min(Math.max(0, startIdx), all.length - 1);
  const e = Math.min(Math.max(0, endIdx), all.length - 1);

  if (dir.isLoop) {
    if (e >= s) {
      return { directionLabel: dir.label, isLoop: true, route: all.slice(s, e + 1) };
    }
    return {
      directionLabel: dir.label,
      isLoop: true,
      route: [...all.slice(s), ...all.slice(0, e + 1)],
    };
  }

  if (s <= e) {
    return { directionLabel: dir.label, isLoop: false, route: all.slice(s, e + 1) };
  }
  return {
    directionLabel: dir.label,
    isLoop: false,
    route: all.slice(e, s + 1).reverse(),
  };
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  config,
  settings,
  onUpdateSettings,
  onFinish,
  onExit,
  onOpenSettings,
}) => {
  const initialLine = useMemo(
    () => SEOUL_LINES.find((l) => l.id === config.lineId) ?? SEOUL_LINES[1],
    [config.lineId]
  );

  const initialSlice = useMemo(
    () => buildRouteSlice(initialLine, config.directionId, config.startIndex, config.endIndex),
    [initialLine, config.directionId, config.startIndex, config.endIndex]
  );

  const [activeLine, setActiveLine] = useState<SubwayLine>(initialLine);
  const [directionLabel, setDirectionLabel] = useState(initialSlice.directionLabel);
  const [routeStations, setRouteStations] = useState<Station[]>(initialSlice.route);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [transfersUsed, setTransfersUsed] = useState(0);

  // Typing state
  const [typedStrokes, setTypedStrokes] = useState<string[]>([]);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [typoCount, setTypoCount] = useState(0);
  const [shakeError, setShakeError] = useState(false);
  const [hintRevealed, setHintRevealed] = useState(false);
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);

  // Chase Mode rival progress (fractional station index)
  const [rivalProgress, setRivalProgress] = useState<number | null>(
    config.runMode === 'chase' ? -1.4 : null
  );

  // Mobile / Touch IME state & virtual keyboard offset
  const [imeValue, setImeValue] = useState('');
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const [isMobileLayout, setIsMobileLayout] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 900;
  });

  const mobileInputRef = useRef<HTMLInputElement | null>(null);
  const finishedRef = useRef(false);
  const advanceStationRef = useRef<() => void>(() => {});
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

  const isEnglishMode = config.playMode === 'typing' && config.runMode === 'english';
  const isMaskedMode =
    config.playMode === 'quiz' || (config.playMode === 'typing' && config.runMode === 'memory');
  const isInfiniteOrTimeAttack =
    config.playMode === 'typing' &&
    (config.runMode === 'infinite' || config.runMode === 'timeattack');

  const currentStation = routeStations[currentIndex] ?? routeStations[0];
  const prevStation =
    currentIndex > 0
      ? routeStations[currentIndex - 1]
      : activeLine.isLoop
        ? routeStations[routeStations.length - 1]
        : null;
  const nextStation =
    currentIndex < routeStations.length - 1
      ? routeStations[currentIndex + 1]
      : activeLine.isLoop
        ? routeStations[0]
        : null;

  const targetText = isEnglishMode ? currentStation.en : currentStation.name;

  const evaluation = useMemo(() => {
    return isEnglishMode
      ? evaluateEnglishTyping(targetText, typedStrokes)
      : evaluateKoreanTyping(targetText, typedStrokes);
  }, [isEnglishMode, targetText, typedStrokes]);

  // Available mid-run transfers at current station (among Seoul Lines 1-9)
  const availableTransferLines = useMemo(() => {
    const codes = currentStation.transfers ?? [];
    return codes
      .map((badge) => SEOUL_LINES.find((l) => l.badgeText === badge && l.id !== activeLine.id))
      .filter((l): l is SubwayLine => Boolean(l));
  }, [currentStation, activeLine.id]);

  // Live metrics
  const accuracy =
    totalKeystrokes === 0
      ? 100
      : Math.max(0, Math.min(100, Math.round((correctKeystrokes / totalKeystrokes) * 100)));

  const cpm = useMemo(() => {
    if (!startedAt || elapsedMs < 500) return 0;
    return Math.round((correctKeystrokes / (elapsedMs / 60000)));
  }, [startedAt, elapsedMs, correctKeystrokes]);

  const finishRun = useCallback(
    (status: RunResult['status'], finalCompletedCount?: number, finalStationName?: string) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      soundEngine.stopAmbientBgm();
      soundEngine.stopAnnouncement();
      if (status === 'completed') {
        soundEngine.playFinishChime(settings.typeSoundVolume);
      } else {
        soundEngine.playError(settings.errorSoundVolume);
      }

      const finalElapsed = startedAt ? Math.max(100, performance.now() - startedAt) : elapsedMs;
      const doneCount = finalCompletedCount ?? completedCount;
      const finalCpm = finalElapsed > 300 ? Math.round(correctKeystrokes / (finalElapsed / 60000)) : 0;
      const finalAcc =
        totalKeystrokes === 0
          ? 100
          : Math.max(0, Math.min(100, Math.round((correctKeystrokes / totalKeystrokes) * 100)));

      onFinish({
        lineId: activeLine.id,
        lineName: activeLine.name,
        lineFullName: activeLine.fullName,
        lineBadge: activeLine.badgeText,
        lineColor: activeLine.color,
        directionLabel,
        playMode: config.playMode,
        runMode: config.runMode,
        startStation: routeStations[0]?.name ?? '',
        endStation: routeStations[routeStations.length - 1]?.name ?? '',
        finalStation: finalStationName ?? currentStation.name,
        completedStations: doneCount,
        totalStations: routeStations.length,
        elapsedMs: finalElapsed,
        cpm: finalCpm,
        accuracy: finalAcc,
        typos: typoCount,
        transfersUsed,
        status,
        timestamp: Date.now(),
      });
    },
    [
      activeLine,
      completedCount,
      config.playMode,
      config.runMode,
      correctKeystrokes,
      currentStation.name,
      directionLabel,
      elapsedMs,
      onFinish,
      routeStations,
      settings.errorSoundVolume,
      settings.typeSoundVolume,
      startedAt,
      totalKeystrokes,
      transfersUsed,
      typoCount,
    ]
  );

  // Ambient BGM lifecycle
  useEffect(() => {
    if (settings.bgmVolume > 0) {
      soundEngine.startAmbientBgm(settings.bgmVolume);
    }
    return () => {
      soundEngine.stopAmbientBgm();
      soundEngine.stopAnnouncement();
    };
  }, [settings.bgmVolume]);

  // Announcement mode TTS whenever current station changes
  useEffect(() => {
    if (config.playMode === 'typing' && config.runMode === 'announcement') {
      if (settings.typeSoundVolume > 0) {
        soundEngine.speakAnnouncement(currentStation.name);
      }
    }
  }, [config.playMode, config.runMode, currentStation.name, settings.typeSoundVolume]);

  // High-resolution timer + TimeAttack countdown + Chase rival ticker
  useEffect(() => {
    if (!startedAt) return;
    let rafId = 0;
    let lastTick = performance.now();

    const tick = (now: number) => {
      if (finishedRef.current) return;
      const dtSec = (now - lastTick) / 1000;
      lastTick = now;
      const nextElapsed = now - startedAt;
      setElapsedMs(nextElapsed);

      if (config.playMode === 'typing' && config.runMode === 'timeattack') {
        if (nextElapsed >= config.timeAttackSeconds * 1000) {
          finishRun('timeout');
          return;
        }
      }

      if (config.playMode === 'typing' && config.runMode === 'chase') {
        setRivalProgress((prev) => {
          if (prev === null) return null;
          const next = prev + dtSec * 0.34;
          if (next >= currentIndex && currentIndex > 0) {
            window.setTimeout(() => finishRun('caught'), 0);
          }
          return next;
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [startedAt, config.playMode, config.runMode, config.timeAttackSeconds, currentIndex, finishRun]);

  // Advance to next station
  const advanceStation = useCallback(() => {
    if (finishedRef.current) return;
    const nextDone = completedCount + 1;
    setCompletedCount(nextDone);
    setTypedStrokes([]);
    setImeValue('');
    prevImeMatchedRef.current = 0;
    prevImeLengthRef.current = 0;
    setHintRevealed(false);

    if (currentIndex + 1 < routeStations.length) {
      soundEngine.playStationArrival(settings.typeSoundVolume);
      setCurrentIndex((prev) => prev + 1);
    } else if (isInfiniteOrTimeAttack) {
      // Loop or reverse shuttle for Infinite / Time Attack
      soundEngine.playStationArrival(settings.typeSoundVolume);
      if (activeLine.isLoop) {
        setCurrentIndex(0);
      } else {
        setRouteStations((prev) => [...prev].reverse());
        setCurrentIndex(1 < routeStations.length ? 1 : 0);
      }
    } else {
      finishRun('completed', nextDone, currentStation.name);
    }
  }, [
    activeLine.isLoop,
    completedCount,
    currentIndex,
    currentStation.name,
    finishRun,
    isInfiniteOrTimeAttack,
    routeStations.length,
    settings.typeSoundVolume,
  ]);

  advanceStationRef.current = advanceStation;

  // Auto-advance when setting is 'auto' (decoupled from elapsedMs ticks so timeout is never cancelled mid-flight)
  useEffect(() => {
    if (settings.advanceMode === 'auto' && evaluation.isExactMatch && typedStrokes.length > 0) {
      const id = window.setTimeout(() => advanceStationRef.current(), 75);
      return () => window.clearTimeout(id);
    }
  }, [settings.advanceMode, evaluation.isExactMatch, typedStrokes.length, currentIndex]);

  // Mid-run transfer onto an intersecting line
  const handleTransfer = useCallback(
    (targetLine: SubwayLine) => {
      if (finishedRef.current) return;
      const dir =
        targetLine.directions.find((d) => d.stations.some((s) => s.name === currentStation.name)) ??
        targetLine.directions[0];
      const matchIdx = dir.stations.findIndex((s) => s.name === currentStation.name);
      if (matchIdx === -1) return;

      const forwardSlice =
        matchIdx < dir.stations.length - 1
          ? dir.stations.slice(matchIdx)
          : [...dir.stations.slice(0, matchIdx + 1)].reverse();

      soundEngine.playStationArrival(settings.typeSoundVolume);
      setActiveLine(targetLine);
      setDirectionLabel(`${dir.label} (환승)`);
      setRouteStations(forwardSlice);
      setCurrentIndex(0);
      setTypedStrokes([]);
      setImeValue('');
      prevImeMatchedRef.current = 0;
      prevImeLengthRef.current = 0;
      setHintRevealed(false);
      setTransfersUsed((t) => t + 1);
    },
    [currentStation.name, settings.typeSoundVolume]
  );

  // Restart current run cleanly
  const handleRestart = () => {
    finishedRef.current = false;
    setActiveLine(initialLine);
    setDirectionLabel(initialSlice.directionLabel);
    setRouteStations(initialSlice.route);
    setCurrentIndex(0);
    setCompletedCount(0);
    setTransfersUsed(0);
    setTypedStrokes([]);
    setImeValue('');
    prevImeMatchedRef.current = 0;
    prevImeLengthRef.current = 0;
    setStartedAt(null);
    setElapsedMs(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setTypoCount(0);
    setHintRevealed(false);
    setRivalProgress(config.runMode === 'chase' ? -1.4 : null);
  };

  // Controlled IME input handler for iOS Safari / Android Samsung & Gboard Korean keyboards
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

  // Process a single logical keystroke (from physical keyboard or mobile fallback)
  const pushKeystroke = useCallback(
    (stroke: string) => {
      if (finishedRef.current) return;
      if (startedAt === null) {
        setStartedAt(performance.now());
      }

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

  // Document-level desktop physical keyboard capture (works regardless of OS IME language!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finishedRef.current) return;
      // Ignore keyboard when a modal dialog is open
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        setExitConfirmOpen(true);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // Let the mobile/touch IME input handle its own events natively
      if (e.target === mobileInputRef.current || e.isComposing) return;

      // TAB triggers transfer at transfer stations
      if (e.key === 'Tab') {
        if (availableTransferLines.length > 0) {
          e.preventDefault();
          handleTransfer(availableTransferLines[0]);
        }
        return;
      }

      // Backspace
      if (e.key === 'Backspace') {
        e.preventDefault();
        setTypedStrokes((prev) => applyBackspaceToStrokes(prev, settings.backspaceMode));
        return;
      }

      // Enter / Space submission
      if (e.key === 'Enter' || (e.code === 'Space' && (!isEnglishMode || evaluation.isExactMatch))) {
        if (evaluation.isExactMatch) {
          e.preventDefault();
          advanceStation();
          return;
        }
        if (e.key === 'Enter' || !isEnglishMode) {
          e.preventDefault();
          if (typedStrokes.length > 0) {
            soundEngine.playError(settings.errorSoundVolume);
            setShakeError(true);
            window.setTimeout(() => setShakeError(false), 180);
          }
          return;
        }
      }

      if (isEnglishMode) {
        if (e.key.length === 1) {
          e.preventDefault();
          pushKeystroke(e.key);
        }
        return;
      }

      // Korean built-in automata mapping via physical e.code
      const mapped = mapPhysicalKeyToKorean(e.code, e.shiftKey, settings.hangulLayout);
      if (mapped) {
        e.preventDefault();
        pushKeystroke(mapped);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    advanceStation,
    availableTransferLines,
    evaluation.isExactMatch,
    handleTransfer,
    isEnglishMode,
    pushKeystroke,
    settings.backspaceMode,
    settings.errorSoundVolume,
    settings.hangulLayout,
    typedStrokes.length,
  ]);

  // Chosung hint string for Quiz / Memory mode
  const maskedPlaceholder = useMemo(() => {
    if (!isMaskedMode) return '';
    if (hintRevealed) return targetText;
    if (config.playMode === 'quiz') {
      const level =
        config.quizDifficulty === 'easy'
          ? 'full'
          : config.quizDifficulty === 'normal'
            ? 'partial'
            : 'none';
      return getChosungHint(targetText, level);
    }
    // Memory mode shows chosung hints
    return getChosungHint(targetText, 'full');
  }, [config.playMode, config.quizDifficulty, hintRevealed, isMaskedMode, targetText]);

  const progressRatio = isInfiniteOrTimeAttack
    ? Math.min(1, ((currentIndex + 1) / Math.max(1, routeStations.length)))
    : Math.min(1, completedCount / Math.max(1, routeStations.length));

  const timeDisplay =
    config.playMode === 'typing' && config.runMode === 'timeattack'
      ? formatDuration(Math.max(0, config.timeAttackSeconds * 1000 - elapsedMs))
      : formatDuration(elapsedMs);

  return (
    <div
      className={`gameplay-screen theme-${settings.mapTheme} ${isMobileLayout ? 'is-mobile' : ''}`}
      style={
        {
          '--line-color': activeLine.color,
          '--kb-offset': `${keyboardOffset}px`,
        } as React.CSSProperties
      }
      onClick={() => {
        if (isMobileLayout) mobileInputRef.current?.focus();
      }}
    >
      {/* Full-viewport interactive Seoul subway map */}
      <SubwayMapCanvas
        activeLine={activeLine}
        routeStations={routeStations}
        currentIndex={currentIndex}
        completedCount={completedCount}
        theme={settings.mapTheme}
        cameraMode={settings.cameraMode}
        zoomPercent={settings.mapZoom}
        motionMode={settings.trainMotion}
        stepProgress={
          evaluation.totalKeystrokes > 0
            ? evaluation.matchedKeystrokes / evaluation.totalKeystrokes
            : 0
        }
        hideCurrentLabel={isMaskedMode && !hintRevealed}
        rivalProgress={rivalProgress}
        onZoomChange={(z) => onUpdateSettings({ ...settings, mapZoom: z })}
      />

      {/* Top HUD Bar matching step_24.png */}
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
          <span className="hud-mode-title">싱글 플레이</span>
          <button
            type="button"
            className="hud-pill-action"
            onClick={handleRestart}
            title="처음부터 다시"
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>다시</span>
          </button>
          {config.runMode === 'infinite' && (
            <button
              type="button"
              className="hud-pill-action hud-finish-btn"
              onClick={() => finishRun('completed')}
            >
              <Flag size={14} aria-hidden="true" />
              <span>운행 종료</span>
            </button>
          )}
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
              {isInfiniteOrTimeAttack
                ? `${completedCount}역 통과`
                : `${completedCount} / ${routeStations.length}`}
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

      {/* Right Floating Map Control Pill matching step_24.png */}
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
            onChange={(e) =>
              onUpdateSettings({ ...settings, mapZoom: Number(e.target.value) })
            }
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
          aria-label="공중뷰 전환"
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

      {/* Bottom Center Korean Metro Station Signboard ("역명판") HUD */}
      <section className="station-typing-widget" aria-label="지하철 역명판 타이핑 영역">
        {/* Contextual Mode Badges (Announcement / Chase / TimeAttack / Quiz Hint) */}
        <div className="widget-floating-banners">
          {config.playMode === 'typing' && config.runMode === 'announcement' && (
            <div className="mode-status-pill announcement-pill">
              <Megaphone size={15} aria-hidden="true" />
              <span>이번 역은 {currentStation.name}, {currentStation.name}역입니다.</span>
            </div>
          )}

          {config.playMode === 'typing' && config.runMode === 'chase' && (
            <div className="mode-status-pill chase-pill">
              <Flame size={15} aria-hidden="true" />
              <span>
                추격 열차 거리:{' '}
                {Math.max(0, currentIndex - (rivalProgress ?? -1.4)).toFixed(1)}역
              </span>
            </div>
          )}

          {config.playMode === 'typing' && config.runMode === 'timeattack' && (
            <div className="mode-status-pill timeattack-pill">
              <Timer size={15} aria-hidden="true" />
              <span>남은 시간 {timeDisplay}</span>
            </div>
          )}

          {isMaskedMode && !hintRevealed && (
            <button
              type="button"
              className="mode-status-pill hint-pill-btn"
              onClick={() => setHintRevealed(true)}
            >
              <Eye size={14} aria-hidden="true" />
              <span>역 이름 힌트 보기</span>
            </button>
          )}

          {/* Live Transfer Prompt Pill matching step_24.png: TAB [2] -> [1] 환승 */}
          {availableTransferLines.length > 0 && (
            <div className="transfer-pills-row">
              {availableTransferLines.slice(0, 2).map((tLine, idx) => (
                <button
                  key={tLine.id}
                  type="button"
                  className="transfer-pill"
                  onClick={() => handleTransfer(tLine)}
                >
                  {idx === 0 && <kbd className="transfer-kbd">TAB</kbd>}
                  <RouteBadge badgeText={activeLine.badgeText} color={activeLine.color} size={20} />
                  <span className="transfer-arrow" aria-hidden="true">→</span>
                  <RouteBadge badgeText={tLine.badgeText} color={tLine.color} size={20} />
                  <span className="transfer-text">환승</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Speedometer & Timer Card sitting cleanly behind/above the center signboard */}
        <div className="speed-timer-card" aria-label="운행 정보">
          <div className="speed-metric">
            <SpeedometerGauge cpm={cpm} accentColor={activeLine.color} />
            <div className="speed-readout">
              <strong className="speed-number">{cpm}</strong>
              <span className="speed-unit">타/분</span>
            </div>
          </div>
          <div className="timer-metric">
            <span className="timer-label">
              {config.runMode === 'timeattack' ? '남은시간' : '운행시간'}
            </span>
            <strong className="timer-value">{timeDisplay}</strong>
          </div>
        </div>

        {/* Iconic Korean Subway Station Signboard (역명판) */}
        <div className={`station-signboard ${shakeError ? 'shake-error' : ''}`}>
          {/* Left Wing: Previous Station */}
          <div className="side-station previous">
            <ArrowLeft size={26} strokeWidth={2.5} className="wing-arrow" aria-hidden="true" />
            {prevStation ? (
              <div className="side-station-content">
                <span className="side-code-badge">{prevStation.code}</span>
                <div className="side-station-names">
                  <span className="side-caption">이전 역</span>
                  <span className="side-ko">{prevStation.name}</span>
                  <span className="side-en">{prevStation.en}</span>
                </div>
              </div>
            ) : (
              <div className="side-station-content empty-side">
                <span className="side-caption">출발역</span>
              </div>
            )}
          </div>

          {/* Center Dark Oval: Current Target Station with Per-Jamo Underline Bars */}
          <div className={`current-station-oval ${evaluation.isExactMatch ? 'is-complete' : ''}`}>
            <span className="current-code-circle">{currentStation.code}</span>

            <div className="station-target-stack">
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
                    if (syl.hasError && syl.typed) return syl.typed;
                    if (syl.typed) return syl.typed;
                    if (isMaskedMode && !hintRevealed) {
                      return maskedPlaceholder[idx] ?? '○';
                    }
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
                    <kbd>Space</kbd> 또는 <kbd>Enter</kbd> 로 출발
                  </span>
                ) : (
                  <span className="current-station-en">
                    {isMaskedMode && !hintRevealed
                      ? config.playMode === 'quiz'
                        ? '가려진 역 이름을 입력해 주세요'
                        : '초성을 보고 역 이름을 입력해 주세요'
                      : currentStation.en}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right Wing: Next Station */}
          <div className="side-station next">
            {nextStation ? (
              <div className="side-station-content right-aligned">
                <div className="side-station-names right-aligned">
                  <span className="side-caption">다음 역</span>
                  <span className="side-ko">
                    {config.playMode === 'quiz' ? '???' : nextStation.name}
                  </span>
                  <span className="side-en">
                    {config.playMode === 'quiz' ? '' : nextStation.en}
                  </span>
                </div>
                <span className="side-code-badge">{nextStation.code}</span>
              </div>
            ) : (
              <div className="side-station-content empty-side right-aligned">
                <span className="side-caption">종착역</span>
              </div>
            )}
            <ArrowRight size={26} strokeWidth={2.5} className="wing-arrow" aria-hidden="true" />
          </div>
        </div>

        {/* Bottom Progress Strip tucked below signboard */}
        <div className="signboard-progress-wrap" aria-hidden="true">
          <div className="signboard-progress-track">
            <div
              className="signboard-progress-bar"
              style={{ transform: `scaleX(${progressRatio})` }}
            />
          </div>
        </div>

        {/* Dedicated Smartphone / Touch IME Input Bar */}
        {isMobileLayout && (
          <form
            className="mobile-input-bar"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (evaluation.isExactMatch) {
                advanceStation();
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
              aria-label="지하철역 이름 입력"
              placeholder={
                isEnglishMode
                  ? `${currentStation.en} 입력`
                  : '여기를 터치해 역 이름 입력'
              }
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
              출발
            </button>
          </form>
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
