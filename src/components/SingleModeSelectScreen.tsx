import React from 'react';
import {
  Building2,
  CarFront,
  Cookie,
  MapPin,
  Mountain,
  SlidersHorizontal,
  Store,
  Trophy,
} from 'lucide-react';
import {
  HIGHWAY_COURSE,
  MARKET_COURSE,
  MOUNTAIN_COURSE,
  type ExploreTopicCourse,
} from '../data/exploreTopics';
import type { AuthUser } from '../types/metro';
import { TopAppBar } from './TopAppBar';

interface SingleModeSelectScreenProps {
  user: AuthUser | null;
  userLevel: number;
  onSelectMetro?: () => void;
  onSelectCompany: () => void;
  onSelectPlace: () => void;
  onSelectSnack: () => void;
  onSelectExploreCourse: (course: ExploreTopicCourse) => void;
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onOpenRecords: () => void;
  onShowToast: (msg: string) => void;
}

export const SingleModeSelectScreen: React.FC<SingleModeSelectScreenProps> = ({
  user,
  userLevel,
  onSelectCompany,
  onSelectPlace,
  onSelectSnack,
  onSelectExploreCourse,
  onBack,
  onOpenAuth,
  onOpenSettings,
  onOpenRecords,
  onShowToast,
}) => {
  return (
    <div className="mode-select-screen">
      <div className="setup-backdrop" aria-hidden="true" />

      <TopAppBar
        variant="subpage"
        title="싱글 플레이"
        user={user}
        userLevel={userLevel}
        onBack={onBack}
        onOpenAuth={onOpenAuth}
        onOpenSettings={onOpenSettings}
        onShowToast={onShowToast}
      />

      <main className="mode-select-main">
        {/* Symmetrical 6-card bento grid (Left: Mountain/Market/Highway, Right: Company/Snack/Hot Place) */}
        <div className="mode-bento-grid-6" role="list" aria-label="타이핑 주제 선택">
          {/* Left Top-Left: Mountain Typing */}
          <button
            type="button"
            role="listitem"
            className="mode-card mode-card-lt-sm1"
            onClick={() => onSelectExploreCourse(MOUNTAIN_COURSE)}
          >
            <span className="mode-badge-new">NEW</span>
            <span className="mode-icon-box icon-mountain" aria-hidden="true">
              <Mountain size={50} strokeWidth={2} />
            </span>
            <strong className="mode-title">마운틴 타이핑</strong>
            <span className="mode-subtitle">전국 국립공원 · 명산 투어</span>
          </button>

          {/* Left Top-Right: Market Typing */}
          <button
            type="button"
            role="listitem"
            className="mode-card mode-card-lt-sm2"
            onClick={() => onSelectExploreCourse(MARKET_COURSE)}
          >
            <span className="mode-badge-new">NEW</span>
            <span className="mode-icon-box icon-market" aria-hidden="true">
              <Store size={48} strokeWidth={2} />
            </span>
            <strong className="mode-title">마켓 타이핑</strong>
            <span className="mode-subtitle">전국 전통시장 먹거리 투어</span>
          </button>

          {/* Left Bottom-Wide: Highway Typing */}
          <button
            type="button"
            role="listitem"
            className="mode-card mode-card-lt-wide"
            onClick={() => onSelectExploreCourse(HIGHWAY_COURSE)}
          >
            <span className="mode-badge-new">NEW</span>
            <span className="mode-icon-box icon-highway" aria-hidden="true">
              <CarFront size={54} strokeWidth={2} />
            </span>
            <strong className="mode-title">고속도로 타이핑</strong>
            <span className="mode-subtitle">전국 고속도로 휴게소 지도 투어</span>
          </button>

          {/* Right Top-Wide: Company Typing */}
          <button
            type="button"
            role="listitem"
            className="mode-card mode-card-rt-wide"
            onClick={onSelectCompany}
          >
            <span className="mode-badge-new">NEW</span>
            <span className="mode-icon-box icon-company" aria-hidden="true">
              <Building2 size={54} strokeWidth={2} />
            </span>
            <strong className="mode-title">컴퍼니 타이핑</strong>
            <span className="mode-subtitle">전국 회사 이름 · 본사 위치 지도 투어</span>
          </button>

          {/* Right Bottom-Left: Snack Typing */}
          <button
            type="button"
            role="listitem"
            className="mode-card mode-card-rt-sm1"
            onClick={onSelectSnack}
          >
            <span className="mode-badge-new">NEW</span>
            <span className="mode-icon-box icon-snack" aria-hidden="true">
              <Cookie size={48} strokeWidth={2} />
            </span>
            <strong className="mode-title">스낵 타이핑</strong>
            <span className="mode-subtitle">과자·초코·편의점 간식 입력</span>
          </button>

          {/* Right Bottom-Right: Hot Place Typing */}
          <button
            type="button"
            role="listitem"
            className="mode-card mode-card-rt-sm2"
            onClick={onSelectPlace}
          >
            <span className="mode-badge-new">NEW</span>
            <span className="mode-icon-box icon-landmark" aria-hidden="true">
              <MapPin size={48} strokeWidth={2.1} />
            </span>
            <strong className="mode-title">핫 플레이스 타이핑</strong>
            <span className="mode-subtitle">전국 명소 · 핫플 지도 투어</span>
          </button>
        </div>

        <div className="mode-footer-row">
          <button type="button" className="mode-footer-btn" onClick={onOpenRecords}>
            <Trophy size={18} aria-hidden="true" />
            <span>타이핑 기록</span>
          </button>
          <button type="button" className="mode-footer-btn" onClick={onOpenSettings}>
            <SlidersHorizontal size={18} aria-hidden="true" />
            <span>환경설정</span>
          </button>
        </div>
      </main>
    </div>
  );
};
