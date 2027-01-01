import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import type { AuthUser } from '../types/metro';
import { db } from './firebase';

export interface StoredAccount extends AuthUser {
  passwordHash: string;
  passwordAlgo?: 'sha256' | 'fallback';
  runCount?: number;
  totalCompleted?: number;
  bestCpm?: number;
  lastPlayedAt?: number;
}

export interface AdminAccountView extends AuthUser {
  runCount: number;
  totalCompleted: number;
  bestCpm: number;
  lastPlayedAt: number | null;
}

export const USERS_KEY = 'metrotyping_users_v1';
const USERS_BACKUP_KEY = 'wordtyping_users_backup_v1';
const SESSION_KEY = 'metrotyping_session_v1';
const ADMIN_PW_KEY = 'wordtyping_admin_pw_v1';
export const DEFAULT_ADMIN_PASSWORD = 'admin1234';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ACCOUNTS_COL = 'accounts';
const ADMIN_CONFIG_COL = 'app_config';
const ADMIN_CONFIG_DOC = 'admin';

export type AuthResult =
  | { ok: true; user: AuthUser }
  | {
      ok: false;
      error: string;
      code?: 'invalid' | 'exists' | 'not_found' | 'wrong_password' | 'storage_error';
    };

function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

function sanitizeUser(account: StoredAccount): AuthUser {
  return {
    id: account.id,
    email: account.email,
    nickname: account.nickname,
    provider: 'email',
    createdAt: account.createdAt,
  };
}

function toAdminView(account: StoredAccount): AdminAccountView {
  return {
    ...sanitizeUser(account),
    runCount: typeof account.runCount === 'number' ? account.runCount : 0,
    totalCompleted: typeof account.totalCompleted === 'number' ? account.totalCompleted : 0,
    bestCpm: typeof account.bestCpm === 'number' ? account.bestCpm : 0,
    lastPlayedAt:
      typeof account.lastPlayedAt === 'number' && account.lastPlayedAt > 0
        ? account.lastPlayedAt
        : null,
  };
}

function toFirestoreAccountPayload(account: StoredAccount): Record<string, unknown> {
  return {
    id: account.id,
    email: normalizeEmail(account.email),
    nickname: account.nickname.trim(),
    provider: 'email',
    createdAt: Math.trunc(account.createdAt || Date.now()),
    passwordHash: account.passwordHash,
    passwordAlgo: account.passwordAlgo === 'fallback' ? 'fallback' : 'sha256',
    runCount: Math.max(0, Math.trunc(account.runCount ?? 0)),
    totalCompleted: Math.max(0, Math.trunc(account.totalCompleted ?? 0)),
    bestCpm: Math.min(5000, Math.max(0, Math.trunc(account.bestCpm ?? 0))),
    lastPlayedAt: Math.max(0, Math.trunc(account.lastPlayedAt ?? 0)),
  };
}

function parseAccountList(raw: string | null): StoredAccount[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is StoredAccount =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.email === 'string' &&
          typeof item.nickname === 'string' &&
          typeof item.passwordHash === 'string'
      )
      .map((item) => ({
        ...item,
        email: normalizeEmail(item.email),
        nickname: item.nickname.trim(),
        provider: 'email' as const,
        createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
      }));
  } catch {
    return [];
  }
}

export function readAccounts(): StoredAccount[] {
  try {
    const primary = parseAccountList(localStorage.getItem(USERS_KEY));
    const backup = parseAccountList(localStorage.getItem(USERS_BACKUP_KEY));
    if (primary.length === 0 && backup.length > 0) {
      writeAccounts(backup);
      return backup;
    }
    if (primary.length > 0 && backup.length > primary.length) {
      const seen = new Set(primary.map((a) => a.email));
      const merged = [...primary, ...backup.filter((a) => !seen.has(a.email))];
      writeAccounts(merged);
      return merged;
    }
    return primary;
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]): boolean {
  try {
    const serialized = JSON.stringify(accounts);
    localStorage.setItem(USERS_KEY, serialized);
    localStorage.setItem(USERS_BACKUP_KEY, serialized);
    return localStorage.getItem(USERS_KEY) !== null;
  } catch {
    return false;
  }
}

