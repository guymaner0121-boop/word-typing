import React, { useMemo } from 'react';
import {
  ArrowRight,
  Brain,
  CarFront,
  Globe,
  HelpCircle,
  Keyboard,
  Mountain,
  Store,
} from 'lucide-react';
import {
  getExploreGroups,
  type ExplorePlayMode,
  type ExploreRunConfig,
  type ExploreRunMode,
  type ExploreSortOrder,
  type ExploreTopicCourse,
} from '../data/exploreTopics';
import type { AuthUser } from '../types/metro';
import { TopAppBar } from './TopAppBar';

interface ExploreSetupScreenProps {
  course: ExploreTopicCourse;
  config: ExploreRunConfig;
  user: AuthUser | null;
  userLevel: number;
  onChangeConfig: (next: ExploreRunConfig) => void;
  onStartRun: (resolved: ExploreRunConfig) => void;
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onShowToast: (msg: string) => void;
}

const SORT_OPTIONS: { id: ExploreSortOrder; label: string }[] = [
  { id: 'random', label: '무작위' },
  { id: 'alpha', label: '가나다순' },
  { id: 'route', label: '추천순' },
];

export const ExploreSetupScreen: React.FC<ExploreSetupScreenProps> = ({
  course,
  config,
  user,
  userLevel,
  onChangeConfig,
  onStartRun,
  onBack,
  onOpenAuth,
  onOpenSettings,
  onShowToast,
}) => {
  const groups = useMemo(() => getExploreGroups(course), [course]);

  const selectedGroup = useMemo(
    () => groups.find((g) => g.id === config.groupId) ?? null,
    [groups, config.groupId]
  );

  const maxCount = selectedGroup ? selectedGroup.count : course.landmarks.length;
  const clampedCount = Math.max(1, Math.min(maxCount, config.count));

  const TopicIcon =
    course.topicId === 'highway'
      ? CarFront
      : course.topicId === 'market'
      ? Store
      : Mountain;

  const handleSelectGroup = (groupId: string) => {
    const nextGroup = groups.find((g) => g.id === groupId);
    const nextMax = nextGroup ? nextGroup.count : course.landmarks.length;
    onChangeConfig({
      ...config,
      groupId,
      count: nextMax,
    });
  };

  const setPlayMode = (playMode: ExplorePlayMode) =>
    onChangeConfig({ ...config, playMode });

  const setRunMode = (runMode: ExploreRunMode) =>
    onChangeConfig({ ...config, runMode });

  const setSortOrder = (sortOrder: ExploreSortOrder) =>
    onChangeConfig({ ...config, sortOrder });

  const activeLabel = selectedGroup ? selectedGroup.name : course.allTitle;

  const themeStyle = {
    '--theme-accent': course.color,
    '--theme-accent-soft': course.colorSoft,
    '--theme-accent-border': course.colorBorder,
    '--theme-btn-text': course.btnText,
  } as React.CSSProperties;

  return (
    <div className="place-setup-screen theme-setup-screen" style={themeStyle}>
      <div className="setup-backdrop" aria-hidden="true" />

      <TopAppBar
        variant="subpage"
        title="월드 운행 설정"
        user={user}
        userLevel={userLevel}
        onBack={onBack}
        onOpenAuth={onOpenAuth}
        onOpenSettings={onOpenSettings}
        onShowToast={onShowToast}
      />

      <main className="place-setup-main">
        {/* Left column: All pill + group header + 3-col region/route grid */}
        <section className="place-setup-left" aria-label={`${course.groupLabel} 선택`}>
          <button
            type="button"
            className={`theme-all-pill ${config.groupId === 'all' ? 'active' : ''}`}
            onClick={() => handleSelectGroup('all')}
          >
            <span className="theme-pill-icon" aria-hidden="true">
              <TopicIcon size={24} strokeWidth={2.2} />
            </span>
            <div className="theme-pill-text">
              <strong className="place-all-title">{course.allTitle}</strong>
              <span className="place-all-count">
                {course.topicLabel} · {course.landmarks.length}곳
              </span>
            </div>
          </button>

          <div className="company-sector-header">{course.groupLabel}</div>

          <div className="place-region-grid" role="list">
            {groups.map((group) => {
              const isSelected = config.groupId === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  role="listitem"
                  className={`place-region-card theme-filter-card ${isSelected ? 'active' : ''}`}
                  onClick={() => handleSelectGroup(group.id)}
                >
                  <strong className="place-region-name">{group.name}</strong>
                  <span className="place-region-count">{group.count}곳</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right column: Mode, Run mode, Sort order, Length slider */}
        <aside className="place-setup-right" aria-label="게임 옵션">
          <div className="place-option-group">
            <h2 className="place-option-label">모드 선택</h2>
            <div className="place-btn-row two-col">
              <button
                type="button"
                className={`place-opt-btn theme-opt-btn ${config.playMode === 'typing' ? 'active' : ''}`}
                onClick={() => setPlayMode('typing')}
              >
                <Keyboard size={16} aria-hidden="true" />
                <span>타이핑 모드</span>
              </button>
              <button
                type="button"
                className={`place-opt-btn theme-opt-btn ${config.playMode === 'quiz' ? 'active' : ''}`}
                onClick={() => setPlayMode('quiz')}
              >
                <HelpCircle size={16} aria-hidden="true" />
                <span>퀴즈 모드</span>
              </button>
            </div>
          </div>

          <div className="place-option-group">
            <h2 className="place-option-label">운행 모드</h2>
            <div className="place-btn-row three-col">
              <button
                type="button"
                className={`place-opt-btn theme-opt-btn ${config.runMode === 'normal' ? 'active' : ''}`}
                onClick={() => setRunMode('normal')}
              >
                <Keyboard size={15} aria-hidden="true" />
                <span>기본 타이핑</span>
              </button>
              <button
                type="button"
                className={`place-opt-btn theme-opt-btn ${config.runMode === 'memory' ? 'active' : ''}`}
                onClick={() => setRunMode('memory')}
              >
                <Brain size={15} aria-hidden="true" />
                <span>암기 모드</span>
              </button>
              <button
                type="button"
                className={`place-opt-btn theme-opt-btn ${config.runMode === 'english' ? 'active' : ''}`}
                onClick={() => setRunMode('english')}
              >
                <Globe size={15} aria-hidden="true" />
                <span>영어 모드</span>
              </button>
            </div>
          </div>

          <div className="place-option-group">
            <h2 className="place-option-label">타이핑 순서</h2>
            <div className="place-btn-row two-col">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`place-opt-btn theme-opt-btn ${config.sortOrder === opt.id ? 'active' : ''}`}
                  onClick={() => setSortOrder(opt.id)}
                >
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="place-option-group">
            <div className="place-slider-head">
              <h2 className="place-option-label">여행 길이</h2>
              <strong className="place-slider-val theme-slider-val">
                {clampedCount === maxCount ? `전체 (${maxCount}곳)` : `${clampedCount}곳`}
              </strong>
            </div>
            <input
              type="range"
              min={1}
              max={maxCount}
              value={clampedCount}
              className="place-range-slider theme-range-slider"
              aria-label="여행 길이"
              onChange={(e) =>
                onChangeConfig({ ...config, count: Number(e.target.value) })
              }
            />
            <div className="place-slider-marks">
              <span>1곳</span>
              <span>전체 ({maxCount}곳)</span>
            </div>
          </div>
        </aside>
      </main>

      <footer className="place-setup-footer">
        <div className="place-summary-pill">
          <TopicIcon size={20} className="theme-summary-icon" aria-hidden="true" />
          <div className="place-summary-text">
            <strong>{activeLabel}</strong>
            <span>
              {course.topicLabel} · {clampedCount}곳
            </span>
          </div>
        </div>

        <button
          type="button"
          className="place-start-btn theme-start-btn"
          onClick={() => onStartRun({ ...config, count: clampedCount })}
        >
          <span>운행 시작</span>
          <ArrowRight size={19} aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
};
