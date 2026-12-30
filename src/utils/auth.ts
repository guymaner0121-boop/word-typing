import type { AuthUser } from '../types/metro';

interface StoredAccount extends AuthUser {
  passwordHash: string;
}

const USERS_KEY = 'metrotyping_users_v1';
const SESSION_KEY = 'metrotyping_session_v1';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string };

function sanitizeUser(account: StoredAccount): AuthUser {
  const { passwordHash: _ignored, ...user } = account;
  return user;
}

function readAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]): void {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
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

export async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(`metrotyping:${password}`);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback when Web Crypto subtle API is unavailable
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
        email: parsed.email,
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
  const email = emailRaw.trim().toLowerCase();
  const nickname = nicknameRaw.trim();

  if (!EMAIL_REGEX.test(email)) {
    return { ok: false, error: '올바른 이메일 형식을 입력해 주세요.' };
  }
  if (nickname.length < 2 || nickname.length > 12) {
    return { ok: false, error: '닉네임은 2자 이상 12자 이하로 입력해 주세요.' };
  }
  if (password.length < 6) {
    return { ok: false, error: '비밀번호는 6자 이상으로 입력해 주세요.' };
  }

  const accounts = readAccounts();
  const exists = accounts.some((a) => a.email === email);
  if (exists) {
    return { ok: false, error: '이미 가입된 이메일 주소입니다.' };
  }

  const passwordHash = await hashPassword(password);
  const newAccount: StoredAccount = {
    id: generateId(),
    email,
    nickname,
    provider: 'email',
    createdAt: Date.now(),
    passwordHash,
  };

  writeAccounts([newAccount, ...accounts]);
  const user = sanitizeUser(newAccount);
  writeSession(user);
  return { ok: true, user };
}

export async function loginWithEmail(emailRaw: string, password: string): Promise<AuthResult> {
  const email = emailRaw.trim().toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    return { ok: false, error: '올바른 이메일 형식을 입력해 주세요.' };
  }
  if (!password) {
    return { ok: false, error: '비밀번호를 입력해 주세요.' };
  }

  const accounts = readAccounts();
  const account = accounts.find((a) => a.email === email);
  if (!account) {
    return { ok: false, error: '가입되지 않은 이메일입니다. 회원가입을 먼저 진행해 주세요.' };
  }

  const passwordHash = await hashPassword(password);
  if (account.passwordHash !== passwordHash) {
    return { ok: false, error: '비밀번호가 일치하지 않습니다.' };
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
