import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { BasicPracticeScreen } from './components/BasicPracticeScreen';
import { CompanySetupScreen } from './components/CompanySetupScreen';
import { ExploreSetupScreen } from './components/ExploreSetupScreen';
import { GameplayScreen } from './components/GameplayScreen';
import { HomeScreen } from './components/HomeScreen';
import { LandmarkGameScreen } from './components/LandmarkGameScreen';
import { MultiLobbyScreen } from './components/MultiLobbyScreen';
import { MultiRoomScreen } from './components/MultiRoomScreen';
import { PlaceSetupScreen } from './components/PlaceSetupScreen';
import { RecordsModal } from './components/RecordsModal';
import { ResultScreen } from './components/ResultScreen';
import { SettingsModal } from './components/SettingsModal';
import { SingleModeSelectScreen } from './components/SingleModeSelectScreen';
import { SingleSetupScreen } from './components/SingleSetupScreen';
import {
  ALL_SNACK_WORDS,
  SnackSetupScreen,
  type SnackRunConfig,
} from './components/SnackSetupScreen';
import { TopicGameScreen } from './components/TopicGameScreen';
import {
  ALL_COMPANIES,
  COMPANY_SECTORS,
  resolveCompanyRunList,
  type CompanyRunConfig,
} from './data/companyData';
import {
  EXPLORE_COURSES,
  resolveExploreRunList,
  type ExploreRunConfig,
  type ExploreTopicCourse,
} from './data/exploreTopics';
import {
  PLACE_REGIONS,
  resolvePlaceRunList,
  type PlaceRunConfig,
} from './data/placeRegions';
import { LANDMARK_COURSES, type LandmarkCourse } from './data/seoulLandmarks';
import { SEOUL_LINES } from './data/seoulLines';
import { SNACK_TOPIC, type TopicCourse } from './data/typingTopics';
import type { AuthUser, GameSettings, RunConfig, RunResult } from './types/metro';
import { getCurrentUser, logoutUser } from './utils/auth';
import { resolveMultiIdentity } from './utils/multiplayer';
import {
  appendRecord,
  clearRecords,
  loadFavorites,
  loadRecords,
  loadRecordsFromCloud,
  loadSettings,
  saveFavorites,
  saveSettings,
} from './utils/storage';

type ViewName =
  | 'home'
  | 'basic-practice'
  | 'mode-select'
  | 'multi-lobby'
  | 'multi-room'
  | 'setup'
  | 'place-setup'
  | 'company-setup'
  | 'explore-setup'
  | 'snack-setup'
  | 'game'
  | 'landmark-game'
  | 'topic-game'
  | 'result';

const DEFAULT_LINE = SEOUL_LINES[1]; // Seoul Line 2 (default on metrotyping.kr)

const INITIAL_CONFIG: RunConfig = {
  regionId: 'seoul',
  lineId: DEFAULT_LINE.id,
  directionId: DEFAULT_LINE.directions[0].id,
  playMode: 'typing',
  runMode: 'normal',
  startIndex: 0,
  endIndex: DEFAULT_LINE.directions[0].stations.length - 1,
  timeAttackSeconds: 60,
  quizDifficulty: 'easy',
};

const INITIAL_PLACE_CONFIG: PlaceRunConfig = {
  regionId: 'seoul',
  playMode: 'typing',
  runMode: 'normal',
  sortOrder: 'route',
  count: PLACE_REGIONS[0].places.length,
};

const INITIAL_COMPANY_CONFIG: CompanyRunConfig = {
  sectorId: 'all',
  playMode: 'typing',
  runMode: 'normal',
  sortOrder: 'random',
  count: Math.min(15, ALL_COMPANIES.length),
};

const INITIAL_EXPLORE_CONFIG: ExploreRunConfig = {
  topicId: 'highway',
  groupId: 'all',
  playMode: 'typing',
  runMode: 'normal',
  sortOrder: 'route',
  count: EXPLORE_COURSES.highway.landmarks.length,
};

const INITIAL_SNACK_CONFIG: SnackRunConfig = {
  courseId: 'all',
  playMode: 'typing',
  runMode: 'normal',
  sortOrder: 'random',
  count: Math.min(15, ALL_SNACK_WORDS.length),
};

