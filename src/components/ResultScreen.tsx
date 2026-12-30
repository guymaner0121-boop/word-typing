import React from 'react';
import { Home, RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { AuthUser, RunResult } from '../types/metro';
import { formatDuration } from '../utils/storage';
import { RouteBadge } from './RouteBadge';
import { TopAppBar } from './TopAppBar';

interface ResultScreenProps {
  result: RunResult;
  user: AuthUser | null;
  userLevel: number;
  onRetry: () => void;
  onBackToSetup: () => void;
  onGoHome: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onShowToast: (msg: string) => void;
}

function spaceKoreanChars(text: string): string {
  return Array.from(text).join(' ');
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  result,
  user,
  userLevel,
  onRetry,
  onBackToSetup,
  onGoHome,
  onOpenAuth,
  onOpenSettings,
  onShowToast,
}) => {
  const statusText =
    result.status === 'completed'
      ? '도 착  완 료'
      : result.status === 'timeout'
        ? '시 간  종 료'
        : '추 격  실 패';

  return (
    <div
      className="result-screen"
      style={{ '--result-accent': result.lineColor } as React.CSSProperties}
    >
      <div className="result-backdrop" aria-hidden="true" />

      <TopAppBar
        variant="subpage"
        title="싱글플레이 운행 결과"
        user={user}
        userLevel={userLevel}
        onBack={onBackToSetup}
        onOpenAuth={onOpenAuth}
        onOpenSettings={onOpenSettings}
        onShowToast={onShowToast}
      />

      <main className="result-main">
        {/* Authentic Seoul Metro In-Train LCD Monitor Card matching final_step_32.png */}
        <article className="lcd-monitor-card" aria-label="운행 결과 모니터">
          <div className="lcd-top-bar">
            <div className="lcd-top-left">
              <RouteBadge badgeText={result.lineBadge} color={result.lineColor} size={26} />
              <span className="lcd-direction">{result.directionLabel}</span>
            </div>
            <span className="lcd-top-time">{formatDuration(result.elapsedMs)}</span>
          </div>

          <div className="lcd-display-area">
            <div className="lcd-row">
              <span className="lcd-row-label">이번 역</span>
              <strong className="lcd-station-big">{spaceKoreanChars(result.finalStation)}</strong>
            </div>
            <div className="lcd-row">
              <span className="lcd-row-label">운행 안내</span>
              <strong className="lcd-status-big">{statusText}</strong>
            </div>
          </div>

          <div className="lcd-line-divider" />

          <div className="lcd-sub-strip">
            <div className="lcd-sub-left">
              <RouteBadge badgeText={result.lineBadge} color={result.lineColor} size={24} />
              <span className="lcd-dash" aria-hidden="true">—</span>
              <span className="lcd-full-line">{result.lineFullName}</span>
            </div>
            <span className="lcd-sub-meta">
              {result.completedStations}개 역 완주
              {result.transfersUsed > 0 ? ` · 환승 ${result.transfersUsed}회` : ''}
            </span>
          </div>

          <div className="lcd-stats-grid" aria-label="경기 기록">
            <div className="lcd-stat-card">
              <span className="lcd-stat-label">운행 시간</span>
              <strong className="lcd-stat-value">{formatDuration(result.elapsedMs)}</strong>
            </div>
            <div className="lcd-stat-card">
              <span className="lcd-stat-label">평균 타수</span>
              <strong className="lcd-stat-value">
                {result.cpm} <small>타/분</small>
              </strong>
            </div>
            <div className="lcd-stat-card">
              <span className="lcd-stat-label">정확도</span>
              <strong className="lcd-stat-value">
                {result.accuracy} <small>%</small>
              </strong>
            </div>
          </div>

          <div className="lcd-actions">
            <button type="button" className="lcd-btn-retry" onClick={onRetry}>
              <RotateCcw size={18} aria-hidden="true" />
              <span>다시 운행하기</span>
            </button>
            <button type="button" className="lcd-btn-setup" onClick={onBackToSetup}>
              <SlidersHorizontal size={18} aria-hidden="true" />
              <span>노선 다시 선택</span>
            </button>
            <button type="button" className="lcd-btn-home" onClick={onGoHome}>
              <Home size={18} aria-hidden="true" />
              <span>시작 화면으로</span>
            </button>
          </div>
        </article>
      </main>
    </div>
  );
};
