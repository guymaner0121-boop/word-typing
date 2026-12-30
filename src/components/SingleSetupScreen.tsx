import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Brain,
  Flame,
  Globe,
  HelpCircle,
  Infinity as InfinityIcon,
  Keyboard,
  Megaphone,
  MoreHorizontal,
  RotateCcw,
  Search,
  Star,
  Timer,
  TrainFront,
  X,
  Zap,
} from 'lucide-react';
import { LINES_BY_REGION, REGIONS } from '../data/regions';
import { SEOUL_LINES } from '../data/seoulLines';
import type { AuthUser, PlayMode, RegionId, RunConfig, RunMode, SubwayLine } from '../types/metro';
import { RouteBadge } from './RouteBadge';
import { TopAppBar } from './TopAppBar';

interface SingleSetupScreenProps {
  config: RunConfig;
  favorites: string[];
  user: AuthUser | null;
  userLevel: number;
  onChangeConfig: (next: RunConfig) => void;
  onToggleFavorite: (lineId: string) => void;
  onStartRun: (resolvedConfig: RunConfig) => void;
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onOpenRecords: () => void;
  onShowToast: (msg: string) => void;
}

type RegionTab = 'all-random' | 'favorites' | RegionId;

const RUN_MODE_NAMES: Record<RunMode, string> = {
  normal: '일반 모드',
  timeattack: '타임어택 모드',
  announcement: '안내방송 모드',
  chase: '추격 모드',
  memory: '암기 모드',
  infinite: '무한 모드',
  english: '영어 모드',
};