export const App: React.FC = () => {
  const [view, setView] = useState<ViewName>('home');
  const [config, setConfig] = useState<RunConfig>(INITIAL_CONFIG);
  const [activeRunConfig, setActiveRunConfig] = useState<RunConfig>(INITIAL_CONFIG);
  const [placeConfig, setPlaceConfig] = useState<PlaceRunConfig>(INITIAL_PLACE_CONFIG);
  const [activePlaceConfig, setActivePlaceConfig] = useState<PlaceRunConfig>(INITIAL_PLACE_CONFIG);
  const [companyConfig, setCompanyConfig] = useState<CompanyRunConfig>(INITIAL_COMPANY_CONFIG);
  const [exploreConfig, setExploreConfig] = useState<ExploreRunConfig>(INITIAL_EXPLORE_CONFIG);
  const [activeExploreCourse, setActiveExploreCourse] = useState<ExploreTopicCourse>(EXPLORE_COURSES.highway);
  const [snackConfig, setSnackConfig] = useState<SnackRunConfig>(INITIAL_SNACK_CONFIG);
  const [activeMapTopic, setActiveMapTopic] = useState<'place' | 'company' | 'explore'>('place');
  const [activeExploreLabel, setActiveExploreLabel] = useState<string>('휴게소');
  const [activeLandmarkCourse, setActiveLandmarkCourse] = useState<LandmarkCourse>(LANDMARK_COURSES[0]);
  const [activeTopicRun, setActiveTopicRun] = useState<{ topicTitle: string; course: TopicCourse }>({
    topicTitle: SNACK_TOPIC.title,
    course: SNACK_TOPIC.courses[0],
  });
  const [runNonce, setRunNonce] = useState(0);
  const [lastResult, setLastResult] = useState<RunResult | null>(null);

  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser());
  const userId = user?.id;
  const multiIdentity = useMemo(() => resolveMultiIdentity(user), [user]);
  const [activeMultiRoom, setActiveMultiRoom] = useState<{ roomId: string; spectating: boolean } | null>(null);

  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites(getCurrentUser()?.id));
  const [records, setRecords] = useState<RunResult[]>(() => loadRecords(getCurrentUser()?.id));

  const [authOpen, setAuthOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [recordsOpen, setRecordsOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Reload per-user favorites and records (with cloud sync) whenever the signed-in account changes
  useEffect(() => {
    let cancelled = false;
    setFavorites(loadFavorites(userId));
    setRecords(loadRecords(userId));
    if (userId) {
      void loadRecordsFromCloud(userId).then((synced) => {
        if (!cancelled) setRecords(synced);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const userLevel = useMemo(() => {
    const totalStations = records.reduce((sum, r) => sum + r.completedStations, 0);
    return Math.max(1, Math.floor(totalStations / 10) + 1);
  }, [records]);

  // Sync document title per view for accessibility
  useEffect(() => {
    const line = SEOUL_LINES.find((l) => l.id === activeRunConfig.lineId) ?? DEFAULT_LINE;
    if (view === 'home') {
      document.title = '워드 타이핑 (WORD TYPING)';
    } else if (view === 'basic-practice') {
      document.title = '기본 타자 연습 | WORD TYPING';
    } else if (view === 'mode-select') {
      document.title = '싱글 플레이 | WORD TYPING';
    } else if (view === 'multi-lobby') {
      document.title = '멀티플레이 로비 | WORD TYPING';
    } else if (view === 'multi-room') {
      document.title = '멀티플레이 대기실 · 레이스 | WORD TYPING';
    } else if (view === 'setup') {
      document.title = '메트로 운행 설정 | WORD TYPING';
    } else if (view === 'place-setup') {
      document.title = '핫 플레이스 투어 설정 | WORD TYPING';
    } else if (view === 'company-setup') {
      document.title = '컴퍼니 투어 설정 | WORD TYPING';
    } else if (view === 'explore-setup') {
      document.title = `${activeExploreCourse.topicLabel} 운행 설정 | WORD TYPING`;
    } else if (view === 'snack-setup') {
      document.title = '스낵 타이핑 설정 | WORD TYPING';
    } else if (view === 'game') {
      document.title = `${line.name} 운행 중 | WORD TYPING`;
    } else if (view === 'landmark-game') {
      const prefix =
        activeMapTopic === 'company'
          ? '컴퍼니'
          : activeMapTopic === 'explore'
          ? activeExploreLabel
          : '핫 플레이스';
      document.title = `${prefix} · ${activeLandmarkCourse.name} | WORD TYPING`;
    } else if (view === 'topic-game') {
      document.title = `${activeTopicRun.topicTitle} · ${activeTopicRun.course.name} | WORD TYPING`;
    } else {
      document.title = '싱글플레이 운행 결과 | WORD TYPING';
    }
  }, [view, activeRunConfig.lineId, activeLandmarkCourse.name, activeExploreCourse.topicLabel, activeTopicRun, activeMapTopic, activeExploreLabel]);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const id = window.setTimeout(() => setToastMsg(null), 2800);
    return () => window.clearTimeout(id);
  }, [toastMsg]);

  const handleUpdateSettings = (next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleToggleFavorite = (lineId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(lineId);
      const next = exists ? prev.filter((id) => id !== lineId) : [...prev, lineId];
      saveFavorites(next, userId);
      return next;
    });
  };

  const handleStartRun = (resolved: RunConfig) => {
    setConfig(resolved);
    setActiveRunConfig(resolved);
    setRunNonce((n) => n + 1);
    setView('game');
  };

  const handleStartPlaceRun = (resolved: PlaceRunConfig) => {
    const places = resolvePlaceRunList(resolved);
    const region = PLACE_REGIONS.find((r) => r.id === resolved.regionId);
    const courseName = region ? region.name : '전국 핫 플레이스';
    setPlaceConfig(resolved);
    setActivePlaceConfig(resolved);
    setActiveMapTopic('place');
    setActiveLandmarkCourse({
      id: `place-${resolved.regionId}`,
      name: courseName,
      subtitle: `${places.length}곳 투어`,
      badge: region ? region.badge : '전',
      color: '#f59e0b',
      landmarks: places,
    });
    setRunNonce((n) => n + 1);
    setView('landmark-game');
  };

  const handleStartCompanyRun = (resolved: CompanyRunConfig) => {
    const companies = resolveCompanyRunList(resolved);
    const sector = COMPANY_SECTORS.find((s) => s.id === resolved.sectorId);
    const courseName = sector ? `${sector.name} 기업` : '전국 회사';
    setCompanyConfig(resolved);
    setActivePlaceConfig({
      regionId: resolved.sectorId,
      playMode: resolved.playMode,
      runMode: resolved.runMode,
      sortOrder: 'route',
      count: resolved.count,
    });
    setActiveMapTopic('company');
    setActiveLandmarkCourse({
      id: `company-map-${resolved.sectorId}`,
      name: courseName,
      subtitle: `${companies.length}곳 본사 투어`,
      badge: sector ? sector.badge : '회',
      color: '#38bdf8',
      landmarks: companies,
    });
    setRunNonce((n) => n + 1);
    setView('landmark-game');
  };

  const handleSelectExploreCourse = (course: ExploreTopicCourse) => {
    setActiveExploreCourse(course);
    setExploreConfig({
      topicId: course.topicId,
      groupId: 'all',
      playMode: 'typing',
      runMode: 'normal',
      sortOrder: 'route',
      count: course.landmarks.length,
    });
    setView('explore-setup');
  };

  const handleStartExploreRun = (resolved: ExploreRunConfig) => {
    const course = EXPLORE_COURSES[resolved.topicId];
    const filteredLandmarks = resolveExploreRunList(course, resolved);
    setExploreConfig(resolved);
    setActivePlaceConfig({
      regionId: resolved.groupId,
      playMode: resolved.playMode,
      runMode: resolved.runMode,
      sortOrder: 'route',
      count: resolved.count,
    });
    setActiveMapTopic('explore');
    setActiveExploreLabel(course.topicLabel);
    setActiveLandmarkCourse({
      id: `${course.topicId}-${resolved.groupId}`,
      name: resolved.groupId === 'all' ? course.allTitle : resolved.groupId,
      subtitle: `${filteredLandmarks.length}곳 투어`,
      badge: course.badge,
      color: course.color,
      landmarks: filteredLandmarks,
    });
    setRunNonce((n) => n + 1);
    setView('landmark-game');
  };

  const handleFinishRun = (result: RunResult) => {
    setLastResult(result);
    setRecords(appendRecord(result, userId));
    setView('result');
  };

  const isTopicLineId = (lineId?: string) =>
    Boolean(lineId && (lineId.startsWith('snack-') || (lineId.startsWith('company-') && !lineId.startsWith('company-map-'))));

  const isExploreLineId = (lineId?: string) =>
    Boolean(
      lineId &&
        (lineId.startsWith('highway-') ||
          lineId.startsWith('mountain-') ||
          lineId.startsWith('market-'))
    );

  const isCompanyMapLineId = (lineId?: string) =>
    Boolean(lineId && lineId.startsWith('company-map-'));

  const isPlaceLineId = (lineId?: string) =>
    Boolean(lineId && (lineId.startsWith('landmark-') || lineId.startsWith('place-')));

  const handleRetry = () => {
    setRunNonce((n) => n + 1);
    if (
      isPlaceLineId(lastResult?.lineId) ||
      isCompanyMapLineId(lastResult?.lineId) ||
      isExploreLineId(lastResult?.lineId)
    ) {
      setView('landmark-game');
    } else if (isTopicLineId(lastResult?.lineId)) {
      setView('topic-game');
    } else {
      setView('game');
    }
  };

  const handleStartSnackRun = (resolvedCourse: TopicCourse) => {
    setActiveTopicRun({ topicTitle: SNACK_TOPIC.title, course: resolvedCourse });
    setRunNonce((n) => n + 1);
    setView('topic-game');
  };

  const handleClearRecords = () => {
    clearRecords(userId);
    setRecords([]);
    showToast('저장된 운행 기록을 초기화했습니다.');
  };

  const handleAuthSuccess = (nextUser: AuthUser, message: string) => {
    setUser(nextUser);
    showToast(message);
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    showToast('로그아웃되었습니다.');
  };

  const activeAccent =
    view === 'basic-practice'
      ? '#34d399'
      : view === 'company-setup' || (view === 'landmark-game' && activeMapTopic === 'company')
      ? '#38bdf8'
      : view === 'explore-setup'
      ? activeExploreCourse.color
      : view === 'snack-setup'
      ? '#fb923c'
      : view === 'landmark-game' && activeMapTopic === 'explore'
      ? activeLandmarkCourse.color
      : view === 'landmark-game' || view === 'place-setup'
      ? '#f59e0b'
      : view === 'topic-game'
      ? activeTopicRun.course.color
      : SEOUL_LINES.find((l) => l.id === config.lineId)?.color ?? '#00a84f';

  return (
    <div className="app-root">
      {view === 'home' && (
        <HomeScreen
          user={user}
          userLevel={userLevel}
          onStartSingle={() => setView('mode-select')}
          onStartMulti={() => setView('multi-lobby')}
          onStartPractice={() => setView('basic-practice')}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenRecords={() => setRecordsOpen(true)}
          onShowToast={showToast}
        />
      )}

      {view === 'basic-practice' && (
        <BasicPracticeScreen
          user={user}
          userLevel={userLevel}
          settings={settings}
          onSaveResult={(result) => setRecords(appendRecord(result, userId))}
          onBack={() => setView('home')}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onShowToast={showToast}
        />
      )}

      {view === 'multi-lobby' && (
        <MultiLobbyScreen
          user={user}
          userLevel={userLevel}
          identity={multiIdentity}
          onEnterRoom={(roomId, spectating) => {
            setActiveMultiRoom({ roomId, spectating });
            setView('multi-room');
          }}
          onBack={() => setView('home')}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onShowToast={showToast}
        />
      )}

      {view === 'multi-room' && activeMultiRoom && (
        <MultiRoomScreen
          roomId={activeMultiRoom.roomId}
          identity={multiIdentity}
          spectatingInitial={activeMultiRoom.spectating}
          settings={settings}
          onExit={() => {
            setActiveMultiRoom(null);
            setView('multi-lobby');
          }}
          onOpenSettings={() => setSettingsOpen(true)}
          onShowToast={showToast}
        />
      )}

      {view === 'mode-select' && (
        <SingleModeSelectScreen
          user={user}
          userLevel={userLevel}
          onSelectMetro={() => setView('setup')}
          onSelectCompany={() => setView('company-setup')}
          onSelectPlace={() => setView('place-setup')}
          onSelectSnack={() => setView('snack-setup')}
          onSelectExploreCourse={handleSelectExploreCourse}
          onBack={() => setView('home')}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenRecords={() => setRecordsOpen(true)}
          onShowToast={showToast}
        />
      )}

      {view === 'company-setup' && (
        <CompanySetupScreen
          config={companyConfig}
          user={user}
          userLevel={userLevel}
          onChangeConfig={setCompanyConfig}
          onStartRun={handleStartCompanyRun}
          onBack={() => setView('mode-select')}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onShowToast={showToast}
        />
      )}

      {view === 'explore-setup' && (
        <ExploreSetupScreen
          course={activeExploreCourse}
          config={exploreConfig}
          user={user}
          userLevel={userLevel}
          onChangeConfig={setExploreConfig}
          onStartRun={handleStartExploreRun}
          onBack={() => setView('mode-select')}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onShowToast={showToast}
        />
      )}

      {view === 'snack-setup' && (
        <SnackSetupScreen
          config={snackConfig}
          user={user}
          userLevel={userLevel}
          onChangeConfig={setSnackConfig}
          onStartRun={handleStartSnackRun}
          onBack={() => setView('mode-select')}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onShowToast={showToast}
        />
      )}

      {view === 'place-setup' && (
        <PlaceSetupScreen
          config={placeConfig}
          user={user}
          userLevel={userLevel}
          onChangeConfig={setPlaceConfig}
          onStartRun={handleStartPlaceRun}
          onBack={() => setView('mode-select')}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onShowToast={showToast}
        />
      )}

      {view === 'setup' && (
        <SingleSetupScreen
          config={config}
          favorites={favorites}
          user={user}
          userLevel={userLevel}
          onChangeConfig={setConfig}
          onToggleFavorite={handleToggleFavorite}
          onStartRun={handleStartRun}
          onBack={() => setView('mode-select')}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenRecords={() => setRecordsOpen(true)}
          onShowToast={showToast}
        />
      )}

      {view === 'game' && (
        <GameplayScreen
          key={runNonce}
          config={activeRunConfig}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onFinish={handleFinishRun}
          onExit={() => setView('setup')}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {view === 'landmark-game' && (
        <LandmarkGameScreen
          key={runNonce}
          course={activeLandmarkCourse}
          topicLabel={
            activeMapTopic === 'company'
              ? '컴퍼니'
              : activeMapTopic === 'explore'
              ? activeExploreLabel
              : '핫 플레이스'
          }
          playMode={activePlaceConfig.playMode}
          runMode={activePlaceConfig.runMode}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onFinish={handleFinishRun}
          onExit={() =>
            setView(
              activeMapTopic === 'company'
                ? 'company-setup'
                : activeMapTopic === 'explore'
                ? 'explore-setup'
                : 'place-setup'
            )
          }
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {view === 'topic-game' && (
        <TopicGameScreen
          key={runNonce}
          topicTitle={activeTopicRun.topicTitle}
          course={activeTopicRun.course}
          settings={settings}
          onFinish={handleFinishRun}
          onExit={() => setView('snack-setup')}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {view === 'result' && lastResult && (
        <ResultScreen
          result={lastResult}
          user={user}
          userLevel={userLevel}
          onRetry={handleRetry}
          onBackToSetup={() =>
            setView(
              isCompanyMapLineId(lastResult.lineId)
                ? 'company-setup'
                : isPlaceLineId(lastResult.lineId)
                ? 'place-setup'
                : isExploreLineId(lastResult.lineId)
                ? 'explore-setup'
                : isTopicLineId(lastResult.lineId)
                ? 'snack-setup'
                : 'setup'
            )
          }
          onGoHome={() => setView('home')}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onShowToast={showToast}
        />
      )}

      <AuthModal
        open={authOpen}
        user={user}
        records={records}
        userLevel={userLevel}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
        onOpenRecords={() => setRecordsOpen(true)}
        onClose={() => setAuthOpen(false)}
      />

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        accentColor={activeAccent}
        onChange={handleUpdateSettings}
        onClose={() => setSettingsOpen(false)}
      />

      <RecordsModal
        open={recordsOpen}
        records={records}
        onClear={handleClearRecords}
        onClose={() => setRecordsOpen(false)}
      />

      {/* Polite status toast */}
      <div className="toast-container" role="status" aria-live="polite" aria-atomic="true">
        {toastMsg && <div className="metro-toast">{toastMsg}</div>}
      </div>
    </div>
  );
};

export default App;
