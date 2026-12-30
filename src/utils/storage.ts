import type { GameSettings, RunResult } from '../types/metro';

const SETTINGS_KEY = 'metrotyping_clone_settings_v1';
const FAVORITES_KEY = 'metrotyping_clone_favorites_v1';
const RECORDS_KEY = 'metrotyping_clone_records_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  uiScale: 100,
  trainMotion: 'dynamic',
  advanceMode: 'manual',
  hangulLayout: '2beolsik',
  backspaceMode: 'jamo',
  bgmVolume: 0,
  typeSoundVolume: 65,
  errorSoundVolume: 65,
  mapTheme: 'dark',
  cameraMode: 'follow',
  mapZoom: 100,
};

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

function scopedKey(base: string, userId?: string): string {
  const uid = userId && userId.trim() ? userId.trim() : 'guest';
  return `${base}_${uid}`;
}

export function loadFavorites(userId?: string): string[] {
  try {
    const raw = localStorage.getItem(scopedKey(FAVORITES_KEY, userId));
    if (!raw) return ['seoul-2'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : ['seoul-2'];
  } catch {
    return ['seoul-2'];
  }
}

export function saveFavorites(ids: string[], userId?: string): void {
  try {
    localStorage.setItem(scopedKey(FAVORITES_KEY, userId), JSON.stringify(ids));
  } catch {
    // Ignore
  }
}

export function loadRecords(userId?: string): RunResult[] {
  try {
    const raw = localStorage.getItem(scopedKey(RECORDS_KEY, userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendRecord(record: RunResult, userId?: string): RunResult[] {
  const existing = loadRecords(userId);
  const next = [record, ...existing].slice(0, 60);
  try {
    localStorage.setItem(scopedKey(RECORDS_KEY, userId), JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function clearRecords(userId?: string): void {
  try {
    localStorage.removeItem(scopedKey(RECORDS_KEY, userId));
  } catch {
    // Ignore
  }
}

export function formatDuration(ms: number): string {
  const safe = Math.max(0, ms);
  const totalSeconds = Math.floor(safe / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const centis = Math.floor((safe % 1000) / 10);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}
