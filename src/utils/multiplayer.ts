import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { ALL_COMPANIES } from '../data/companyData';
import { HIGHWAY_COURSE, MARKET_COURSE, MOUNTAIN_COURSE } from '../data/exploreTopics';
import { ALL_PLACES } from '../data/placeRegions';
import { SNACK_TOPIC } from '../data/typingTopics';
import type { AuthUser } from '../types/metro';
import { db } from './firebase';

export type MultiTopicId = 'place' | 'mountain' | 'market' | 'highway' | 'company' | 'snack';
export type MultiMode = 'normal' | 'memory' | 'english';
export type MultiVisibility = 'public' | 'private';
export type MultiRoomStatus = 'waiting' | 'countdown' | 'playing' | 'finished';

export interface MultiWord {
  code: string;
  name: string;
  en: string;
  category: string;
  desc: string;
}

export interface MultiPlayer {
  id: string;
  nickname: string;
  isHost: boolean;
  isBot: boolean;
  ready: boolean;
  progress: number; // completed word count
  cpm: number;
  accuracy: number;
  finished: boolean;
  finishTimeMs: number;
  rank: number;
}

export interface MultiChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
}

export interface MultiRoom {
  id: string;
  title: string;
  hostId: string;
  hostNickname: string;
  topicId: MultiTopicId;
  topicLabel: string;
  topicColor: string;
  courseLabel: string;
  mode: MultiMode;
  visibility: MultiVisibility;
  password: string;
  maxPlayers: number;
  status: MultiRoomStatus;
  words: MultiWord[];
  players: MultiPlayer[];
  chat: MultiChatMessage[];
  startedAt: number;
  createdAt: number;
  updatedAt: number;
}

export interface MultiPlayerStats {
  userId: string;
  nickname: string;
  totalWins: number;
  todayWins: number;
  todayDate: string;
  totalGames: number;
  bestCpm: number;
  updatedAt: number;
}

export interface MultiIdentity {
  id: string;
  nickname: string;
  isGuest: boolean;
}

export interface MultiTopicMeta {
  id: MultiTopicId;
  label: string;
  shortLabel: string;
  color: string;
  description: string;
}

export const MULTI_TOPICS: MultiTopicMeta[] = [
  { id: 'place', label: '핫 플레이스', shortLabel: '핫플', color: '#f59e0b', description: '전국 명소 · 핫플 200곳' },
  { id: 'mountain', label: '마운틴', shortLabel: '마운틴', color: '#22c55e', description: '전국 명산 165곳' },
  { id: 'market', label: '마켓', shortLabel: '마켓', color: '#fb7185', description: '전국 전통시장 50곳' },
  { id: 'highway', label: '휴게소', shortLabel: '휴게소', color: '#818cf8', description: '전국 고속도로 휴게소 50곳' },
  { id: 'company', label: '컴퍼니', shortLabel: '컴퍼니', color: '#38bdf8', description: '전국 대표 기업 100곳' },
  { id: 'snack', label: '스낵', shortLabel: '스낵', color: '#fb923c', description: '인기 과자 · 간식 50종' },
];

export const MULTI_MODE_LABELS: Record<MultiMode, string> = {
  normal: '일반 모드',
  memory: '암기 모드',
  english: '영어 모드',
};

const ROOMS_COL = 'multi_rooms';
const STATS_COL = 'multi_stats';
const GUEST_ID_KEY = 'wordtyping_multi_guest_v1';
const STALE_ROOM_MS = 1000 * 60 * 90; // 90 min

const BOT_NAMES = ['타자봇 알파', '스피드봇 베타', '번개손 감마', '키보드 마스터', '워드의 신'];

export function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function resolveMultiIdentity(user: AuthUser | null): MultiIdentity {
  if (user) {
    return { id: user.id, nickname: user.nickname, isGuest: false };
  }
  try {
    const raw = localStorage.getItem(GUEST_ID_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { id?: string; nickname?: string };
      if (parsed.id && parsed.nickname) {
        return { id: parsed.id, nickname: parsed.nickname, isGuest: true };
      }
    }
  } catch {
    // ignore
  }
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const created = {
    id: `guest_${Date.now().toString(36)}_${suffix}`,
    nickname: `게스트${suffix}`,
  };
  try {
    localStorage.setItem(GUEST_ID_KEY, JSON.stringify(created));
  } catch {
    // ignore
  }
  return { ...created, isGuest: true };
}

