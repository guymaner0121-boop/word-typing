import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Check,
  Edit3,
  LogOut,
  Mail,
  UserPlus,
  X,
} from 'lucide-react';
import type { AuthUser, RunResult } from '../types/metro';
import {
  loginWithEmail,
  registerWithEmail,
  updateNickname,
} from '../utils/auth';

interface AuthModalProps {
  open: boolean;
  user: AuthUser | null;
  records: RunResult[];
  userLevel: number;
  onAuthSuccess: (user: AuthUser, message: string) => void;
  onLogout: () => void;
  onOpenRecords: () => void;
  onClose: () => void;
}

type AuthTab = 'login' | 'signup';

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  user,
  records,
  userLevel,
  onAuthSuccess,
  onLogout,
  onOpenRecords,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [tab, setTab] = useState<AuthTab>('login');
  const [error, setError] = useState<string | null>(null);
  const [notFoundEmail, setNotFoundEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Email login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Email sign-up state
  const [signupEmail, setSignupEmail] = useState('');
  const [signupNickname, setSignupNickname] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');

  // Account nickname edit state
  const [editingNickname, setEditingNickname] = useState(false);
  const [nicknameDraft, setNicknameDraft] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setTab('login');
      setError(null);
      setNotFoundEmail(null);
      setEditingNickname(false);
      setNicknameDraft(user?.nickname ?? '');
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, user?.nickname]);

  const handleBackdropPointerDown = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const r = dialog.getBoundingClientRect();
    const outside =
      e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (outside) onClose();
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotFoundEmail(null);
    setBusy(true);
    const res = await loginWithEmail(loginEmail, loginPassword);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      if (res.code === 'not_found') {
        setNotFoundEmail(loginEmail.trim().toLowerCase());
      }
      return;
    }
    setLoginPassword('');
    onAuthSuccess(res.user, `${res.user.nickname}님, 환영합니다!`);
    onClose();
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (signupPassword !== signupConfirm) {
      setError('비밀번호 확인이 일치하지 않습니다.');
      return;
    }
    setBusy(true);
    const res = await registerWithEmail(signupEmail, signupNickname, signupPassword);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setSignupPassword('');
    setSignupConfirm('');
    onAuthSuccess(res.user, `회원가입 완료! ${res.user.nickname}님, 환영합니다.`);
    onClose();
  };

  const handleSaveNickname = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const trimmed = nicknameDraft.trim();
    if (trimmed.length < 2 || trimmed.length > 12) {
      setError('닉네임은 2자 이상 12자 이하로 입력해 주세요.');
      return;
    }
    setBusy(true);
    const updated = await updateNickname(user.id, trimmed);
    setBusy(false);
    if (updated) {
      setError(null);
      setEditingNickname(false);
      onAuthSuccess(updated, `닉네임을 '${updated.nickname}'(으)로 변경했습니다.`);
    }
  };

  const totalStations = records.reduce((sum, r) => sum + r.completedStations, 0);
  const bestCpm = records.reduce((max, r) => Math.max(max, r.cpm), 0);

  return (
    <dialog
      ref={dialogRef}
      className="metro-dialog auth-dialog"
      aria-labelledby="auth-dialog-title"
      onClose={onClose}
      onPointerDown={handleBackdropPointerDown}
    >
      <div className="dialog-header">
        <div className="dialog-title-row">
          <h1 id="auth-dialog-title" className="dialog-title">
            {user ? '내 계정' : tab === 'signup' ? '회원가입' : '로그인'}
          </h1>
        </div>
        <button type="button" className="dialog-close-btn" aria-label="창 닫기" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      {!user && tab === 'signup' && (
        <div className="dialog-tabs auth-tabs" role="tablist" aria-label="계정 메뉴">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'signup'}
            className={`dialog-tab ${tab === 'signup' ? 'active' : ''}`}
            onClick={() => {
              setError(null);
              setTab('signup');
            }}
          >
            <UserPlus size={16} aria-hidden="true" />
            <span>회원가입</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={false}
            className="dialog-tab"
            onClick={() => {
              setError(null);
              setTab('login');
            }}
          >
            <Mail size={16} aria-hidden="true" />
            <span>로그인</span>
          </button>
        </div>
      )}

      <div className="dialog-body auth-body">
        {user ? (
          <div className="account-panel">
            <div className="account-header">
              <div className="account-avatar provider-bg-email" aria-hidden="true">
                {user.nickname.slice(0, 1).toUpperCase()}
              </div>
              <div className="account-identity">
                <div className="account-name-row">
                  <strong className="account-nickname">{user.nickname}</strong>
                  <span className="level-chip">Lv.{userLevel}</span>
                </div>
                <span className="account-email">{user.email}</span>
              </div>
            </div>

            {editingNickname ? (
              <form className="nickname-edit-form" onSubmit={handleSaveNickname}>
                <label htmlFor="edit-nickname-input" className="visually-hidden">
                  새 닉네임
                </label>
                <input
                  id="edit-nickname-input"
                  type="text"
                  className="auth-input"
                  value={nicknameDraft}
                  maxLength={12}
                  minLength={2}
                  placeholder="2~12자 닉네임"
                  onChange={(e) => setNicknameDraft(e.target.value)}
                  autoFocus
                />
                <button type="submit" className="btn-primary-solid nickname-save-btn">
                  <Check size={16} aria-hidden="true" />
                  <span>저장</span>
                </button>
                <button
                  type="button"
                  className="btn-ghost-sm"
                  onClick={() => {
                    setEditingNickname(false);
                    setError(null);
                    setNicknameDraft(user.nickname);
                  }}
                >
                  취소
                </button>
              </form>
            ) : (
              <button
                type="button"
                className="edit-nickname-trigger"
                onClick={() => {
                  setNicknameDraft(user.nickname);
                  setEditingNickname(true);
                }}
              >
                <Edit3 size={14} aria-hidden="true" />
                <span>닉네임 변경</span>
              </button>
            )}

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <div className="account-kpi-grid">
              <div className="record-kpi">
                <span className="record-kpi-label">총 운행</span>
                <strong className="record-kpi-val">{records.length}회</strong>
              </div>
              <div className="record-kpi">
                <span className="record-kpi-label">누적 정차역</span>
                <strong className="record-kpi-val">{totalStations}개 역</strong>
              </div>
              <div className="record-kpi">
                <span className="record-kpi-label">최고 평균 타수</span>
                <strong className="record-kpi-val">{bestCpm} 타/분</strong>
              </div>
            </div>

            <div className="account-actions">
              <button
                type="button"
                className="btn-secondary-full"
                onClick={() => {
                  onClose();
                  onOpenRecords();
                }}
              >
                <BarChart3 size={17} aria-hidden="true" />
                <span>내 운행 기록 보기</span>
              </button>
              <button
                type="button"
                className="btn-logout-full"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
              >
                <LogOut size={17} aria-hidden="true" />
                <span>로그아웃</span>
              </button>
            </div>
          </div>
        ) : tab === 'signup' ? (
          <form className="auth-form" onSubmit={handleEmailSignup}>
            <div className="auth-field">
              <label htmlFor="signup-email">이메일</label>
              <input
                id="signup-email"
                type="email"
                className="auth-input"
                placeholder="example@email.com"
                autoComplete="email"
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="signup-nickname">닉네임 (2~12자)</label>
              <input
                id="signup-nickname"
                type="text"
                className="auth-input"
                placeholder="노선도에서 사용할 닉네임"
                minLength={2}
                maxLength={12}
                autoComplete="nickname"
                value={signupNickname}
                onChange={(e) => setSignupNickname(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="signup-password">비밀번호 (6자 이상)</label>
              <input
                id="signup-password"
                type="password"
                className="auth-input"
                placeholder="6자 이상 입력"
                minLength={6}
                autoComplete="new-password"
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="signup-confirm">비밀번호 확인</label>
              <input
                id="signup-confirm"
                type="password"
                className="auth-input"
                placeholder="비밀번호 다시 입력"
                minLength={6}
                autoComplete="new-password"
                value={signupConfirm}
                onChange={(e) => setSignupConfirm(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="btn-primary-full" disabled={busy}>
              <UserPlus size={17} aria-hidden="true" />
              <span>{busy ? '가입 처리 중...' : '회원가입 완료'}</span>
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleEmailLogin}>
            <div className="auth-field">
              <label htmlFor="login-email">이메일</label>
              <input
                id="login-email"
                type="email"
                className="auth-input"
                placeholder="example@email.com"
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">비밀번호</label>
              <input
                id="login-password"
                type="password"
                className="auth-input"
                placeholder="비밀번호 입력"
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="auth-error" role="alert">
                <p style={{ margin: 0 }}>{error}</p>
                {notFoundEmail && (
                  <button
                    type="button"
                    className="btn-ghost-sm"
                    style={{ marginTop: 8, textDecoration: 'underline', color: '#93c5fd', padding: 0 }}
                    onClick={() => {
                      setSignupEmail(notFoundEmail);
                      setError(null);
                      setNotFoundEmail(null);
                      setTab('signup');
                    }}
                  >
                    {notFoundEmail} 로 지금 회원가입하기 →
                  </button>
                )}
              </div>
            )}

            <button type="submit" className="btn-primary-full" disabled={busy}>
              <Mail size={17} aria-hidden="true" />
              <span>{busy ? '로그인 중...' : '로그인'}</span>
            </button>

            <div className="auth-switch-row">
              <span>아직 회원가입 안 하셨나요?</span>
              <button
                type="button"
                className="auth-switch-link"
                onClick={() => {
                  setError(null);
                  setNotFoundEmail(null);
                  setTab('signup');
                }}
              >
                회원가입하기
              </button>
            </div>
          </form>
        )}

        {(user || tab === 'signup') && (
          <p className="auth-note">
            계정과 운행 기록은 클라우드에 저장되어 다른 기기에서도 그대로 이용할 수 있습니다.
          </p>
        )}
      </div>
    </dialog>
  );
};
