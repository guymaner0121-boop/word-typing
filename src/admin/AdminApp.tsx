import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Info,
  KeyRound,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import type { AuthUser, RunResult } from '../types/metro';
import {
  DEFAULT_ADMIN_PASSWORD,
  deleteAccountById,
  exportAccountsRaw,
  getAllAccountsForAdmin,
  importAccountsMerge,
  isCustomAdminPasswordSet,
  resetAccountPasswordById,
  setAdminPassword,
  verifyAdminPassword,
} from '../utils/auth';
import { loadRecords } from '../utils/storage';

const ADMIN_SESSION_KEY = 'wordtyping_admin_authed_v1';

type SortKey = 'newest' | 'runs' | 'bestCpm' | 'nickname';

interface EnrichedAccount extends AuthUser {
  runCount: number;
  totalCompleted: number;
  bestCpm: number;
  lastPlayedAt: number | null;
}

function formatDateTime(ts: number): string {
  const d = new Date(ts);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}.${mm}.${dd} ${hh}:${mi}`;
}

function csvEscape(value: string | number): string {
  const s = String(value);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export const AdminApp: React.FC = () => {
  const [authed, setAuthed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [hasCustomPw, setHasCustomPw] = useState<boolean>(() => isCustomAdminPasswordSet());
  const [loginPw, setLoginPw] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const [accounts, setAccounts] = useState<AuthUser[]>([]);
  const [guestRecords, setGuestRecords] = useState<RunResult[]>([]);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Admin password change
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  // Member password reset modal
  const [resetTarget, setResetTarget] = useState<AuthUser | null>(null);
  const [resetPwDraft, setResetPwDraft] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const refreshData = () => {
    setAccounts(getAllAccountsForAdmin());
    setGuestRecords(loadRecords('guest'));
    setHasCustomPw(isCustomAdminPasswordSet());
  };

  useEffect(() => {
    if (authed) {
      refreshData();
    }
  }, [authed]);

  const showNotice = (kind: 'ok' | 'err', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const ok = await verifyAdminPassword(loginPw);
    if (!ok) {
      setLoginError('관리자 비밀번호가 일치하지 않습니다.');
      return;
    }
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    setLoginPw('');
    setAuthed(true);
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
    setAuthed(false);
  };

  const enriched = useMemo<EnrichedAccount[]>(() => {
    return accounts.map((acc) => {
      const records = loadRecords(acc.id);
      const totalCompleted = records.reduce((s, r) => s + (r.completedStations || 0), 0);
      const bestCpm = records.reduce((m, r) => Math.max(m, r.cpm || 0), 0);
      const lastPlayedAt = records.length > 0 ? Math.max(...records.map((r) => r.timestamp || 0)) : null;
      return {
        ...acc,
        runCount: records.length,
        totalCompleted,
        bestCpm,
        lastPlayedAt,
      };
    });
  }, [accounts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? enriched.filter(
          (a) => a.email.toLowerCase().includes(q) || a.nickname.toLowerCase().includes(q)
        )
      : [...enriched];

    list.sort((a, b) => {
      if (sortBy === 'runs') return b.runCount - a.runCount;
      if (sortBy === 'bestCpm') return b.bestCpm - a.bestCpm;
      if (sortBy === 'nickname') return a.nickname.localeCompare(b.nickname, 'ko');
      return b.createdAt - a.createdAt;
    });
    return list;
  }, [enriched, query, sortBy]);

  const totalRuns = enriched.reduce((s, a) => s + a.runCount, 0) + guestRecords.length;
  const globalBestCpm = Math.max(
    ...enriched.map((a) => a.bestCpm),
    ...guestRecords.map((r) => r.cpm || 0),
    0
  );

  const handleDeleteUser = (user: AuthUser) => {
    const confirmed = window.confirm(
      `'${user.nickname}' (${user.email}) 회원을 삭제할까요?\n삭제 후에는 해당 브라우저에서 로그인할 수 없습니다.`
    );
    if (!confirmed) return;
    const ok = deleteAccountById(user.id);
    if (ok) {
      refreshData();
      showNotice('ok', `'${user.nickname}' 계정을 삭제했습니다.`);
    } else {
      showNotice('err', '계정 삭제에 실패했습니다.');
    }
  };

  const handleResetUserPw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (resetPwDraft.length < 6) {
      showNotice('err', '새 비밀번호는 6자 이상이어야 합니다.');
      return;
    }
    const ok = await resetAccountPasswordById(resetTarget.id, resetPwDraft);
    if (ok) {
      showNotice('ok', `'${resetTarget.nickname}'의 비밀번호를 재설정했습니다.`);
      setResetTarget(null);
      setResetPwDraft('');
    } else {
      showNotice('err', '비밀번호 재설정에 실패했습니다.');
    }
  };

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const okCurrent = await verifyAdminPassword(currentPw);
    if (!okCurrent) {
      showNotice('err', '현재 관리자 비밀번호가 올바르지 않습니다.');
      return;
    }
    if (newPw.trim().length < 4) {
      showNotice('err', '새 관리자 비밀번호는 4자 이상으로 설정해 주세요.');
      return;
    }
    if (newPw !== confirmPw) {
      showNotice('err', '새 비밀번호 확인이 일치하지 않습니다.');
      return;
    }
    const saved = await setAdminPassword(newPw);
    if (saved) {
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      setHasCustomPw(true);
      showNotice('ok', '관리자 비밀번호가 변경되었습니다.');
    } else {
      showNotice('err', '비밀번호 저장에 실패했습니다.');
    }
  };

  const handleExportCsv = () => {
    const header = ['닉네임', '이메일', '가입일시', '플레이횟수', '누적완료수', '최고타수(타/분)'];
    const rows = enriched.map((a) =>
      [
        a.nickname,
        a.email,
        formatDateTime(a.createdAt),
        a.runCount,
        a.totalCompleted,
        a.bestCpm,
      ]
        .map(csvEscape)
        .join(',')
    );
    const bom = '\uFEFF';
    const blob = new Blob([bom + [header.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `word-typing-members-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('ok', '회원 목록 CSV 파일을 다운로드했습니다.');
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      origin: window.location.origin,
      accounts: exportAccountsRaw(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `word-typing-accounts-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('ok', '계정 백업 JSON 파일을 다운로드했습니다.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.accounts) ? parsed.accounts : [];
      if (list.length === 0) {
        showNotice('err', '가져올 계정 데이터가 파일에 없습니다.');
        return;
      }
      const added = importAccountsMerge(list);
      refreshData();
      showNotice('ok', `백업 파일에서 신규 계정 ${added}개를 불러왔습니다.`);
    } catch {
      showNotice('err', 'JSON 파일을 읽을 수 없습니다.');
    }
  };

  if (!authed) {
    return (
      <div className="admin-login-shell">
        <div className="admin-login-card">
          <div className="admin-brand">
            <div className="admin-brand-icon" aria-hidden="true">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h1>워드 타이핑 관리자</h1>
              <p>회원 목록 · 기록 관리 · 비밀번호 설정</p>
            </div>
          </div>

          {!hasCustomPw && (
            <div className="admin-default-hint">
              초기 기본 비밀번호: <strong>{DEFAULT_ADMIN_PASSWORD}</strong>
              <br />
              로그인 후 대시보드 하단에서 원하는 비밀번호로 바로 변경할 수 있습니다.
            </div>
          )}

          <form className="admin-form" onSubmit={handleLogin}>
            <label className="admin-label">
              관리자 비밀번호
              <input
                type="password"
                className="admin-input"
                placeholder="비밀번호 입력"
                value={loginPw}
                onChange={(e) => setLoginPw(e.target.value)}
                autoFocus
                required
              />
            </label>

            {loginError && <p className="admin-error">{loginError}</p>}

            <button type="submit" className="admin-btn admin-btn-primary">
              <Lock size={16} />
              <span>관리자 로그인</span>
            </button>
          </form>

          <a href="./" className="admin-back-link">
            <ArrowLeft size={15} />
            <span>워드 타이핑 메인으로 돌아가기</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-brand" style={{ marginBottom: 0 }}>
          <div className="admin-brand-icon" aria-hidden="true">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1>워드 타이핑 관리자 페이지</h1>
            <p>{window.location.host} · 가입 회원 및 기록 관리</p>
          </div>
        </div>
        <div className="admin-topbar-actions">
          <a href="./" className="admin-btn">
            <ArrowLeft size={15} />
            <span>메인 앱으로</span>
          </a>
          <button type="button" className="admin-btn" onClick={refreshData}>
            <RefreshCw size={15} />
            <span>새로고침</span>
          </button>
          <button type="button" className="admin-btn admin-btn-danger" onClick={handleLogout}>
            <LogOut size={15} />
            <span>잠금 / 로그아웃</span>
          </button>
        </div>
      </header>

      <div className="admin-notice-banner">
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>저장 범위 안내:</strong> 현재 GitHub Pages(정적 웹) 환경에서는 모든 회원 계정과 기록이{' '}
          <strong>현재 브라우저 및 주소({window.location.origin})</strong>의 저장소(`localStorage`)에 보관됩니다.
          다른 기기나 다른 친구의 가입 계정까지 한곳에서 실시간으로 모으려면 추후 Firebase/Supabase 같은 무료 클라우드 DB 연결이 필요합니다.
        </div>
      </div>

      {toast && (
        <div style={{ marginBottom: 16 }}>
          <p className={toast.kind === 'ok' ? 'admin-success' : 'admin-error'}>{toast.text}</p>
        </div>
      )}

      <section className="admin-kpi-grid" aria-label="핵심 요약">
        <div className="admin-kpi-card">
          <div className="admin-kpi-label">총 가입 회원</div>
          <div className="admin-kpi-value">{accounts.length}명</div>
          <div className="admin-kpi-sub">현재 브라우저 기준</div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-label">총 플레이 기록</div>
          <div className="admin-kpi-value">{totalRuns}회</div>
          <div className="admin-kpi-sub">게스트 기록 {guestRecords.length}회 포함</div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-label">최고 평균 타수</div>
          <div className="admin-kpi-value">{globalBestCpm}</div>
          <div className="admin-kpi-sub">타/분 기준</div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-label">관리자 비밀번호</div>
          <div className="admin-kpi-value" style={{ fontSize: 19 }}>
            {hasCustomPw ? '사용자 설정됨' : '기본값 사용 중'}
          </div>
          <div className="admin-kpi-sub">
            {hasCustomPw ? '변경 완료' : '하단에서 변경 권장'}
          </div>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-header">
          <h2 className="admin-panel-title">
            <Users size={18} />
            <span>가입 회원 목록 ({filtered.length}명)</span>
          </h2>
          <div className="admin-controls">
            <div className="admin-search">
              <Search size={15} />
              <input
                type="search"
                className="admin-input"
                placeholder="닉네임 또는 이메일 검색"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="admin-input"
              style={{ width: 'auto' }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="정렬 기준"
            >
              <option value="newest">최신 가입순</option>
              <option value="runs">플레이 많은순</option>
              <option value="bestCpm">최고 타수순</option>
              <option value="nickname">닉네임순</option>
            </select>
            <button type="button" className="admin-btn admin-btn-sm" onClick={handleExportCsv}>
              <Download size={14} />
              <span>CSV</span>
            </button>
            <button type="button" className="admin-btn admin-btn-sm" onClick={handleExportJson}>
              <Download size={14} />
              <span>JSON 백업</span>
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} />
              <span>JSON 복원</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={handleImportJson}
            />
          </div>
        </div>

        <div className="admin-table-wrap">
          {filtered.length === 0 ? (
            <div className="admin-empty">
              {query.trim()
                ? '검색 조건에 맞는 회원이 없습니다.'
                : '아직 이 브라우저에 가입된 회원이 없습니다. 메인 앱에서 회원가입 후 새로고침해 보세요.'}
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>닉네임</th>
                  <th>이메일 (아이디)</th>
                  <th>방식</th>
                  <th>가입일시</th>
                  <th>플레이</th>
                  <th>누적 완료</th>
                  <th>최고 타수</th>
                  <th>관리</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((acc) => (
                  <tr key={acc.id}>
                    <td>
                      <div className="admin-user-cell">
                        <span className="admin-avatar" aria-hidden="true">
                          {acc.nickname.slice(0, 1).toUpperCase()}
                        </span>
                        <strong>{acc.nickname}</strong>
                      </div>
                    </td>
                    <td>{acc.email}</td>
                    <td>
                      <span className="admin-pill">이메일</span>
                    </td>
                    <td>{formatDateTime(acc.createdAt)}</td>
                    <td>{acc.runCount}회</td>
                    <td>{acc.totalCompleted}개</td>
                    <td>{acc.bestCpm} 타/분</td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-btn admin-btn-sm"
                          onClick={() => {
                            setResetTarget(acc);
                            setResetPwDraft('');
                          }}
                        >
                          <KeyRound size={13} />
                          <span>비번 재설정</span>
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() => handleDeleteUser(acc)}
                        >
                          <Trash2 size={13} />
                          <span>삭제</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-header">
          <h2 className="admin-panel-title">
            <KeyRound size={18} />
            <span>관리자 비밀번호 변경</span>
          </h2>
        </div>
        <form className="admin-pw-grid" onSubmit={handleChangeAdminPassword}>
          <label className="admin-label">
            현재 비밀번호
            <input
              type="password"
              className="admin-input"
              placeholder={!hasCustomPw ? `기본값: ${DEFAULT_ADMIN_PASSWORD}` : '현재 비밀번호'}
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              required
            />
          </label>
          <label className="admin-label">
            새 비밀번호 (4자 이상)
            <input
              type="password"
              className="admin-input"
              placeholder="새 비밀번호 입력"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              minLength={4}
              required
            />
          </label>
          <label className="admin-label">
            새 비밀번호 확인
            <input
              type="password"
              className="admin-input"
              placeholder="새 비밀번호 다시 입력"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              minLength={4}
              required
            />
          </label>
          <button type="submit" className="admin-btn admin-btn-primary">
            변경 저장
          </button>
        </form>
      </section>

      {resetTarget && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <div className="admin-modal-card">
            <h3>회원 비밀번호 재설정</h3>
            <p>
              <strong>{resetTarget.nickname}</strong> ({resetTarget.email}) 계정의 새 비밀번호를 입력해 주세요.
            </p>
            <form className="admin-form" onSubmit={handleResetUserPw}>
              <input
                type="password"
                className="admin-input"
                placeholder="새 비밀번호 (6자 이상)"
                minLength={6}
                value={resetPwDraft}
                onChange={(e) => setResetPwDraft(e.target.value)}
                autoFocus
                required
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  className="admin-btn"
                  onClick={() => {
                    setResetTarget(null);
                    setResetPwDraft('');
                  }}
                >
                  취소
                </button>
                <button type="submit" className="admin-btn admin-btn-primary">
                  재설정 완료
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