export const SingleSetupScreen: React.FC<SingleSetupScreenProps> = ({
  config,
  favorites,
  user,
  userLevel,
  onChangeConfig,
  onToggleFavorite,
  onStartRun,
  onBack,
  onOpenAuth,
  onOpenSettings,
  onOpenRecords,
  onShowToast,
}) => {
  const [regionTab, setRegionTab] = useState<RegionTab>('seoul');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRandomSelected, setIsRandomSelected] = useState(false);
  const [moreModesOpen, setMoreModesOpen] = useState(false);
  const moreDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = moreDialogRef.current;
    if (!dialog) return;
    if (moreModesOpen && !dialog.open) {
      dialog.showModal();
    } else if (!moreModesOpen && dialog.open) {
      dialog.close();
    }
  }, [moreModesOpen]);

  const activeLine: SubwayLine = useMemo(() => {
    return SEOUL_LINES.find((l) => l.id === config.lineId) ?? SEOUL_LINES[1];
  }, [config.lineId]);

  const activeDirection = useMemo(() => {
    return (
      activeLine.directions.find((d) => d.id === config.directionId) ??
      activeLine.directions[0]
    );
  }, [activeLine, config.directionId]);

  const normalDirections = useMemo(
    () => activeLine.directions.filter((d) => !d.isExpress),
    [activeLine]
  );

  const expressDirections = useMemo(
    () => activeLine.directions.filter((d) => d.isExpress),
    [activeLine]
  );

  const stations = activeDirection.stations;
  const safeStart = Math.min(Math.max(0, config.startIndex), Math.max(0, stations.length - 1));
  const safeEnd = Math.min(Math.max(0, config.endIndex), Math.max(0, stations.length - 1));

  const visibleLines = useMemo(() => {
    let base: SubwayLine[] = [];
    if (regionTab === 'favorites') {
      base = SEOUL_LINES.filter((l) => favorites.includes(l.id));
    } else if (regionTab === 'all-random') {
      base = SEOUL_LINES;
    } else {
      base = LINES_BY_REGION[regionTab] ?? [];
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter((line) => {
      if (line.name.toLowerCase().includes(q) || line.fullName.toLowerCase().includes(q)) {
        return true;
      }
      return line.directions.some((dir) =>
        dir.stations.some(
          (st) =>
            st.name.toLowerCase().includes(q) ||
            st.en.toLowerCase().includes(q) ||
            st.code.toLowerCase().includes(q)
        )
      );
    });
  }, [regionTab, favorites, searchQuery]);

  const selectLine = (line: SubwayLine) => {
    setIsRandomSelected(false);
    const defaultDir = line.directions[0];
    onChangeConfig({
      ...config,
      regionId: line.regionId,
      lineId: line.id,
      directionId: defaultDir.id,
      startIndex: 0,
      endIndex: defaultDir.stations.length - 1,
    });
  };

  const selectDirection = (dirId: string) => {
    const dir = activeLine.directions.find((d) => d.id === dirId);
    if (!dir) return;
    onChangeConfig({
      ...config,
      directionId: dir.id,
      startIndex: 0,
      endIndex: dir.stations.length - 1,
    });
  };

  const handleStartChange = (newStart: number) => {
    let nextEnd = safeEnd;
    if (!activeDirection.isLoop && newStart > nextEnd) {
      nextEnd = stations.length - 1;
    }
    onChangeConfig({
      ...config,
      startIndex: newStart,
      endIndex: nextEnd,
    });
  };

  const handleEndChange = (newEnd: number) => {
    let nextStart = safeStart;
    if (!activeDirection.isLoop && newEnd < nextStart) {
      nextStart = 0;
    }
    onChangeConfig({
      ...config,
      startIndex: nextStart,
      endIndex: newEnd,
    });
  };

  const handleReset = () => {
    const line2 = SEOUL_LINES[1];
    setIsRandomSelected(false);
    setRegionTab('seoul');
    setSearchQuery('');
    onChangeConfig({
      regionId: 'seoul',
      lineId: line2.id,
      directionId: line2.directions[0].id,
      playMode: 'typing',
      runMode: 'normal',
      startIndex: 0,
      endIndex: line2.directions[0].stations.length - 1,
      timeAttackSeconds: 60,
      quizDifficulty: 'easy',
    });
  };

  const handleStartClick = () => {
    if (isRandomSelected || regionTab === 'all-random') {
      const randomLine = SEOUL_LINES[Math.floor(Math.random() * SEOUL_LINES.length)];
      const randomDir =
        randomLine.directions[Math.floor(Math.random() * randomLine.directions.length)];
      onStartRun({
        ...config,
        regionId: randomLine.regionId,
        lineId: randomLine.id,
        directionId: randomDir.id,
        startIndex: 0,
        endIndex: randomDir.stations.length - 1,
      });
      return;
    }
    onStartRun({
      ...config,
      startIndex: safeStart,
      endIndex: safeEnd,
    });
  };

  // Calculate segment count for summary
  const segmentCount = useMemo(() => {
    if (activeDirection.isLoop) {
      if (safeEnd >= safeStart) return safeEnd - safeStart + 1;
      return stations.length - safeStart + safeEnd + 1;
    }
    return Math.max(1, Math.abs(safeEnd - safeStart) + 1);
  }, [activeDirection.isLoop, safeStart, safeEnd, stations.length]);

  const isFavorite = favorites.includes(activeLine.id);
  const accentColor = isRandomSelected ? '#0a84ff' : activeLine.color;
  const activeBg = isRandomSelected ? '#154478' : activeLine.activeBg;

  const startStationName = stations[safeStart]?.name ?? '';
  const endStationName = stations[safeEnd]?.name ?? '';

  const isExtraModeActive =
    config.runMode === 'timeattack' ||
    config.runMode === 'infinite' ||
    config.runMode === 'english';

  return (
    <div
      className="setup-screen"
      style={
        {
          '--setup-accent': accentColor,
          '--setup-active-bg': activeBg,
        } as React.CSSProperties
      }
    >
      <div className="setup-backdrop" aria-hidden="true" />

      <TopAppBar
        variant="subpage"
        title="메트로 운행 설정"
        user={user}
        userLevel={userLevel}
        onBack={onBack}
        onOpenAuth={onOpenAuth}
        onOpenSettings={onOpenSettings}
        onShowToast={onShowToast}
      />

      {/* Active line banner matching step_13.png */}
      <div className="setup-subheader">
        <div className="setup-line-heading">
          <RouteBadge
            badgeText={activeLine.badgeText}
            color={activeLine.color}
            isRandom={isRandomSelected}
            size={36}
          />
          <div>
            <h2 className="setup-line-title">
              {isRandomSelected ? '서울 랜덤 노선' : activeLine.name}
            </h2>
            <p className="setup-line-subtitle">
              {isRandomSelected
                ? '서울 1~9호선 중 무작위 노선으로 출발'
                : `서울/수도권 · ${stations.length}개의 역`}
            </p>
          </div>
        </div>
        <button type="button" className="records-trigger-btn" onClick={onOpenRecords}>
          <BarChart3 size={18} aria-hidden="true" />
          <span>기록 보기</span>
        </button>
      </div>

      {/* Two-column independently scrollable split layout */}
      <main className="setup-columns">
        {/* Left Column: Region & Line Selection */}
        <section className="setup-col setup-col-left" aria-label="지역 및 노선 선택">
          <div className="setup-search-row">
            <div className="search-input-wrap">
              <Search size={17} className="search-icon" aria-hidden="true" />
              <input
                type="search"
                className="setup-search-input"
                placeholder="노선 또는 역 이름 검색 (예: 2호선, 강남, 시청)"
                aria-label="노선 또는 역 이름 검색"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="setup-group">
            <h3 className="setup-section-label">지역 선택</h3>
            <div className="region-grid" role="tablist" aria-label="지역 선택">
              <button
                type="button"
                role="tab"
                aria-selected={regionTab === 'all-random'}
                className={`region-btn ${regionTab === 'all-random' ? 'active' : ''}`}
                onClick={() => {
                  setRegionTab('all-random');
                  setIsRandomSelected(true);
                }}
              >
                전체 랜덤
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={regionTab === 'favorites'}
                className={`region-btn ${regionTab === 'favorites' ? 'active' : ''}`}
                onClick={() => {
                  setRegionTab('favorites');
                  setIsRandomSelected(false);
                }}
              >
                즐겨찾기
              </button>
              {REGIONS.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  role="tab"
                  aria-selected={regionTab === reg.id}
                  aria-disabled={!reg.enabled}
                  className={`region-btn ${regionTab === reg.id ? 'active' : ''} ${
                    !reg.enabled ? 'region-disabled' : ''
                  }`}
                  onClick={() => {
                    if (!reg.enabled) {
                      onShowToast(`${reg.name} 도시철도 노선은 다음 업데이트로 추가될 예정입니다.`);
                      return;
                    }
                    setRegionTab(reg.id);
                    setIsRandomSelected(false);
                  }}
                >
                  <span>{reg.shortName}</span>
                  {!reg.enabled && <span className="soon-chip">예정</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="setup-group">
            <div className="setup-section-head">
              <h3 className="setup-section-label">노선 선택</h3>
              <span className="setup-section-hint">서울 지하철 1~9호선</span>
            </div>

            {visibleLines.length === 0 ? (
              <div className="empty-lines-box">
                {regionTab === 'favorites'
                  ? '즐겨찾기한 노선이 없습니다. 하단의 별 아이콘으로 자주 연습하는 노선을 등록해 보세요.'
                  : '검색어와 일치하는 서울 1~9호선 노선이나 역이 없습니다.'}
              </div>
            ) : (
              <div className="line-card-grid">
                {regionTab !== 'favorites' && !searchQuery.trim() && (
                  <button
                    type="button"
                    className={`line-card ${isRandomSelected ? 'selected' : ''}`}
                    onClick={() => setIsRandomSelected(true)}
                  >
                    <RouteBadge badgeText="?" isRandom size={32} />
                    <span className="line-card-name">랜덤</span>
                  </button>
                )}
                {visibleLines.map((line) => {
                  const selected = !isRandomSelected && line.id === activeLine.id;
                  return (
                    <button
                      key={line.id}
                      type="button"
                      className={`line-card ${selected ? 'selected' : ''}`}
                      style={
                        selected
                          ? ({
                              '--card-bg': line.activeBg,
                              '--card-border': line.color,
                            } as React.CSSProperties)
                          : undefined
                      }
                      onClick={() => selectLine(line)}
                    >
                      <RouteBadge badgeText={line.badgeText} color={line.color} size={32} />
                      <span className="line-card-name">{line.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Run Detail Settings */}
        <section className="setup-col setup-col-right" aria-label="운행 상세 설정">
          <div className="setup-group">
            <h3 className="setup-section-label">모드 선택</h3>
            <div className="two-col-grid" role="radiogroup" aria-label="모드 선택">
              {(
                [
                  { id: 'typing', label: '타이핑 모드', icon: Keyboard },
                  { id: 'quiz', label: '퀴즈 모드', icon: HelpCircle },
                ] as { id: PlayMode; label: string; icon: React.ComponentType<{ size?: number }> }[]
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={config.playMode === id}
                  className={`option-btn ${config.playMode === id ? 'active' : ''}`}
                  onClick={() => onChangeConfig({ ...config, playMode: id })}
                >
                  <Icon size={17} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {config.playMode === 'quiz' ? (
            <div className="setup-group">
              <h3 className="setup-section-label">퀴즈 난이도</h3>
              <div className="three-col-grid">
                {(
                  [
                    { id: 'easy', label: '쉬움 (전체 초성)' },
                    { id: 'normal', label: '보통 (일부 초성)' },
                    { id: 'hard', label: '어려움 (힌트 없음)' },
                  ] as const
                ).map((diff) => (
                  <button
                    key={diff.id}
                    type="button"
                    className={`option-btn ${config.quizDifficulty === diff.id ? 'active' : ''}`}
                    onClick={() => onChangeConfig({ ...config, quizDifficulty: diff.id })}
                  >
                    <span>{diff.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="setup-group">
              <h3 className="setup-section-label">운행 모드</h3>
              <div className="two-col-grid">
                <button
                  type="button"
                  className={`option-btn ${config.runMode === 'normal' ? 'active' : ''}`}
                  onClick={() => onChangeConfig({ ...config, runMode: 'normal' })}
                >
                  <Keyboard size={17} aria-hidden="true" />
                  <span>일반 모드</span>
                </button>
                <button
                  type="button"
                  className={`option-btn ${config.runMode === 'timeattack' ? 'active' : ''}`}
                  onClick={() => onChangeConfig({ ...config, runMode: 'timeattack' })}
                >
                  <Timer size={17} aria-hidden="true" />
                  <span>타임어택 모드</span>
                </button>
                <button
                  type="button"
                  className={`option-btn ${config.runMode === 'announcement' ? 'active' : ''}`}
                  onClick={() => onChangeConfig({ ...config, runMode: 'announcement' })}
                >
                  <Megaphone size={17} aria-hidden="true" />
                  <span>안내방송 모드</span>
                </button>
                <button
                  type="button"
                  className={`option-btn ${config.runMode === 'chase' ? 'active' : ''}`}
                  onClick={() => onChangeConfig({ ...config, runMode: 'chase' })}
                >
                  <Flame size={17} className="icon-chase" aria-hidden="true" />
                  <span>추격 모드</span>
                  <span className="mini-tag-red">NEW</span>
                </button>
                <button
                  type="button"
                  className={`option-btn ${config.runMode === 'memory' ? 'active' : ''}`}
                  onClick={() => onChangeConfig({ ...config, runMode: 'memory' })}
                >
                  <Brain size={17} aria-hidden="true" />
                  <span>암기 모드</span>
                </button>
                <button
                  type="button"
                  className={`option-btn ${
                    isExtraModeActive && config.runMode !== 'timeattack' ? 'active' : ''
                  }`}
                  onClick={() => setMoreModesOpen(true)}
                >
                  <MoreHorizontal size={17} aria-hidden="true" />
                  <span>
                    {config.runMode === 'infinite'
                      ? '무한 모드'
                      : config.runMode === 'english'
                        ? '영어 모드'
                        : '더 많은 모드'}
                  </span>
                </button>
              </div>

              {config.runMode === 'timeattack' && (
                <div className="sub-option-row">
                  <span className="sub-option-label">제한 시간</span>
                  <div className="sub-option-pills">
                    {[60, 120, 180].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        className={`mini-pill-btn ${
                          config.timeAttackSeconds === sec ? 'active' : ''
                        }`}
                        onClick={() => onChangeConfig({ ...config, timeAttackSeconds: sec })}
                      >
                        {sec}초
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {!isRandomSelected && (
            <>
              <div className="setup-group">
                <h3 className="setup-section-label">운행 방향</h3>
                <div className="two-col-grid">
                  {normalDirections.map((dir) => (
                    <button
                      key={dir.id}
                      type="button"
                      className={`option-btn ${activeDirection.id === dir.id ? 'active' : ''}`}
                      onClick={() => selectDirection(dir.id)}
                    >
                      <TrainFront size={16} aria-hidden="true" />
                      <span>{dir.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {expressDirections.length > 0 && (
                <div className="setup-group">
                  <h3 className="setup-section-label">급행 운행</h3>
                  <div className="two-col-grid">
                    {expressDirections.map((dir) => (
                      <button
                        key={dir.id}
                        type="button"
                        className={`option-btn ${activeDirection.id === dir.id ? 'active' : ''}`}
                        onClick={() => selectDirection(dir.id)}
                      >
                        <Zap size={16} className="accent-gold" aria-hidden="true" />
                        <span>{dir.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="setup-group">
                <div className="station-select-grid">
                  <div className="select-field">
                    <label htmlFor="start-station-select" className="setup-section-label">
                      출발역
                    </label>
                    <select
                      id="start-station-select"
                      className="metro-select"
                      value={safeStart}
                      onChange={(e) => handleStartChange(Number(e.target.value))}
                    >
                      {stations.map((st, idx) => (
                        <option key={`${st.code}-${idx}`} value={idx}>
                          {st.name} ({st.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="select-field">
                    <label htmlFor="end-station-select" className="setup-section-label">
                      도착역
                    </label>
                    <select
                      id="end-station-select"
                      className="metro-select"
                      value={safeEnd}
                      onChange={(e) => handleEndChange(Number(e.target.value))}
                    >
                      {stations.map((st, idx) => (
                        <option key={`${st.code}-${idx}`} value={idx}>
                          {st.name} ({st.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="reset-row">
            <button type="button" className="reset-link-btn" onClick={handleReset}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>선택 초기화</span>
            </button>
          </div>
        </section>
      </main>

      {/* Bottom Sticky Summary Bar matching step_13.png */}
      <footer className="setup-sticky-bar" aria-label="현재 운행 설정">
        <div className="sticky-summary-left">
          <RouteBadge
            badgeText={activeLine.badgeText}
            color={activeLine.color}
            isRandom={isRandomSelected}
            size={34}
          />
          <div>
            <div className="sticky-line-name">
              {isRandomSelected ? '서울 지하철 랜덤 노선' : activeLine.fullName}
            </div>
            <div className="sticky-line-meta">
              {isRandomSelected
                ? `서울 1~9호선 무작위 · ${
                    config.playMode === 'quiz' ? '퀴즈 모드' : RUN_MODE_NAMES[config.runMode]
                  }`
                : `${startStationName} → ${endStationName} (${segmentCount}개 역) · ${
                    config.playMode === 'quiz' ? '퀴즈 모드' : RUN_MODE_NAMES[config.runMode]
                  }`}
            </div>
          </div>
        </div>

        <div className="sticky-summary-actions">
          {!isRandomSelected && (
            <button
              type="button"
              className={`favorite-btn ${isFavorite ? 'starred' : ''}`}
              aria-label={isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
              aria-pressed={isFavorite}
              onClick={() => onToggleFavorite(activeLine.id)}
            >
              <Star size={20} fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
          )}
          <button type="button" className="start-run-btn" onClick={handleStartClick}>
            <span>운행 시작</span>
            <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
      </footer>

      {/* More Modes Native Dialog */}
      <dialog
        ref={moreDialogRef}
        className="metro-dialog more-modes-dialog"
        aria-labelledby="more-modes-title"
        onClose={() => setMoreModesOpen(false)}
        onPointerDown={(e) => {
          const dialog = moreDialogRef.current;
          if (!dialog) return;
          const r = dialog.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
            setMoreModesOpen(false);
          }
        }}
      >
        <div className="dialog-header">
          <h1 id="more-modes-title" className="dialog-title">
            모드 선택하기
          </h1>
          <button
            type="button"
            className="dialog-close-btn"
            aria-label="닫기"
            onClick={() => setMoreModesOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
        <div className="dialog-body more-modes-list">
          <button
            type="button"
            className={`mode-card-btn ${config.runMode === 'timeattack' ? 'active' : ''}`}
            onClick={() => {
              onChangeConfig({ ...config, runMode: 'timeattack' });
              setMoreModesOpen(false);
            }}
          >
            <Timer size={22} />
            <div>
              <strong>타임어택 모드</strong>
              <p>제한 시간 안에 최대한 많은 지하철역을 빠르게 주파합니다.</p>
            </div>
          </button>
          <button
            type="button"
            className={`mode-card-btn ${config.runMode === 'infinite' ? 'active' : ''}`}
            onClick={() => {
              onChangeConfig({ ...config, runMode: 'infinite' });
              setMoreModesOpen(false);
            }}
          >
            <InfinityIcon size={22} />
            <div>
              <strong>무한 모드</strong>
              <p>순환·왕복하며 끝없이 타자 연습을 이어갑니다. 원할 때 운행을 마칠 수 있습니다.</p>
            </div>
          </button>
          <button
            type="button"
            className={`mode-card-btn ${config.runMode === 'english' ? 'active' : ''}`}
            onClick={() => {
              onChangeConfig({ ...config, runMode: 'english' });
              setMoreModesOpen(false);
            }}
          >
            <Globe size={22} />
            <div>
              <strong>영어 모드</strong>
              <p>서울 지하철역의 공식 영문 역명을 타이핑하며 영타 실력을 기릅니다.</p>
            </div>
          </button>
        </div>
      </dialog>
    </div>
  );
};