function getTopicPool(topicId: MultiTopicId): MultiWord[] {
  switch (topicId) {
    case 'place':
      return ALL_PLACES.map((p) => ({
        code: p.code,
        name: p.name,
        en: p.en,
        category: p.regionName,
        desc: p.desc,
      }));
    case 'mountain':
      return MOUNTAIN_COURSE.landmarks.map((m) => ({
        code: m.code,
        name: m.name,
        en: m.en,
        category: m.category,
        desc: m.desc,
      }));
    case 'market':
      return MARKET_COURSE.landmarks.map((m) => ({
        code: m.code,
        name: m.name,
        en: m.en,
        category: m.category,
        desc: m.desc,
      }));
    case 'highway':
      return HIGHWAY_COURSE.landmarks.map((h) => ({
        code: h.code,
        name: h.name,
        en: h.en,
        category: h.category,
        desc: h.desc,
      }));
    case 'company':
      return ALL_COMPANIES.map((c) => ({
        code: c.code,
        name: c.name,
        en: c.en,
        category: c.sectorName,
        desc: c.desc,
      }));
    case 'snack':
      return SNACK_TOPIC.courses.flatMap((c) =>
        c.words.map((w) => ({
          code: w.code,
          name: w.name,
          en: w.en,
          category: w.category,
          desc: w.desc,
        }))
      );
  }
}

export function pickMultiWords(topicId: MultiTopicId, count: number): MultiWord[] {
  const pool = [...getTopicPool(topicId)];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const safeCount = Math.max(5, Math.min(30, Math.min(pool.length, Math.trunc(count))));
  return pool.slice(0, safeCount);
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function getTopicMeta(topicId: MultiTopicId): MultiTopicMeta {
  return MULTI_TOPICS.find((t) => t.id === topicId) ?? MULTI_TOPICS[0];
}

export function subscribeMultiRooms(
  onUpdate: (rooms: MultiRoom[]) => void,
  onError?: () => void
): Unsubscribe {
  return onSnapshot(
    collection(db, ROOMS_COL),
    (snap) => {
      const now = Date.now();
      const rooms = snap.docs
        .map((d) => d.data() as MultiRoom)
        .filter(
          (r) =>
            r &&
            typeof r.id === 'string' &&
            Array.isArray(r.players) &&
            r.players.length > 0 &&
            now - (r.updatedAt || r.createdAt || 0) < STALE_ROOM_MS
        )
        .sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
      onUpdate(rooms);
    },
    () => {
      onError?.();
    }
  );
}

export function subscribeMultiRoom(
  roomId: string,
  onUpdate: (room: MultiRoom | null) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, ROOMS_COL, roomId),
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      onUpdate(snap.data() as MultiRoom);
    },
    () => {
      onUpdate(null);
    }
  );
}

export function subscribeMultiLeaderboard(
  onUpdate: (stats: MultiPlayerStats[]) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, STATS_COL),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as MultiPlayerStats)
        .filter((s) => s && typeof s.userId === 'string')
        .sort((a, b) => b.totalWins - a.totalWins || b.bestCpm - a.bestCpm);
      onUpdate(list);
    },
    () => {
      onUpdate([]);
    }
  );
}

