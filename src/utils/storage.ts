import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import type { GameSettings, RunResult } from '../types/metro';
import { syncAccountStatsToCloud } from './auth';
import { db } from './firebase';

const SETTINGS_KEY = 'metrotyping_clone_settings_v1';
const FAVORITES_KEY = 'metrotyping_clone_favorites_v1';
const RECORDS_KEY = 'metrotyping_clone_records_v1';
const RECORDS_COL = 'records';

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

export async function loadRecordsFromCloud(userId?: string): Promise<RunResult[]> {
  const local = loadRecords(userId);
  if (!userId || userId === 'guest') return local;
  try {
    const q = query(collection(db, RECORDS_COL), where('userId', '==', userId));
    const snap = await getDocs(q);
    const cloud: RunResult[] = snap.docs.map((d) => {
      const data = d.data() as RunResult & { userId?: string };
      const { userId: _uid, ...rest } = data;
      return rest;
    });
    if (cloud.length === 0) return local;

    const seen = new Set(cloud.map((r) => `${r.timestamp}_${r.lineId}`));
    const merged = [
      ...cloud,
      ...local.filter((r) => !seen.has(`${r.timestamp}_${r.lineId}`)),
    ]
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 60);

    try {
      localStorage.setItem(scopedKey(RECORDS_KEY, userId), JSON.stringify(merged));
    } catch {
      // Ignore
    }
    return merged;
  } catch {
    return local;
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

  if (userId && userId !== 'guest') {
    const recId = `${userId}_${record.timestamp}_${Math.random().toString(36).slice(2, 7)}`;
    const payload = {
      userId: userId.slice(0, 80),
      lineId: String(record.lineId || '').slice(0, 80),
      lineName: String(record.lineName || '').slice(0, 80),
      lineFullName: String(record.lineFullName || '').slice(0, 120),
      lineBadge: String(record.lineBadge || '').slice(0, 12),
      lineColor: String(record.lineColor || '#38bdf8').slice(0, 30),
      directionLabel: String(record.directionLabel || '').slice(0, 80),
      playMode: String(record.playMode || 'typing').slice(0, 30),
      runMode: String(record.runMode || 'normal').slice(0, 30),
      startStation: String(record.startStation || '').slice(0, 80),
      endStation: String(record.endStation || '').slice(0, 80),
      finalStation: String(record.finalStation || '').slice(0, 80),
      completedStations: Math.min(1000, Math.max(0, Math.trunc(record.completedStations || 0))),
      totalStations: Math.min(1000, Math.max(1, Math.trunc(record.totalStations || 1))),
      elapsedMs: Math.max(0, Math.trunc(record.elapsedMs || 0)),
      cpm: Math.min(5000, Math.max(0, Math.trunc(record.cpm || 0))),
      accuracy: Math.min(100, Math.max(0, Number(record.accuracy || 0))),
      typos: Math.max(0, Math.trunc(record.typos || 0)),
      transfersUsed: Math.max(0, Math.trunc(record.transfersUsed || 0)),
      status:
        record.status === 'timeout' || record.status === 'caught' ? record.status : 'completed',
      timestamp: Math.max(1, Math.trunc(record.timestamp || Date.now())),
    };

    void setDoc(doc(db, RECORDS_COL, recId), payload).catch(() => {});

    const totalCompleted = next.reduce((s, r) => s + (r.completedStations || 0), 0);
    const bestCpm = next.reduce((m, r) => Math.max(m, r.cpm || 0), 0);
    void syncAccountStatsToCloud(userId, {
      runCount: next.length,
      totalCompleted,
      bestCpm,
      lastPlayedAt: payload.timestamp,
    });
  }

  return next;
}

export function clearRecords(userId?: string): void {
  try {
    localStorage.removeItem(scopedKey(RECORDS_KEY, userId));
  } catch {
    // Ignore
  }

  if (userId && userId !== 'guest') {
    void (async () => {
      try {
        const q = query(collection(db, RECORDS_COL), where('userId', '==', userId));
        const snap = await getDocs(q);
        await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
        await syncAccountStatsToCloud(userId, {
          runCount: 0,
          totalCompleted: 0,
          bestCpm: 0,
          lastPlayedAt: 0,
        });
      } catch {
        // Ignore
      }
    })();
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