function upsertLocalAccount(account: StoredAccount): void {
  const existing = readAccounts().filter(
    (a) => a.id !== account.id && normalizeEmail(a.email) !== normalizeEmail(account.email)
  );
  writeAccounts([account, ...existing]);
}

function writeSession(user: AuthUser | null): void {
  try {
    if (!user) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `email_${crypto.randomUUID()}`;
  }
  return `email_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function fallbackHash(password: string): string {
  let h1 = 0xdeadbeef ^ password.length;
  let h2 = 0x41c6ce57 ^ password.length;
  for (let i = 0; i < password.length; i++) {
    const ch = password.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `fb_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const encoded = new TextEncoder().encode(`metrotyping:${password}`);
      const digest = await crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      return fallbackHash(password);
    }
  }
  return fallbackHash(password);
}

async function matchesPassword(account: StoredAccount, password: string): Promise<boolean> {
  const currentHash = await hashPassword(password);
  if (account.passwordHash === currentHash) return true;
  if (account.passwordHash === fallbackHash(password)) return true;
  return false;
}

export function getCurrentUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (
      typeof parsed.id === 'string' &&
      typeof parsed.email === 'string' &&
      typeof parsed.nickname === 'string' &&
      parsed.provider === 'email'
    ) {
      return {
        id: parsed.id,
        email: normalizeEmail(parsed.email),
        nickname: parsed.nickname,
        provider: 'email',
        createdAt: typeof parsed.createdAt === 'number' ? parsed.createdAt : Date.now(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function logoutUser(): void {
  writeSession(null);
}

async function findCloudAccountByEmail(email: string): Promise<StoredAccount | null> {
  const q = query(collection(db, ACCOUNTS_COL), where('email', '==', email));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const data = snap.docs[0].data() as StoredAccount;
  return {
    ...data,
    id: data.id || snap.docs[0].id,
    email: normalizeEmail(data.email),
    provider: 'email',
  };
}

export async function registerWithEmail(
  emailRaw: string,
  nicknameRaw: string,
  password: string
): Promise<AuthResult> {
  const email = normalizeEmail(emailRaw);
  const nickname = nicknameRaw.trim();

  if (!EMAIL_REGEX.test(email)) {
    return { ok: false, code: 'invalid', error: '올바른 이메일 형식을 입력해 주세요.' };
  }
  if (nickname.length < 2 || nickname.length > 12) {
    return { ok: false, code: 'invalid', error: '닉네임은 2자 이상 12자 이하로 입력해 주세요.' };
  }
  if (password.length < 6) {
    return { ok: false, code: 'invalid', error: '비밀번호는 6자 이상으로 입력해 주세요.' };
  }

  let cloudAvailable = true;
  try {
    const existingCloud = await findCloudAccountByEmail(email);
    if (existingCloud) {
      return {
        ok: false,
        code: 'exists',
        error: '이미 가입된 이메일 주소입니다. 로그인 탭을 이용해 주세요.',
      };
    }
  } catch {
    cloudAvailable = false;
  }

  if (!cloudAvailable) {
    const localExists = readAccounts().some((a) => normalizeEmail(a.email) === email);
    if (localExists) {
      return {
        ok: false,
        code: 'exists',
        error: '이미 가입된 이메일 주소입니다. 로그인 탭을 이용해 주세요.',
      };
    }
  }

  const passwordHash = await hashPassword(password);
  const newAccount: StoredAccount = {
    id: generateId(),
    email,
    nickname,
    provider: 'email',
    createdAt: Date.now(),
    passwordHash,
    passwordAlgo: passwordHash.startsWith('fb_') ? 'fallback' : 'sha256',
    runCount: 0,
    totalCompleted: 0,
    bestCpm: 0,
    lastPlayedAt: 0,
  };

  let cloudSaved = false;
  try {
    await setDoc(doc(db, ACCOUNTS_COL, newAccount.id), toFirestoreAccountPayload(newAccount));
    cloudSaved = true;
  } catch {
    cloudSaved = false;
  }

  upsertLocalAccount(newAccount);
  if (!cloudSaved && readAccounts().every((a) => a.id !== newAccount.id)) {
    return {
      ok: false,
      code: 'storage_error',
      error: '계정 저장에 실패했습니다. 네트워크 연결을 확인한 뒤 다시 시도해 주세요.',
    };
  }

  const user = sanitizeUser(newAccount);
  writeSession(user);
  return { ok: true, user };
}

export async function loginWithEmail(emailRaw: string, password: string): Promise<AuthResult> {
  const email = normalizeEmail(emailRaw);
  if (!EMAIL_REGEX.test(email)) {
    return { ok: false, code: 'invalid', error: '올바른 이메일 형식을 입력해 주세요.' };
  }
  if (!password) {
    return { ok: false, code: 'invalid', error: '비밀번호를 입력해 주세요.' };
  }

  let account: StoredAccount | null = null;
  let fromLegacyLocal = false;

  try {
    account = await findCloudAccountByEmail(email);
  } catch {
    account = null;
  }

  if (!account) {
    const localAcc = readAccounts().find((a) => normalizeEmail(a.email) === email) ?? null;
    if (localAcc) {
      account = localAcc;
      fromLegacyLocal = true;
    }
  }

  if (!account) {
    return {
      ok: false,
      code: 'not_found',
      error: '가입되지 않은 이메일입니다. 회원가입을 먼저 진행해 주세요.',
    };
  }

  const ok = await matchesPassword(account, password);
  if (!ok) {
    return { ok: false, code: 'wrong_password', error: '비밀번호가 일치하지 않습니다.' };
  }

  // Migrate legacy local-only account up to cloud automatically
  if (fromLegacyLocal) {
    try {
      await setDoc(doc(db, ACCOUNTS_COL, account.id), toFirestoreAccountPayload(account));
    } catch {
      // Ignore transient cloud sync error
    }
  }

  upsertLocalAccount(account);
  const user = sanitizeUser(account);
  writeSession(user);
  return { ok: true, user };
}

export async function updateNickname(userId: string, nicknameRaw: string): Promise<AuthUser | null> {
  const nickname = nicknameRaw.trim();
  if (nickname.length < 2 || nickname.length > 12) return null;

  try {
    await updateDoc(doc(db, ACCOUNTS_COL, userId), { nickname });
  } catch {
    // Continue updating local session even if offline
  }

  const accounts = readAccounts();
  const idx = accounts.findIndex((a) => a.id === userId);
  if (idx !== -1) {
    const updated: StoredAccount = { ...accounts[idx], nickname };
    const nextAccounts = [...accounts];
    nextAccounts[idx] = updated;
    writeAccounts(nextAccounts);
    const user = sanitizeUser(updated);
    writeSession(user);
    return user;
  }

  const current = getCurrentUser();
  if (current && current.id === userId) {
    const updatedUser: AuthUser = { ...current, nickname };
    writeSession(updatedUser);
    return updatedUser;
  }
  return null;
}

export async function syncAccountStatsToCloud(
  userId: string,
  stats: { runCount: number; totalCompleted: number; bestCpm: number; lastPlayedAt: number }
): Promise<void> {
  if (!userId || userId === 'guest') return;
  try {
    await updateDoc(doc(db, ACCOUNTS_COL, userId), {
      runCount: Math.max(0, Math.trunc(stats.runCount)),
      totalCompleted: Math.max(0, Math.trunc(stats.totalCompleted)),
      bestCpm: Math.min(5000, Math.max(0, Math.trunc(stats.bestCpm))),
      lastPlayedAt: Math.max(0, Math.trunc(stats.lastPlayedAt)),
    });
  } catch {
    // Ignore if account doc isn't migrated yet
  }
}

/* ==================== Cloud Admin Helpers ==================== */

export function getAllAccountsForAdmin(): AuthUser[] {
  return readAccounts().map(sanitizeUser);
}

export async function fetchAllAccountsForAdmin(): Promise<{
  accounts: AdminAccountView[];
  source: 'cloud' | 'local';
}> {
  try {
    const snap = await getDocs(collection(db, ACCOUNTS_COL));
    const list: StoredAccount[] = snap.docs.map((d) => {
      const data = d.data() as StoredAccount;
      return {
        ...data,
        id: data.id || d.id,
        email: normalizeEmail(data.email || ''),
        nickname: (data.nickname || '').trim(),
        provider: 'email',
        createdAt: typeof data.createdAt === 'number' ? data.createdAt : Date.now(),
      };
    });
    list.sort((a, b) => b.createdAt - a.createdAt);
    return { accounts: list.map(toAdminView), source: 'cloud' };
  } catch {
    return { accounts: readAccounts().map(toAdminView), source: 'local' };
  }
}

export function subscribeAllAccountsForAdmin(
  onUpdate: (accounts: AdminAccountView[], source: 'cloud' | 'local') => void
): Unsubscribe {
  return onSnapshot(
    collection(db, ACCOUNTS_COL),
    (snap) => {
      const list: StoredAccount[] = snap.docs.map((d) => {
        const data = d.data() as StoredAccount;
        return {
          ...data,
          id: data.id || d.id,
          email: normalizeEmail(data.email || ''),
          nickname: (data.nickname || '').trim(),
          provider: 'email',
          createdAt: typeof data.createdAt === 'number' ? data.createdAt : Date.now(),
        };
      });
      list.sort((a, b) => b.createdAt - a.createdAt);
      onUpdate(list.map(toAdminView), 'cloud');
    },
    () => {
      onUpdate(readAccounts().map(toAdminView), 'local');
    }
  );
}

export async function deleteAccountById(userId: string): Promise<boolean> {
  let cloudDeleted = false;
  try {
    await deleteDoc(doc(db, ACCOUNTS_COL, userId));
    cloudDeleted = true;
  } catch {
    cloudDeleted = false;
  }

  const accounts = readAccounts();
  const next = accounts.filter((a) => a.id !== userId);
  const localDeleted = next.length !== accounts.length;
  if (localDeleted) {
    writeAccounts(next);
  }
  const current = getCurrentUser();
  if (current && current.id === userId) {
    writeSession(null);
  }
  return cloudDeleted || localDeleted;
}

export async function resetAccountPasswordById(
  userId: string,
  newPassword: string
): Promise<boolean> {
  if (newPassword.length < 6) return false;
  const passwordHash = await hashPassword(newPassword);
  const passwordAlgo = passwordHash.startsWith('fb_') ? 'fallback' : 'sha256';

  let cloudUpdated = false;
  try {
    await updateDoc(doc(db, ACCOUNTS_COL, userId), { passwordHash, passwordAlgo });
    cloudUpdated = true;
  } catch {
    cloudUpdated = false;
  }

  const accounts = readAccounts();
  const idx = accounts.findIndex((a) => a.id === userId);
  let localUpdated = false;
  if (idx !== -1) {
    const next = [...accounts];
    next[idx] = { ...next[idx], passwordHash, passwordAlgo };
    localUpdated = writeAccounts(next);
  }
  return cloudUpdated || localUpdated;
}

export async function importAccountsMerge(incoming: StoredAccount[]): Promise<number> {
  let existingEmails = new Set<string>();
  try {
    const snap = await getDocs(collection(db, ACCOUNTS_COL));
    existingEmails = new Set(
      snap.docs.map((d) => normalizeEmail(String(d.data()?.email ?? '')))
    );
  } catch {
    existingEmails = new Set(readAccounts().map((a) => normalizeEmail(a.email)));
  }

  let added = 0;
  for (const acc of incoming) {
    if (!acc || typeof acc.email !== 'string' || typeof acc.nickname !== 'string') continue;
    const email = normalizeEmail(acc.email);
    if (!EMAIL_REGEX.test(email) || existingEmails.has(email)) continue;

    const clean: StoredAccount = {
      id: typeof acc.id === 'string' && acc.id ? acc.id : generateId(),
      email,
      nickname: acc.nickname.trim().slice(0, 12),
      provider: 'email',
      createdAt: typeof acc.createdAt === 'number' ? acc.createdAt : Date.now(),
      passwordHash:
        typeof acc.passwordHash === 'string' && acc.passwordHash
          ? acc.passwordHash
          : await hashPassword('123456'),
      passwordAlgo: acc.passwordAlgo === 'fallback' ? 'fallback' : 'sha256',
      runCount: typeof acc.runCount === 'number' ? acc.runCount : 0,
      totalCompleted: typeof acc.totalCompleted === 'number' ? acc.totalCompleted : 0,
      bestCpm: typeof acc.bestCpm === 'number' ? acc.bestCpm : 0,
      lastPlayedAt: typeof acc.lastPlayedAt === 'number' ? acc.lastPlayedAt : 0,
    };

    try {
      await setDoc(doc(db, ACCOUNTS_COL, clean.id), toFirestoreAccountPayload(clean));
    } catch {
      // Fallback to local
    }
    upsertLocalAccount(clean);
    existingEmails.add(email);
    added++;
  }
  return added;
}

export async function exportAccountsRawCloud(): Promise<StoredAccount[]> {
  try {
    const snap = await getDocs(collection(db, ACCOUNTS_COL));
    return snap.docs.map((d) => d.data() as StoredAccount);
  } catch {
    return readAccounts();
  }
}

export function exportAccountsRaw(): StoredAccount[] {
  return readAccounts();
}

export async function checkCustomAdminPasswordSet(): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, ADMIN_CONFIG_COL, ADMIN_CONFIG_DOC));
    if (snap.exists() && typeof snap.data()?.passwordHash === 'string') {
      return true;
    }
  } catch {
    // Fallback to local check
  }
  try {
    return Boolean(localStorage.getItem(ADMIN_PW_KEY));
  } catch {
    return false;
  }
}