export async function createMultiRoom(params: {
  host: MultiIdentity;
  title: string;
  topicId: MultiTopicId;
  mode: MultiMode;
  visibility: MultiVisibility;
  password: string;
  maxPlayers: number;
  wordCount: number;
}): Promise<MultiRoom> {
  const meta = getTopicMeta(params.topicId);
  const words = pickMultiWords(params.topicId, params.wordCount);
  const id = generateRoomCode();
  const now = Date.now();
  const cleanTitle = params.title.trim().slice(0, 40) || `${params.host.nickname}의 방`;
  const cleanMax = Math.max(2, Math.min(8, Math.trunc(params.maxPlayers)));

  const room: MultiRoom = {
    id,
    title: cleanTitle,
    hostId: params.host.id,
    hostNickname: params.host.nickname.slice(0, 24),
    topicId: params.topicId,
    topicLabel: meta.label,
    topicColor: meta.color,
    courseLabel: `${meta.label} · ${words.length}문제`,
    mode: params.mode,
    visibility: params.visibility,
    password: params.visibility === 'private' ? params.password.trim().slice(0, 24) : '',
    maxPlayers: cleanMax,
    status: 'waiting',
    words,
    players: [
      {
        id: params.host.id,
        nickname: params.host.nickname.slice(0, 24),
        isHost: true,
        isBot: false,
        ready: true,
        progress: 0,
        cpm: 0,
        accuracy: 100,
        finished: false,
        finishTimeMs: 0,
        rank: 0,
      },
    ],
    chat: [
      {
        id: `sys_${now}`,
        senderId: 'system',
        senderName: '시스템',
        text: `방이 생성되었습니다! 초대 코드: ${id}`,
        timestamp: now,
      },
    ],
    startedAt: 0,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(doc(db, ROOMS_COL, id), room);
  return room;
}

export async function joinMultiRoom(
  roomId: string,
  player: MultiIdentity,
  passwordInput = ''
): Promise<{ ok: true; room: MultiRoom; spectating: boolean } | { ok: false; error: string }> {
  const ref = doc(db, ROOMS_COL, roomId);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    return { ok: false, error: '존재하지 않거나 이미 종료된 방입니다.' };
  }
  const room = snap.data() as MultiRoom;

  if (room.visibility === 'private' && room.password && room.password !== passwordInput.trim()) {
    return { ok: false, error: '비밀방 비밀번호가 일치하지 않습니다.' };
  }

  // Already in room
  if (room.players.some((p) => p.id === player.id)) {
    return { ok: true, room, spectating: false };
  }

  // Mid-game -> spectate
  if (room.status === 'playing' || room.status === 'countdown') {
    return { ok: true, room, spectating: true };
  }

  if (room.players.length >= room.maxPlayers) {
    return { ok: false, error: '방 정원이 가득 찼습니다.' };
  }

  const now = Date.now();
  const nextPlayers: MultiPlayer[] = [
    ...room.players,
    {
      id: player.id,
      nickname: player.nickname.slice(0, 24),
      isHost: false,
      isBot: false,
      ready: false,
      progress: 0,
      cpm: 0,
      accuracy: 100,
      finished: false,
      finishTimeMs: 0,
      rank: 0,
    },
  ];
  const nextChat = [
    ...room.chat,
    {
      id: `join_${now}`,
      senderId: 'system',
      senderName: '시스템',
      text: `${player.nickname}님이 입장했습니다.`,
      timestamp: now,
    },
  ].slice(-30);

  const updated: MultiRoom = {
    ...room,
    players: nextPlayers,
    chat: nextChat,
    updatedAt: now,
  };
  await setDoc(ref, updated);
  return { ok: true, room: updated, spectating: false };
}

