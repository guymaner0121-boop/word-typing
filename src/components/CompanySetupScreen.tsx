import React, { useMemo } from 'react';
import {
  ArrowRight,
  Brain,
  Building2,
  Globe,
  HelpCircle,
  Keyboard,
} from 'lucide-react';
import {
  ALL_COMPANIES,
  COMPANY_SECTORS,
  type CompanyPlayMode,
  type CompanyRunConfig,
  type CompanyRunMode,
  type CompanySortOrder,
} from '../data/companyData';
import type { AuthUser } from '../types/metro';
import { TopAppBar } from './TopAppBar';

interface CompanySetupScreenProps {
  config: CompanyRunConfig;
  user: AuthUser | null;
  userLevel: number;
  onChangeConfig: (next: CompanyRunConfig) => void;
  onStartRun: (resolved: CompanyRunConfig) => void;
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onShowToast: (msg: string) => void;
}

const SORT_OPTIONS: { id: CompanySortOrder; label: string }[] = [
  { id: 'random', label: '무작위' },
  { id: 'alpha', label: '가나다순' },
  { id: 'scale', label: '규모순' },
  { id: 'route', label: '추천순' },
];

export const CompanySetupScreen: React.FC<CompanySetupScreenProps> = ({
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
  const sectorCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of ALL_COMPANIES) {
      map[c.sectorId] = (map[c.sectorId] ?? 0) + 1;
    }
    return map;
  }, []);

  const selectedSector = useMemo(
    () => COMPANY_SECTORS.find((s) => s.id === config.sectorId) ?? null,
    [config.sectorId]
  );

  const maxCount = selectedSector
    ? sectorCounts[selectedSector.id] ?? 0
    : ALL_COMPANIES.length;
  const clampedCount = Math.max(1, Math.min(maxCount, config.count));

  const handleSelectSector = (sectorId: string) => {
    const nextMax =
      sectorId === 'all' ? ALL_COMPANIES.length : sectorCounts[sectorId] ?? 1;
    onChangeConfig({
      ...config,
      sectorId,
      count: sectorId === 'all' ? Math.min(15, nextMax) : nextMax,
    });
  };

  const setPlayMode = (playMode: CompanyPlayMode) =>
    onChangeConfig({ ...config, playMode });

  const setRunMode = (runMode: CompanyRunMode) =>
    onChangeConfig({ ...config, runMode });

  const setSortOrder = (sortOrder: CompanySortOrder) =>
    onChangeConfig({ ...config, sortOrder });

  const activeLabel = selectedSector ? `${selectedSector.name} 기업` : '전국 회사';

  return (
    <div className="place-setup-screen company-setup-screen">
      <div className="setup-backdrop" aria-hidden="true" />

      <TopAppBar
        variant="subpage"
        title="컴퍼니 투어 설정"
        user={user}
        userLevel={userLevel}
        onBack={onBack}
        onOpenAuth={onOpenAuth}
        onOpenSettings={onOpenSettings}
        onShowToast={onShowToast}
      />

      <main className="place-setup-main">
        {/* Left column: Nationwide company pill + sector header + 3-col grid */}
        <section className="place-setup-left" aria-label="분야 선택">
          <button
            type="button"
            className={`place-all-pill company-all-pill ${config.sectorId === 'all' ? 'active' : ''}`}
            onClick={() => handleSelectSector('all')}
          >
            <span className="company-pill-icon" aria-hidden="true">
              <Building2 size={24} strokeWidth={2.2} />
            </span>
            <div className="company-pill-text">
              <strong className="place-all-title">전국 회사</strong>
              <span className="place-all-count">컴퍼니 · {ALL_COMPANIES.length}곳</span>
            </div>
          </button>

          <div className="company-sector-header">분야</div>

          <div className="place-region-grid" role="list">
            {COMPANY_SECTORS.map((sector) => {
              const isSelected = config.sectorId === sector.id;
              return (
                <button
                  key={sector.id}
                  type="button"
                  role="listitem"
                  className={`place-region-card company-sector-card ${isSelected ? 'active' : ''}`}
                  onClick={() => handleSelectSector(sector.id)}
                >
                  <strong className="place-region-name">{sector.name}</strong>
                  <span className="place-region-count">
                    {sectorCounts[sector.id] ?? 0}곳
                  </span>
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
                className={`place-opt-btn company-opt-btn ${config.playMode === 'typing' ? 'active' : ''}`}
                onClick={() => setPlayMode('typing')}
              >
                <Keyboard size={16} aria-hidden="true" />
                <span>타이핑 모드</span>
              </button>
              <button
                type="button"
                className={`place-opt-btn company-opt-btn ${config.playMode === 'quiz' ? 'active' : ''}`}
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
                className={`place-opt-btn company-opt-btn ${config.runMode === 'normal' ? 'active' : ''}`}
                onClick={() => setRunMode('normal')}
              >
                <Keyboard size={15} aria-hidden="true" />
                <span>기본 타이핑</span>
              </button>
              <button
                type="button"
                className={`place-opt-btn company-opt-btn ${config.runMode === 'memory' ? 'active' : ''}`}
                onClick={() => setRunMode('memory')}
              >
                <Brain size={15} aria-hidden="true" />
                <span>암기 모드</span>
              </button>
              <button
                type="button"
                className={`place-opt-btn company-opt-btn ${config.runMode === 'english' ? 'active' : ''}`}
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
                  className={`place-opt-btn company-opt-btn ${config.sortOrder === opt.id ? 'active' : ''}`}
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
              <strong className="place-slider-val company-slider-val">
                {clampedCount === maxCount ? `전체 (${maxCount}곳)` : `${clampedCount}곳`}
              </strong>
            </div>
            <input
              type="range"
              min={1}
              max={maxCount}
              value={clampedCount}
              className="place-range-slider company-range-slider"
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

      <div className="legal-disclaimer-bar">
        표시된 상호·제품명은 각 권리자에게 있으며 본 서비스와 제휴 관계가 아닙니다.
      </div>

      <footer className="place-setup-footer">
        <div className="place-summary-pill">
          <Building2 size={20} className="company-summary-icon" aria-hidden="true" />
          <div className="place-summary-text">
            <strong>{activeLabel}</strong>
            <span>컴퍼니 · {clampedCount}곳</span>
          </div>
        </div>

        <button
          type="button"
          className="place-start-btn company-start-btn"
          onClick={() => onStartRun({ ...config, count: clampedCount })}
        >
          <span>게임 시작</span>
          <ArrowRight size={19} aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
};
