import React, { useMemo } from 'react';
import {
  ArrowRight,
  Brain,
  Globe,
  HelpCircle,
  Keyboard,
  MapPin,
} from 'lucide-react';
import {
  ALL_PLACES,
  PLACE_REGIONS,
  type PlacePlayMode,
  type PlaceRunConfig,
  type PlaceRunMode,
  type PlaceSortOrder,
} from '../data/placeRegions';
import type { AuthUser } from '../types/metro';
import { TopAppBar } from './TopAppBar';

interface PlaceSetupScreenProps {
  config: PlaceRunConfig;
  user: AuthUser | null;
  userLevel: number;
  onChangeConfig: (next: PlaceRunConfig) => void;
  onStartRun: (resolved: PlaceRunConfig) => void;
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onShowToast: (msg: string) => void;
}

const SORT_OPTIONS: { id: PlaceSortOrder; label: string }[] = [
  { id: 'random', label: '무작위' },
  { id: 'alpha', label: '가나다순' },
  { id: 'popular', label: '인기 많은 순' },
  { id: 'route', label: '추천 동선순' },
];

export const PlaceSetupScreen: React.FC<PlaceSetupScreenProps> = ({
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
  const selectedRegion = useMemo(
    () => PLACE_REGIONS.find((r) => r.id === config.regionId) ?? null,
    [config.regionId]
  );

  const maxCount = selectedRegion ? selectedRegion.places.length : ALL_PLACES.length;
  const clampedCount = Math.max(1, Math.min(maxCount, config.count));

  const handleSelectRegion = (regionId: string) => {
    const nextMax =
      regionId === 'all'
        ? ALL_PLACES.length
        : PLACE_REGIONS.find((r) => r.id === regionId)?.places.length ?? 8;
    onChangeConfig({
      ...config,
      regionId,
      count: regionId === 'all' ? Math.min(20, nextMax) : nextMax,
    });
  };

  const setPlayMode = (playMode: PlacePlayMode) =>
    onChangeConfig({ ...config, playMode });

  const setRunMode = (runMode: PlaceRunMode) =>
    onChangeConfig({ ...config, runMode });

  const setSortOrder = (sortOrder: PlaceSortOrder) =>
    onChangeConfig({ ...config, sortOrder });

  const activeRegionLabel = selectedRegion ? selectedRegion.name : '전국 핫 플레이스';

  return (
    <div className="place-setup-screen">
      <div className="setup-backdrop" aria-hidden="true" />

      <TopAppBar
        variant="subpage"
        title="핫 플레이스 투어 설정"
        user={user}
        userLevel={userLevel}
        onBack={onBack}
        onOpenAuth={onOpenAuth}
        onOpenSettings={onOpenSettings}
        onShowToast={onShowToast}
      />

      <main className="place-setup-main">
        {/* Left column: Nationwide pill + 3-column region grid */}
        <section className="place-setup-left" aria-label="지역 선택">
          <button
            type="button"
            className={`place-all-pill ${config.regionId === 'all' ? 'active' : ''}`}
            onClick={() => handleSelectRegion('all')}
          >
            <strong className="place-all-title">전국 핫 플레이스</strong>
            <span className="place-all-count">핫 플레이스 · {ALL_PLACES.length}곳</span>
          </button>

          <div className="place-region-grid" role="list">
            {PLACE_REGIONS.map((region) => {
              const isSelected = config.regionId === region.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  role="listitem"
                  className={`place-region-card ${isSelected ? 'active' : ''}`}
                  onClick={() => handleSelectRegion(region.id)}
                >
                  <strong className="place-region-name">{region.name}</strong>
                  <span className="place-region-count">{region.places.length}곳</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right column: Mode, Run mode, Sort order, Length slider */}
        <aside className="place-setup-right" aria-label="투어 옵션">
          <div className="place-option-group">
            <h2 className="place-option-label">모드 선택</h2>
            <div className="place-btn-row two-col">
              <button
                type="button"
                className={`place-opt-btn ${config.playMode === 'typing' ? 'active' : ''}`}
                onClick={() => setPlayMode('typing')}
              >
                <Keyboard size={16} aria-hidden="true" />
                <span>타이핑 모드</span>
              </button>
              <button
                type="button"
                className={`place-opt-btn ${config.playMode === 'quiz' ? 'active' : ''}`}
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
                className={`place-opt-btn ${config.runMode === 'normal' ? 'active' : ''}`}
                onClick={() => setRunMode('normal')}
              >
                <Keyboard size={15} aria-hidden="true" />
                <span>기본 타이핑</span>
              </button>
              <button
                type="button"
                className={`place-opt-btn ${config.runMode === 'memory' ? 'active' : ''}`}
                onClick={() => setRunMode('memory')}
              >
                <Brain size={15} aria-hidden="true" />
                <span>암기 모드</span>
              </button>
              <button
                type="button"
                className={`place-opt-btn ${config.runMode === 'english' ? 'active' : ''}`}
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
                  className={`place-opt-btn ${config.sortOrder === opt.id ? 'active' : ''}`}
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
              <strong className="place-slider-val">
                {clampedCount === maxCount ? `전체 (${maxCount}곳)` : `${clampedCount}곳`}
              </strong>
            </div>
            <input
              type="range"
              min={1}
              max={maxCount}
              value={clampedCount}
              className="place-range-slider"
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
          <MapPin size={18} className="place-summary-icon" aria-hidden="true" />
          <div className="place-summary-text">
            <strong>{activeRegionLabel}</strong>
            <span>핫 플레이스 · {clampedCount}곳</span>
          </div>
        </div>

        <button
          type="button"
          className="place-start-btn"
          onClick={() => onStartRun({ ...config, count: clampedCount })}
        >
          <span>운행 시작</span>
          <ArrowRight size={19} aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
};
