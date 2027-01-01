import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  CarFront,
  Cookie,
  Eye,
  Grid2x2,
  Lock,
  LockOpen,
  MapPin,
  Mountain,
  Plus,
  RefreshCw,
  Search,
  Store,
  Trophy,
  X,
} from 'lucide-react';
import type { AuthUser } from '../types/metro';
import {
  MULTI_MODE_LABELS,
  MULTI_TOPICS,
  createMultiRoom,
  getTodayDateKey,
  joinMultiRoom,
  subscribeMultiLeaderboard,
  subscribeMultiRooms,
  type MultiIdentity,
  type MultiMode,
  type MultiPlayerStats,
  type MultiRoom,
  type MultiTopicId,
  type MultiVisibility,
} from '../utils/multiplayer';
import { TopAppBar } from './TopAppBar';

interface MultiLobbyScreenProps {
  user: AuthUser | null;
  userLevel: number;
  identity: MultiIdentity;
  onEnterRoom: (roomId: string, spectating: boolean) => void;
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onShowToast: (msg: string) => void;
}

const TOPIC_ICON_MAP: Record<MultiTopicId, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  place: MapPin,
  mountain: Mountain,
  market: Store,
  highway: CarFront,
  company: Building2,
  snack: Cookie,
};

export const MultiLobbyScreen: React.FC<MultiLobbyScreenProps> = ({
  user,
  userLevel,
  identity,
  onEnterRoom,
  onBack,
  onOpenAuth,
  onOpenSettings,
  onShowToast,
}) => {
  const [rooms, setRooms] = useState<MultiRoom[]>([]);
  const [leaderboard, setLeaderboard] = useState<MultiPlayerStats[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<'all' | MultiTopicId>('all');
  const [modeFilter, setModeFilter] = useState<'all' | MultiMode>('all');
  const [visFilter, setVisFilter] = useState<'all' | MultiVisibility>('all');

  // Create room modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTopic, setNewTopic] = useState<MultiTopicId>('place');
  const [newMode, setNewMode] = useState<MultiMode>('normal');
  const [newVisibility, setNewVisibility] = useState<MultiVisibility>('public');
  const [newPassword, setNewPassword] = useState('');
  const [newMaxPlayers, setNewMaxPlayers] = useState(4);
  const [newWordCount, setNewWordCount] = useState(12);
  const [creating, setCreating] = useState(false);

  // Private room password prompt
  const [pwRoom, setPwRoom] = useState<MultiRoom | null>(null);
  const [pwInput, setPwInput] = useState('');
  const [pwError, setPwError] = useState<string | null>(null);
  const [joiningId, setJoiningId] = useState<string | null>(null);

  const createDialogRef = useRef<HTMLDialogElement | null>(null);
  const pwDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const unsubRooms = subscribeMultiRooms(
      (list) => {
        setRooms(list);
        setLoading(false);
      },
      () => setLoading(false)
    );
    const unsubBoard = subscribeMultiLeaderboard((stats) => {
      setLeaderboard(stats);
    });
    return () => {
      unsubRooms();
      unsubBoard();
    };
  }, []);

  useEffect(() => {
    const d = createDialogRef.current;
    if (!d) return;
    if (createOpen && !d.open) d.showModal();
    else if (!createOpen && d.open) d.close();
  }, [createOpen]);

  useEffect(() => {
    const d = pwDialogRef.current;
    if (!d) return;
    if (pwRoom && !d.open) d.showModal();
    else if (!pwRoom && d.open) d.close();
  }, [pwRoom]);

  const myStats = useMemo(() => {
    const found = leaderboard.find((s) => s.userId === identity.id);
    if (!found) return { todayWins: 0, totalWins: 0 };
    const today = getTodayDateKey();
    return {
      todayWins: found.todayDate === today ? found.todayWins : 0,
      totalWins: found.totalWins || 0,
    };
  }, [leaderboard, identity.id]);

  const topicCounts = useMemo(() => {
    const map: Record<string, number> = { all: rooms.length };
    for (const t of MULTI_TOPICS) map[t.id] = 0;
    for (const r of rooms) {
      map[r.topicId] = (map[r.topicId] ?? 0) + 1;
    }
    return map;
  }, [rooms]);

  const visCounts = useMemo(
    () => ({
      all: rooms.length,
      public: rooms.filter((r) => r.visibility === 'public').length,
      private: rooms.filter((r) => r.visibility === 'private').length,
    }),
    [rooms]
  );

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rooms.filter((r) => {
      if (topicFilter !== 'all' && r.topicId !== topicFilter) return false;
      if (modeFilter !== 'all' && r.mode !== modeFilter) return false;
      if (visFilter !== 'all' && r.visibility !== visFilter) return false;
      if (q) {
        const hit =
          r.title.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q) ||
          r.courseLabel.toLowerCase().includes(q) ||
          r.hostNickname.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [rooms, topicFilter, modeFilter, visFilter, searchQuery]);

  const handleOpenCreate = () => {
    setNewTitle(`${identity.nickname}의 방`);
    setNewPassword('');
    setCreateOpen(true);
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newVisibility === 'private' && !newPassword.trim()) {
      onShowToast('비밀방 비밀번호를 입력해 주세요.');
      return;
    }
    setCreating(true);
    try {
      const room = await createMultiRoom({
        host: identity,
        title: newTitle,
        topicId: newTopic,
        mode: newMode,
        visibility: newVisibility,
        password: newPassword,
        maxPlayers: newMaxPlayers,
        wordCount: newWordCount,
      });
      setCreateOpen(false);
      onEnterRoom(room.id, false);
    } catch {
      onShowToast('방 생성에 실패했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setCreating(false);
    }
  };

  const attemptJoinRoom = async (room: MultiRoom, password = '') => {
    setJoiningId(room.id);
    try {
      const res = await joinMultiRoom(room.id, identity, password);
      if (!res.ok) {
        if (pwRoom) setPwError(res.error);
        else onShowToast(res.error);
        return;
      }
      setPwRoom(null);
      setPwInput('');
      setPwError(null);
      onEnterRoom(room.id, res.spectating);
    } catch {
      onShowToast('방 입장에 실패했습니다.');
    } finally {
      setJoiningId(null);
    }
  };

  const handleClickRoomAction = (room: MultiRoom) => {
    const alreadyIn = room.players.some((p) => p.id === identity.id);
    if (room.visibility === 'private' && room.password && !alreadyIn) {
      setPwRoom(room);
      setPwInput('');
      setPwError(null);
      return;
    }
    void attemptJoinRoom(room);
  };

  return (
    <div className="multi-lobby-screen">
      <div className="setup-backdrop" aria-hidden="true" />

      <TopAppBar
        variant="subpage"
        title="멀티플레이"
        user={user}
        userLevel={userLevel}
        onBack={onBack}
        onOpenAuth={onOpenAuth}
        onOpenSettings={onOpenSettings}
        onShowToast={onShowToast}
      />

      <div className="multi-lobby-layout">
        {/* Left Sidebar: Profile + Win Stats + Live Multi Ranking (matching metrotyping.kr) */}
        <aside className="multi-sidebar" aria-label="내 멀티 정보 및 랭킹">
          <div className="multi-profile-box">
            <div className="multi-profile-row">
              <div className="multi-avatar-lg" aria-hidden="true">
                {identity.nickname.slice(0, 1).toUpperCase()}
              </div>
              <div className="multi-profile-meta">
                <strong className="multi-profile-name">{identity.nickname}</strong>
                {identity.isGuest ? (
                  <button type="button" className="multi-login-nudge" onClick={onOpenAuth}>
                    로그인하면 전적이 영구 저장됩니다
                  </button>
                ) : (
                  <span className="multi-profile-sub">Lv.{userLevel} · 로그인됨</span>
                )}
              </div>
            </div>

            <div className="multi-win-stats">
              <div className="multi-win-stat">
                <span>오늘 승리</span>
                <strong>
                  {myStats.todayWins} <small>승</small>
                </strong>
              </div>
              <div className="multi-win-stat">
                <span>전체 승리</span>
                <strong>
                  {myStats.totalWins} <small>승</small>
                </strong>
              </div>
            </div>
          </div>

          <div className="multi-ranking-box">
            <div className="multi-ranking-head">
              <h2>
                <Trophy size={16} className="multi-trophy-icon" aria-hidden="true" />
                <span>멀티 랭킹</span>
              </h2>
              <span className="multi-ranking-live">실시간 TOP 10</span>
            </div>

            {leaderboard.length === 0 ? (
              <p className="multi-ranking-empty">
                아직 멀티플레이 우승 기록이 없습니다. 첫 번째 1위에 도전해 보세요!
              </p>
            ) : (
              <ol className="multi-ranking-list">
                {leaderboard.slice(0, 10).map((entry, idx) => (
                  <li key={entry.userId} className="multi-ranking-row">
                    <span
                      className={`multi-rank-num ${
                        idx === 0 ? 'rank-1' : idx === 1 ? 'rank-2' : idx === 2 ? 'rank-3' : ''
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="multi-rank-avatar" aria-hidden="true">
                      {entry.nickname.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="multi-rank-info">
                      <strong>{entry.nickname}</strong>
                      <span>최고 {entry.bestCpm}타 · {entry.totalGames}전</span>
                    </div>
                    <strong className="multi-rank-wins">{entry.totalWins}승</strong>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </aside>

        {/* Right Main Area: Search + Create CTA + Filter Bar + Live Room List */}
        <main className="multi-main">
          <div className="multi-top-bar">
            <div className="multi-search-wrap">
              <Search size={17} className="multi-search-icon" aria-hidden="true" />
              <input
                type="search"
                className="multi-search-input"
                placeholder="방 제목 또는 초대 코드 검색"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="multi-icon-btn"
              title="새로고침"
              aria-label="방 목록 새로고침"
              onClick={() => onShowToast('실시간으로 방 목록이 자동 동기화되고 있습니다.')}
            >
              <RefreshCw size={17} />
            </button>

            <button type="button" className="multi-create-btn" onClick={handleOpenCreate}>
              <Plus size={18} strokeWidth={2.5} aria-hidden="true" />
              <span>방 만들기</span>
            </button>
          </div>

          <div className="multi-filter-bar" role="region" aria-label="방 필터">
            <div className="multi-tab-pill-group">
              <button
                type="button"
                className={`multi-filter-tab ${topicFilter === 'all' ? 'active' : ''}`}
                onClick={() => setTopicFilter('all')}
              >
                <Grid2x2 size={14} aria-hidden="true" />
                <span>전체</span>
                <em>{topicCounts.all}</em>
              </button>
              {MULTI_TOPICS.map((t) => {
                const Icon = TOPIC_ICON_MAP[t.id];
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`multi-filter-tab ${topicFilter === t.id ? 'active' : ''}`}
                    onClick={() => setTopicFilter(t.id)}
                  >
                    <Icon size={14} />
                    <span>{t.shortLabel}</span>
                    <em>{topicCounts[t.id] ?? 0}</em>
                  </button>
                );
              })}
            </div>

            <select
              className="multi-mode-select"
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as 'all' | MultiMode)}
              aria-label="모드 필터"
            >
              <option value="all">모든 모드</option>
              <option value="normal">일반 모드</option>
              <option value="memory">암기 모드</option>
              <option value="english">영어 모드</option>
            </select>

            <div className="multi-tab-pill-group">
              <button
                type="button"
                className={`multi-filter-tab ${visFilter === 'all' ? 'active' : ''}`}
                onClick={() => setVisFilter('all')}
              >
                <span>전체</span>
                <em>{visCounts.all}</em>
              </button>
              <button
                type="button"
                className={`multi-filter-tab ${visFilter === 'public' ? 'active' : ''}`}
                onClick={() => setVisFilter('public')}
              >
                <LockOpen size={13} aria-hidden="true" />
                <span>공개방</span>
                <em>{visCounts.public}</em>
              </button>
              <button
                type="button"
                className={`multi-filter-tab ${visFilter === 'private' ? 'active' : ''}`}
                onClick={() => setVisFilter('private')}
              >
                <Lock size={13} aria-hidden="true" />
                <span>비밀방</span>
                <em>{visCounts.private}</em>
              </button>
            </div>
          </div>

          <div className="multi-room-list" role="list" aria-label="멀티플레이 방 목록">
            {loading ? (
              <div className="multi-empty-state">
                <p>방 목록을 불러오는 중...</p>
              </div>
            ) : filteredRooms.length === 0 ? (
              <div className="multi-empty-state">
                <strong>조건에 맞는 방이 없습니다.</strong>
                <p>새 방을 만들어 친구를 초대하거나 AI 봇과 바로 대결해 보세요!</p>
                <button type="button" className="multi-create-btn" onClick={handleOpenCreate}>
                  <Plus size={17} strokeWidth={2.5} aria-hidden="true" />
                  <span>방 만들기</span>
                </button>
              </div>
            ) : (
              filteredRooms.map((room) => {
                const TopicIcon = TOPIC_ICON_MAP[room.topicId] ?? MapPin;
                const isPlaying = room.status === 'playing' || room.status === 'countdown';
                const isFull = !isPlaying && room.players.length >= room.maxPlayers;
                const alreadyIn = room.players.some((p) => p.id === identity.id);

                return (
                  <div key={room.id} className="multi-room-card" role="listitem">
                    <div className="multi-room-left">
                      <span
                        className="multi-room-icon"
                        style={{
                          background: `${room.topicColor}26`,
                          color: room.topicColor,
                          borderColor: `${room.topicColor}66`,
                        }}
                        aria-hidden="true"
                      >
                        <TopicIcon size={24} strokeWidth={2.1} />
                      </span>

                      <div className="multi-room-info">
                        <div className="multi-room-badges">
                          <span className="multi-chip">개인전</span>
                          <span className="multi-chip">{MULTI_MODE_LABELS[room.mode]}</span>
                          <span className="multi-chip code-chip">#{room.id}</span>
                          {room.visibility === 'private' && (
                            <span className="multi-private-tag">
                              <Lock size={12} aria-hidden="true" />
                              비공개
                            </span>
                          )}
                        </div>
                        <div className="multi-room-title-row">
                          <TopicIcon size={15} />
                          <strong className="multi-room-title">{room.title}</strong>
                        </div>
                        <span className="multi-room-sub">
                          {room.courseLabel} · 방장 {room.hostNickname}
                        </span>
                      </div>
                    </div>

                    <div className="multi-room-right">
                      <span
                        className={`multi-status-pill ${
                          isPlaying ? 'status-playing' : isFull ? 'status-full' : 'status-waiting'
                        }`}
                      >
                        • {isPlaying ? '게임 중' : isFull ? '정원 마감' : '대기 중'}
                      </span>
                      <span className="multi-player-count">
                        <strong>{room.players.length}</strong> / {room.maxPlayers}명
                      </span>

                      {isPlaying ? (
                        <button
                          type="button"
                          className="multi-action-btn btn-spectate"
                          disabled={joiningId === room.id}
                          onClick={() => handleClickRoomAction(room)}
                        >
                          <Eye size={15} aria-hidden="true" />
                          <span>{alreadyIn ? '복귀' : '관전'}</span>
                        </button>
                      ) : isFull && !alreadyIn ? (
                        <button type="button" className="multi-action-btn btn-full" disabled>
                          <Lock size={14} aria-hidden="true" />
                          <span>마감</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="multi-action-btn btn-join"
                          disabled={joiningId === room.id}
                          onClick={() => handleClickRoomAction(room)}
                        >
                          <span>{joiningId === room.id ? '입장 중' : '참가'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </main>
      </div>

      {/* Create Room Dialog */}
      <dialog
        ref={createDialogRef}
        className="metro-dialog multi-create-dialog"
        aria-labelledby="create-room-title"
        onClose={() => setCreateOpen(false)}
      >
        <div className="dialog-header">
          <h1 id="create-room-title" className="dialog-title">
            새 멀티플레이 방 만들기
          </h1>
          <button
            type="button"
            className="dialog-close-btn"
            aria-label="닫기"
            onClick={() => setCreateOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <form className="dialog-body multi-create-form" onSubmit={handleCreateRoom}>
          <div className="auth-field">
            <label htmlFor="multi-room-title">방 제목</label>
            <input
              id="multi-room-title"
              type="text"
              className="auth-input"
              maxLength={40}
              placeholder="방 제목을 입력하세요"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label>주제 선택</label>
            <div className="multi-topic-grid">
              {MULTI_TOPICS.map((t) => {
                const Icon = TOPIC_ICON_MAP[t.id];
                const active = newTopic === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`multi-topic-opt ${active ? 'active' : ''}`}
                    style={
                      active
                        ? { borderColor: t.color, background: `${t.color}22` }
                        : undefined
                    }
                    onClick={() => setNewTopic(t.id)}
                  >
                    <span style={{ color: t.color }}>
                      <Icon size={18} />
                    </span>
                    <div>
                      <strong>{t.label}</strong>
                      <span>{t.description}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="multi-create-row">
            <div className="auth-field" style={{ flex: 1 }}>
              <label>게임 모드</label>
              <div className="multi-seg-row">
                {(['normal', 'memory', 'english'] as MultiMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`multi-seg-btn ${newMode === m ? 'active' : ''}`}
                    onClick={() => setNewMode(m)}
                  >
                    {MULTI_MODE_LABELS[m]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="multi-create-row">
            <div className="auth-field" style={{ flex: 1 }}>
              <label>최대 인원 ({newMaxPlayers}명)</label>
              <input
                type="range"
                min={2}
                max={8}
                value={newMaxPlayers}
                className="place-range-slider"
                onChange={(e) => setNewMaxPlayers(Number(e.target.value))}
              />
            </div>

            <div className="auth-field" style={{ flex: 1 }}>
              <label>문제 수 ({newWordCount}개)</label>
              <input
                type="range"
                min={5}
                max={30}
                value={newWordCount}
                className="place-range-slider"
                onChange={(e) => setNewWordCount(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="auth-field">
            <label>공개 설정</label>
            <div className="multi-seg-row">
              <button
                type="button"
                className={`multi-seg-btn ${newVisibility === 'public' ? 'active' : ''}`}
                onClick={() => setNewVisibility('public')}
              >
                공개방
              </button>
              <button
                type="button"
                className={`multi-seg-btn ${newVisibility === 'private' ? 'active' : ''}`}
                onClick={() => setNewVisibility('private')}
              >
                비밀방
              </button>
            </div>
          </div>

          {newVisibility === 'private' && (
            <div className="auth-field">
              <label htmlFor="multi-room-pw">방 비밀번호</label>
              <input
                id="multi-room-pw"
                type="text"
                className="auth-input"
                maxLength={20}
                placeholder="입장 비밀번호 입력"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
          )}

          <button type="submit" className="multi-create-btn multi-create-submit" disabled={creating}>
            <Plus size={18} strokeWidth={2.5} aria-hidden="true" />
            <span>{creating ? '방 생성 중...' : '방 만들고 입장하기'}</span>
          </button>
        </form>
      </dialog>

      {/* Private Room Password Dialog */}
      <dialog
        ref={pwDialogRef}
        className="metro-dialog"
        aria-labelledby="pw-dialog-title"
        onClose={() => setPwRoom(null)}
      >
        <div className="dialog-header">
          <h1 id="pw-dialog-title" className="dialog-title">
            비밀방 입장
          </h1>
          <button
            type="button"
            className="dialog-close-btn"
            aria-label="닫기"
            onClick={() => setPwRoom(null)}
          >
            <X size={20} />
          </button>
        </div>
        <form
          className="dialog-body auth-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (pwRoom) void attemptJoinRoom(pwRoom, pwInput);
          }}
        >
          <p style={{ margin: 0, fontSize: 13.5, color: '#94a3b8' }}>
            <strong>{pwRoom?.title}</strong> 방의 비밀번호를 입력해 주세요.
          </p>
          <input
            type="password"
            className="auth-input"
            placeholder="비밀번호 입력"
            value={pwInput}
            onChange={(e) => setPwInput(e.target.value)}
            autoFocus
            required
          />
          {pwError && <p className="auth-error">{pwError}</p>}
          <button type="submit" className="btn-primary-full">
            입장하기
          </button>
        </form>
      </dialog>
    </div>
  );
};
