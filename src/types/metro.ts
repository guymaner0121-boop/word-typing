export type RegionId = 'seoul' | 'busan' | 'daegu' | 'gwangju' | 'daejeon';

export type PlayMode = 'typing' | 'quiz';

export type RunMode =
  | 'normal'
  | 'timeattack'
  | 'announcement'
  | 'chase'
  | 'memory'
  | 'infinite'
  | 'english';

export type TrainMotionMode = 'classic' | 'dynamic';
export type AdvanceMode = 'manual' | 'auto';
export type HangulLayout = '2beolsik' | '3beolsik';
export type BackspaceMode = 'jamo' | 'syllable';
export type MapTheme = 'dark' | 'light';
export type MapCameraMode = 'follow' | 'overview';

export interface Station {
  code: string;
  name: string;
  en: string;
  lat: number;
  lng: number;
  transfers?: string[];
  express?: boolean;
}

export interface DirectionOption {
  id: string;
  label: string;
  isExpress?: boolean;
  isLoop?: boolean;
  stations: Station[];
}

export interface SubwayLine {
  id: string;
  regionId: RegionId;
  badgeText: string;
  name: string;
  fullName: string;
  color: string;
  activeBg: string;
  isLoop?: boolean;
  hasExpress?: boolean;
  directions: DirectionOption[];
  /** Primary route polyline segments (in geographic order) for map rendering */
  mapPolylines: Station[][];
  /** Total unique station count displayed in setup UI */
  stationCount: number;
}

export interface RegionInfo {
  id: RegionId;
  name: string;
  shortName: string;
  enabled: boolean;
  comingSoonLabel?: string;
}

export interface GameSettings {
  uiScale: number;
  trainMotion: TrainMotionMode;
  advanceMode: AdvanceMode;
  hangulLayout: HangulLayout;
  backspaceMode: BackspaceMode;
  bgmVolume: number;
  typeSoundVolume: number;
  errorSoundVolume: number;
  mapTheme: MapTheme;
  cameraMode: MapCameraMode;
  mapZoom: number;
}

export interface RunConfig {
  regionId: RegionId;
  lineId: string;
  directionId: string;
  playMode: PlayMode;
  runMode: RunMode;
  startIndex: number;
  endIndex: number;
  timeAttackSeconds: number;
  quizDifficulty: 'easy' | 'normal' | 'hard';
}

export interface RunResult {
  lineId: string;
  lineName: string;
  lineFullName: string;
  lineBadge: string;
  lineColor: string;
  directionLabel: string;
  playMode: PlayMode;
  runMode: RunMode;
  startStation: string;
  endStation: string;
  finalStation: string;
  completedStations: number;
  totalStations: number;
  elapsedMs: number;
  cpm: number;
  accuracy: number;
  typos: number;
  transfersUsed: number;
  status: 'completed' | 'timeout' | 'caught';
  timestamp: number;
}

export type AuthProvider = 'email';

export interface AuthUser {
  id: string;
  email: string;
  nickname: string;
  provider: AuthProvider;
  createdAt: number;
}