export function isCustomAdminPasswordSet(): boolean {
  try {
    return Boolean(localStorage.getItem(ADMIN_PW_KEY));
  } catch {
    return false;
  }
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  if (!password) return false;
  let storedHash: string | null = null;

  try {
    const snap = await getDoc(doc(db, ADMIN_CONFIG_COL, ADMIN_CONFIG_DOC));
    if (snap.exists() && typeof snap.data()?.passwordHash === 'string') {
      storedHash = snap.data().passwordHash as string;
    }
  } catch {
    storedHash = null;
  }

  if (!storedHash) {
    try {
      storedHash = localStorage.getItem(ADMIN_PW_KEY);
    } catch {
      storedHash = null;
    }
  }

  if (!storedHash) {
    return password === DEFAULT_ADMIN_PASSWORD;
  }

  const candidate = await hashPassword(`admin:${password}`);
  if (candidate === storedHash) return true;
  return fallbackHash(`admin:${password}`) === storedHash;
}

export async function setAdminPassword(newPassword: string): Promise<boolean> {
  if (newPassword.trim().length < 4) return false;
  const hashed = await hashPassword(`admin:${newPassword}`);

  let cloudSaved = false;
  try {
    await setDoc(doc(db, ADMIN_CONFIG_COL, ADMIN_CONFIG_DOC), {
      passwordHash: hashed,
      updatedAt: Date.now(),
    });
    cloudSaved = true;
  } catch {
    cloudSaved = false;
  }

  let localSaved = false;
  try {
    localStorage.setItem(ADMIN_PW_KEY, hashed);
    localSaved = true;
  } catch {
    localSaved = false;
  }

  return cloudSaved || localSaved;
}
