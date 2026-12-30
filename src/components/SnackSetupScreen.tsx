import React, { useMemo } from 'react';
import {
  ArrowRight,
  Brain,
  Cookie,
  Globe,
  HelpCircle,
  Keyboard,
} from 'lucide-react';
import { SNACK_TOPIC, type TopicCourse, type TopicWord } from '../data/typingTopics';
import type { AuthUser } from '../types/metro';
import { TopAppBar } from './TopAppBar';

export type SnackPlayMode = 'typing' | 'quiz';
export type SnackRunMode = 'normal' | 'memory' | 'english';
export type SnackSortOrder = 'random' | 'alpha' | 'route';

export interface SnackRunConfig {
  courseId: string; // 'all' or SNACK_TOPIC course id
  playMode: SnackPlayMode;
  runMode: SnackRunMode;
  sortOrder: SnackSortOrder;
  count: number;
}

interface SnackSetupScreenProps {
  config: SnackRunConfig;
  user: AuthUser | null;
  userLevel: number;
  onChangeConfig: (next: SnackRunConfig) => void;
  onStartRun: (resolvedCourse: TopicCourse) => void;
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onShowToast: (msg: string) => void;
}

const SORT_OPTIONS: { id: SnackSortOrder; label: string }[] = [
  { id: 'random', label: '무작위' },
  { id: 'alpha', label: '가나다순' },
  { id: 'route', label: '추천순' },
];

export const ALL_SNACK_WORDS: TopicWord[] = SNACK_TOPIC.courses.flatMap((c) => c.words);

export const SnackSetupScreen: React.FC<SnackSetupScreenProps> = ({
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
  const selectedCourse = useMemo(
    () => SNACK_TOPIC.courses.find((c) => c.id === config.courseId) ?? null,
    [config.courseId]
  );

  const pool = selectedCourse ? selectedCourse.words : ALL_SNACK_WORDS;
  const maxCount = pool.length;
  const clampedCount = Math.max(1, Math.min(maxCount, config.count));

  const handleSelectCourse = (courseId: string) => {
    const nextCourse = SNACK_TOPIC.courses.find((c) => c.id === courseId);
    const nextMax = nextCourse ? nextCourse.words.length : ALL_SNACK_WORDS.length;
    onChangeConfig({
      ...config,
      courseId,
      count: courseId === 'all' ? Math.min(15, nextMax) : nextMax,
    });
  };

  const handleStart = () => {
    const ordered = [...pool];
    if (config.sortOrder === 'alpha') {
      ordered.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
    } else if (config.sortOrder === 'random') {
      for (let i = ordered.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
      }
    }
    const words = ordered.slice(0, clampedCount);
    const label = selectedCourse ? selectedCourse.name : '전체 스낵';
    onStartRun({
      id: `snack-${config.courseId}`,
      name: label,
      subtitle: `${words.length}개 간식 타이핑`,
      badge: selectedCourse ? selectedCourse.badge : '과',
      color: '#fb923c',
      words,
    });
  };

  const activeLabel = selectedCourse ? selectedCourse.name : '전체 스낵';

  const themeStyle = {
    '--theme-accent': '#fb923c',
    '--theme-accent-soft': 'rgba(251, 146, 60, 0.18)',
    '--theme-accent-border': 'rgba(251, 146, 60, 0.55)',
    '--theme-btn-text': '#431407',
  } as React.CSSProperties;

  return (
    <div className="place-setup-screen theme-setup-screen" style={themeStyle}>
      <div className="setup-backdrop" aria-hidden="true" />

      <TopAppBar
        variant="subpage"
        title="스낵 타이핑 설정"
        user={user}
        userLevel={userLevel}
        onBack={onBack}
        onOpenAuth={onOpenAuth}
        onOpenSettings={onOpenSettings}
        onShowToast={onShowToast}
      />

      <main className="place-setup-main">
        {/* Left column: All snacks pill + category grid */}
        <section className="place-setup-left" aria-label="과자 분류 선택">
          <button
            type="button"
            className={`theme-all-pill ${config.courseId === 'all' ? 'active' : ''}`}
            onClick={() => handleSelectCourse('all')}
          >
            <span className="theme-pill-icon" aria-hidden="true">
              <Cookie size={24} strokeWidth={2.2} />
            </span>
            <div className="theme-pill-text">
              <strong className="place-all-title">전체 스낵</strong>
              <span className="place-all-count">스낵 · {ALL_SNACK_WORDS.length}개</span>
            </div>
          </button>

          <div className="company-sector-header">분류</div>

          <div className="place-region-grid" role="list">
            {SNACK_TOPIC.courses.map((course) => {
              const isSelected = config.courseId === course.id;
              return (
                <button
                  key={course.id}
                  type="button"
                  role="listitem"
                  className={`place-region-card theme-filter-card ${isSelected ? 'active' : ''}`}
                  onClick={() => handleSelectCourse(course.id)}
                >
                  <strong className="place-region-name">{course.name}</strong>
                  <span className="place-region-count">{course.words.length}개</span>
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
                onClick={() => onChangeConfig({ ...config, playMode: 'typing' })}
              >
                <Keyboard size={16} aria-hidden="true" />
                <span>타이핑 모드</span>
              </button>
              <button
                type="button"
                className={`place-opt-btn theme-opt-btn ${config.playMode === 'quiz' ? 'active' : ''}`}
                onClick={() => onChangeConfig({ ...config, playMode: 'quiz' })}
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
                onClick={() => onChangeConfig({ ...config, runMode: 'normal' })}
              >
                <Keyboard size={15} aria-hidden="true" />
                <span>기본 타이핑</span>
              </button>
              <button
                type="button"
                className={`place-opt-btn theme-opt-btn ${config.runMode === 'memory' ? 'active' : ''}`}
                onClick={() => onChangeConfig({ ...config, runMode: 'memory' })}
              >
                <Brain size={15} aria-hidden="true" />
                <span>암기 모드</span>
              </button>
              <button
                type="button"
                className={`place-opt-btn theme-opt-btn ${config.runMode === 'english' ? 'active' : ''}`}
                onClick={() => onChangeConfig({ ...config, runMode: 'english' })}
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
                  onClick={() => onChangeConfig({ ...config, sortOrder: opt.id })}
                >
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="place-option-group">
            <div className="place-slider-head">
              <h2 className="place-option-label">코스 길이</h2>
              <strong className="place-slider-val theme-slider-val">
                {clampedCount === maxCount ? `전체 (${maxCount}개)` : `${clampedCount}개`}
              </strong>
            </div>
            <input
              type="range"
              min={1}
              max={maxCount}
              value={clampedCount}
              className="place-range-slider theme-range-slider"
              aria-label="코스 길이"
              onChange={(e) =>
                onChangeConfig({ ...config, count: Number(e.target.value) })
              }
            />
            <div className="place-slider-marks">
              <span>1개</span>
              <span>전체 ({maxCount}개)</span>
            </div>
          </div>
        </aside>
      </main>

      <div className="legal-disclaimer-bar">
        표시된 상호·제품명은 각 권리자에게 있으며 본 서비스와 제휴 관계가 아닙니다.
      </div>

      <footer className="place-setup-footer">
        <div className="place-summary-pill">
          <Cookie size={20} className="theme-summary-icon" aria-hidden="true" />
          <div className="place-summary-text">
            <strong>{activeLabel}</strong>
            <span>스낵 · {clampedCount}개</span>
          </div>
        </div>

        <button
          type="button"
          className="place-start-btn theme-start-btn"
          onClick={handleStart}
        >
          <span>운행 시작</span>
          <ArrowRight size={19} aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
};
