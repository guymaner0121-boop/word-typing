import type { AuthUser } from '../types/metro';

export interface StoredAccount extends AuthUser {
  passwordHash: string;
  passwordAlgo?: 'sha256' | 'fallback';
}

export const USERS_KEY = 'metrotyping_users_v1';
const USERS_BACKUP_KEY = 'wordtyping_users_backup_v1';
const SESSION_KEY = 'metrotyping_session_v1';
const ADMIN_PW_KEY = 'wordtyping_admin_pw_v1';
export const DEFAULT_ADMIN_PASSWORD = 'admin1234';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string; code?: 'invalid' | 'exists' | 'not_found' | 'wrong_password' | 'storage_error' };

function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

function sanitizeUser(account: StoredAccount): AuthUser {
  const { passwordHash: _ignored, passwordAlgo: _algo, ...user } = account;
  return user;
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
      // Recover accounts automatically if primary key was cleared or corrupted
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
    // Verify write actually persisted
    return localStorage.getItem(USERS_KEY) !== null;
  } catch {
    return false;
  }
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
  // Cross-compatibility in case account was created under fallback hash on HTTP/webview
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

  const accounts = readAccounts();
  const exists = accounts.some((a) => normalizeEmail(a.email) === email);
  if (exists) {
    return { ok: false, code: 'exists', error: '이미 가입된 이메일 주소입니다. 로그인 탭을 이용해 주세요.' };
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
  };

  const saved = writeAccounts([newAccount, ...accounts]);
  if (!saved) {
    return {
      ok: false,
      code: 'storage_error',
      error: '브라우저 저장소에 계정을 저장할 수 없습니다. 시크릿 모드나 저장공간 설정을 확인해 주세요.',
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

  const accounts = readAccounts();
  const account = accounts.find((a) => normalizeEmail(a.email) === email);
  if (!account) {
    return {
      ok: false,
      code: 'not_found',
      error:
        '이 브라우저·주소(도메인)에 가입된 이메일이 없습니다. 다른 사이트 주소(예: Netlify)나 다른 기기에서 가입한 계정은 자동으로 연동되지 않습니다.',
    };
  }

  const ok = await matchesPassword(account, password);
  if (!ok) {
    return { ok: false, code: 'wrong_password', error: '비밀번호가 일치하지 않습니다.' };
  }

  const user = sanitizeUser(account);
  writeSession(user);
  return { ok: true, user };
}

export function updateNickname(userId: string, nicknameRaw: string): AuthUser | null {
  const nickname = nicknameRaw.trim();
  if (nickname.length < 2 || nickname.length > 12) return null;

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

/* ==================== Admin Helpers ==================== */

export function getAllAccountsForAdmin(): AuthUser[] {
  return readAccounts().map(sanitizeUser);
}

export function deleteAccountById(userId: string): boolean {
  const accounts = readAccounts();
  const next = accounts.filter((a) => a.id !== userId);
  if (next.length === accounts.length) return false;
  const saved = writeAccounts(next);
  const current = getCurrentUser();
  if (current && current.id === userId) {
    writeSession(null);
  }
  return saved;
}

export async function resetAccountPasswordById(userId: string, newPassword: string): Promise<boolean> {
  if (newPassword.length < 6) return false;
  const accounts = readAccounts();
  const idx = accounts.findIndex((a) => a.id === userId);
  if (idx === -1) return false;
  const passwordHash = await hashPassword(newPassword);
  const next = [...accounts];
  next[idx] = {
    ...next[idx],
    passwordHash,
    passwordAlgo: passwordHash.startsWith('fb_') ? 'fallback' : 'sha256',
  };
  return writeAccounts(next);
}

export function importAccountsMerge(incoming: StoredAccount[]): number {
  const existing = readAccounts();
  const byEmail = new Map<string, StoredAccount>();
  for (const acc of existing) {
    byEmail.set(normalizeEmail(acc.email), acc);
  }
  let added = 0;
  for (const acc of incoming) {
    if (!acc || typeof acc.email !== 'string' || typeof acc.nickname !== 'string') continue;
    const email = normalizeEmail(acc.email);
    if (!byEmail.has(email)) {
      byEmail.set(email, {
        id: typeof acc.id === 'string' && acc.id ? acc.id : generateId(),
        email,
        nickname: acc.nickname.trim(),
        provider: 'email',
        createdAt: typeof acc.createdAt === 'number' ? acc.createdAt : Date.now(),
        passwordHash: typeof acc.passwordHash === 'string' ? acc.passwordHash : '',
        passwordAlgo: acc.passwordAlgo,
      });
      added++;
    }
  }
  writeAccounts(Array.from(byEmail.values()));
  return added;
}

export function exportAccountsRaw(): StoredAccount[] {
  return readAccounts();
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
  try {
    const storedHash = localStorage.getItem(ADMIN_PW_KEY);
    if (!storedHash) {
      return password === DEFAULT_ADMIN_PASSWORD;
    }
    const candidate = await hashPassword(`admin:${password}`);
    if (candidate === storedHash) return true;
    return fallbackHash(`admin:${password}`) === storedHash;
  } catch {
    return password === DEFAULT_ADMIN_PASSWORD;
  }
}

export async function setAdminPassword(newPassword: string): Promise<boolean> {
  if (newPassword.trim().length < 4) return false;
  try {
    const hashed = await hashPassword(`admin:${newPassword}`);
    localStorage.setItem(ADMIN_PW_KEY, hashed);
    return true;
  } catch {
    return false;
  }
}