export async function leaveMultiRoom(roomId: string, playerId: string): Promise<void> {
  const ref = doc(db, ROOMS_COL, roomId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const room = snap.data() as MultiRoom;
  const leaving = room.players.find((p) => p.id === playerId);
  if (!leaving) return;

  const remaining = room.players.filter((p) => p.id !== playerId);
  const humansLeft = remaining.filter((p) => !p.isBot);

  if (humansLeft.length === 0) {
    await deleteDoc(ref);
    return;
  }

  let hostId = room.hostId;
  let hostNickname = room.hostNickname;
  let nextPlayers = remaining;

  if (leaving.isHost) {
    const newHost = humansLeft[0];
    hostId = newHost.id;
    hostNickname = newHost.nickname;
    nextPlayers = remaining.map((p) =>
      p.id === newHost.id ? { ...p, isHost: true, ready: true } : p
    );
  }

  const now = Date.now();
  const nextChat = [
    ...room.chat,
    {
      id: `leave_${now}`,
      senderId: 'system',
      senderName: '시스템',
      text: `${leaving.nickname}님이 퇴장했습니다.`,
      timestamp: now,
    },
  ].slice(-30);

  await updateDoc(ref, {
    hostId,
    hostNickname,
    players: nextPlayers,
    chat: nextChat,
    updatedAt: now,
  });
}

export async function togglePlayerReady(roomId: string, playerId: string): Promise<void> {
  const ref = doc(db, ROOMS_COL, roomId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const room = snap.data() as MultiRoom;
  const nextPlayers = room.players.map((p) =>
    p.id === playerId ? { ...p, ready: !p.ready } : p
  );
  await updateDoc(ref, { players: nextPlayers, updatedAt: Date.now() });
}

export async function addBotToRoom(roomId: string): Promise<{ ok: boolean; error?: string }> {
  const ref = doc(db, ROOMS_COL, roomId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return { ok: false, error: '방을 찾을 수 없습니다.' };
  const room = snap.data() as MultiRoom;
  if (room.players.length >= room.maxPlayers) {
    return { ok: false, error: '이미 정원이 가득 찼습니다.' };
  }
  const existingBots = room.players.filter((p) => p.isBot).length;
  const botName = BOT_NAMES[existingBots % BOT_NAMES.length];
  const now = Date.now();
  const bot: MultiPlayer = {
    id: `bot_${now.toString(36)}_${existingBots + 1}`,
    nickname: botName,
    isHost: false,
    isBot: true,
    ready: true,
    progress: 0,
    cpm: 0,
    accuracy: 100,
    finished: false,
    finishTimeMs: 0,
    rank: 0,
  };
  await updateDoc(ref, {
    players: [...room.players, bot],
    chat: [
      ...room.chat,
      {
        id: `bot_${now}`,
        senderId: 'system',
        senderName: '시스템',
        text: `🤖 ${botName}이(가) 참가했습니다.`,
        timestamp: now,
      },
    ].slice(-30),
    updatedAt: now,
  });
  return { ok: true };
}

export async function removeBotFromRoom(roomId: string, botId: string): Promise<void> {
  const ref = doc(db, ROOMS_COL, roomId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const room = snap.data() as MultiRoom;
  await updateDoc(ref, {
    players: room.players.filter((p) => p.id !== botId),
    updatedAt: Date.now(),
  });
}

export async function sendRoomChat(
  roomId: string,
  sender: MultiIdentity,
  textRaw: string
): Promise<void> {
  const text = textRaw.trim().slice(0, 120);
  if (!text) return;
  const ref = doc(db, ROOMS_COL, roomId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const room = snap.data() as MultiRoom;
  const now = Date.now();
  const nextChat = [
    ...room.chat,
    {
      id: `msg_${now}_${Math.random().toString(36).slice(2, 6)}`,
      senderId: sender.id,
      senderName: sender.nickname.slice(0, 24),
      text,
      timestamp: now,
    },
  ].slice(-30);
  await updateDoc(ref, { chat: nextChat, updatedAt: now });
}

export async function startMultiRace(roomId: string): Promise<{ ok: boolean; error?: string }> {
  const ref = doc(db, ROOMS_COL, roomId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return { ok: false, error: '방을 찾을 수 없습니다.' };
  const room = snap.data() as MultiRoom;

  const notReady = room.players.filter((p) => !p.isHost && !p.isBot && !p.ready);
  if (notReady.length > 0) {
    return { ok: false, error: '아직 준비하지 않은 참가자가 있습니다.' };
  }

  const now = Date.now();
  const resetPlayers = room.players.map((p) => ({
    ...p,
    progress: 0,
    cpm: 0,
    accuracy: 100,
    finished: false,
    finishTimeMs: 0,
    rank: 0,
  }));

  await updateDoc(ref, {
    status: 'playing',
    startedAt: now + 3000, // 3-second synchronized countdown
    players: resetPlayers,
    updatedAt: now,
  });
  return { ok: true };
}

export async function updatePlayerRaceProgress(
  roomId: string,
  playerId: string,
  patch: {
    progress: number;
    cpm: number;
    accuracy: number;
    finished: boolean;
    finishTimeMs: number;
  }
): Promise<{ isWinner: boolean; rank: number }> {
  const ref = doc(db, ROOMS_COL, roomId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return { isWinner: false, rank: 0 };
  const room = snap.data() as MultiRoom;

  const finishedCountBefore = room.players.filter((p) => p.finished && p.id !== playerId).length;
  const existingPlayer = room.players.find((p) => p.id === playerId);
  const assignedRank =
    patch.finished
      ? existingPlayer?.rank && existingPlayer.rank > 0
        ? existingPlayer.rank
        : finishedCountBefore + 1
      : 0;

  const nextPlayers = room.players.map((p) =>
    p.id === playerId
      ? {
          ...p,
          progress: patch.progress,
          cpm: Math.min(5000, Math.max(0, Math.trunc(patch.cpm))),
          accuracy: Math.min(100, Math.max(0, Math.round(patch.accuracy))),
          finished: patch.finished,
          finishTimeMs: Math.max(0, Math.trunc(patch.finishTimeMs)),
          rank: assignedRank,
        }
      : p
  );

  const allDone = nextPlayers.every((p) => p.finished);
  await updateDoc(ref, {
    players: nextPlayers,
    status: allDone ? 'finished' : room.status,
    updatedAt: Date.now(),
  });

  return { isWinner: patch.finished && assignedRank === 1, rank: assignedRank };
}

export async function updateBotsBatch(
  roomId: string,
  botUpdates: Record<string, { progress: number; cpm: number; finished: boolean; finishTimeMs: number }>
): Promise<void> {
  const ref = doc(db, ROOMS_COL, roomId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const room = snap.data() as MultiRoom;
  if (room.status !== 'playing') return;

  let finishedCount = room.players.filter((p) => p.finished).length;
  let changed = false;

  const nextPlayers = room.players.map((p) => {
    const upd = botUpdates[p.id];
    if (!upd || !p.isBot || p.finished) return p;
    changed = true;
    let rank = p.rank;
    if (upd.finished && !p.finished) {
      finishedCount += 1;
      rank = finishedCount;
    }
    return {
      ...p,
      progress: upd.progress,
      cpm: upd.cpm,
      accuracy: 97,
      finished: upd.finished,
      finishTimeMs: upd.finishTimeMs,
      rank,
    };
  });

  if (!changed) return;
  const allDone = nextPlayers.every((p) => p.finished);
  await updateDoc(ref, {
    players: nextPlayers,
    status: allDone ? 'finished' : room.status,
    updatedAt: Date.now(),
  });
}

export async function resetRoomToWaiting(roomId: string): Promise<void> {
  const ref = doc(db, ROOMS_COL, roomId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const room = snap.data() as MultiRoom;
  const newWords = pickMultiWords(room.topicId, room.words.length);
  const now = Date.now();
  const nextPlayers = room.players.map((p) => ({
    ...p,
    ready: p.isHost || p.isBot,
    progress: 0,
    cpm: 0,
    accuracy: 100,
    finished: false,
    finishTimeMs: 0,
    rank: 0,
  }));

  await updateDoc(ref, {
    status: 'waiting',
    startedAt: 0,
    words: newWords,
    players: nextPlayers,
    updatedAt: now,
  });
}

export async function recordMultiMatchOutcome(
  identity: MultiIdentity,
  won: boolean,
  cpm: number
): Promise<void> {
  const ref = doc(db, STATS_COL, identity.id);
  const today = getTodayDateKey();
  const now = Date.now();
  const safeCpm = Math.min(5000, Math.max(0, Math.trunc(cpm)));

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const fresh: MultiPlayerStats = {
        userId: identity.id.slice(0, 80),
        nickname: identity.nickname.slice(0, 24),
        totalWins: won ? 1 : 0,
        todayWins: won ? 1 : 0,
        todayDate: today,
        totalGames: 1,
        bestCpm: safeCpm,
        updatedAt: now,
      };
      await setDoc(ref, fresh);
      return;
    }

    const prev = snap.data() as MultiPlayerStats;
    const isSameDay = prev.todayDate === today;
    const next: MultiPlayerStats = {
      userId: prev.userId || identity.id.slice(0, 80),
      nickname: identity.nickname.slice(0, 24),
      totalWins: (prev.totalWins || 0) + (won ? 1 : 0),
      todayWins: (isSameDay ? prev.todayWins || 0 : 0) + (won ? 1 : 0),
      todayDate: today,
      totalGames: (prev.totalGames || 0) + 1,
      bestCpm: Math.max(prev.bestCpm || 0, safeCpm),
      updatedAt: now,
    };
    await setDoc(ref, next);
  } catch {
    // Ignore transient stats error
  }
}
