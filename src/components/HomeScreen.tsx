import React from 'react';
import {
  Keyboard,
  MessageSquare,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import type { AuthUser } from '../types/metro';
import { TopAppBar } from './TopAppBar';

interface HomeScreenProps {
  user: AuthUser | null;
  userLevel: number;
  onStartSingle: () => void;
  onStartMulti: () => void;
  onStartPractice: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onOpenRecords: () => void;
  onShowToast: (message: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  user,
  userLevel,
  onStartSingle,
  onStartMulti,
  onStartPractice,
  onOpenAuth,
  onOpenSettings,
  onOpenRecords,
  onShowToast,
}) => {
  const notifySoon = (name: string) => {
    onShowToast(`${name} 기능은 추후 업데이트로 추가될 예정입니다.`);
  };

  return (
    <div className="home-screen">
      {/* Full-bleed 3D isometric clay diorama subway map background */}
      <div className="home-backdrop" aria-hidden="true" />
      <div className="home-scrim" aria-hidden="true" />

      <TopAppBar
        variant="home"
        user={user}
        userLevel={userLevel}
        onOpenAuth={onOpenAuth}
        onOpenSettings={onOpenSettings}
        onShowToast={onShowToast}
      />

      {/* Main left menu matching the reference screenshot (no right-side Instagram/promo card) */}
      <main className="home-main">
        <nav className="lobby-nav" aria-label="메인 게임 메뉴">
          <div className="lobby-primary-group">
            <button
              type="button"
              className="lobby-primary-item"
              onClick={onStartSingle}
            >
              <span className="lobby-icon-wrap" aria-hidden="true">
                <User size={24} strokeWidth={2.3} />
              </span>
              <span className="lobby-primary-label">싱글 플레이</span>
              <span className="lobby-pill pill-red">NEW</span>
            </button>

            <button
              type="button"
              className="lobby-primary-item"
              onClick={onStartMulti}
            >
              <span className="lobby-icon-wrap" aria-hidden="true">
                <Users size={24} strokeWidth={2.2} />
              </span>
              <span className="lobby-primary-label">멀티 플레이</span>
              <span className="lobby-pill pill-green">LIVE</span>
            </button>

            <button
              type="button"
              className="lobby-primary-item lobby-lounge-item"
              onClick={onStartPractice}
            >
              <span className="lobby-icon-wrap" aria-hidden="true">
                <Keyboard size={23} strokeWidth={2.2} />
              </span>
              <span className="lobby-lounge-label">기본 타자 연습</span>
              <span className="lobby-pill pill-green">기본</span>
            </button>
          </div>

          <div className="lobby-divider" role="separator" />

          <div className="lobby-secondary-group">
            <button
              type="button"
              className="lobby-secondary-item"
              onClick={() => notifySoon('크루')}
            >
              <Users size={19} aria-hidden="true" />
              <span>크루</span>
            </button>
            <button
              type="button"
              className="lobby-secondary-item"
              onClick={() => notifySoon('대합실')}
            >
              <MessageSquare size={19} aria-hidden="true" />
              <span>대합실</span>
            </button>
            <button
              type="button"
              className="lobby-secondary-item"
              onClick={onOpenRecords}
            >
              <Trophy size={19} aria-hidden="true" />
              <span>도전과제 · 기록</span>
            </button>
          </div>
        </nav>
      </main>

      <footer className="home-footer">
        <p className="footer-copy">
          Copyright © 2026 WordTyping. All rights reserved.
        </p>
        <div className="footer-links">
          <button type="button" onClick={() => onShowToast('서울 지하철 1~9호선 노선 데이터를 지원하며, 다양한 타이핑 주제가 순차 추가될 예정입니다.')}>
            라이선스
          </button>
          <button type="button" onClick={() => onShowToast('운행 기록과 환경설정은 브라우저에 안전하게 저장됩니다.')}>
            개인정보 처리방침
          </button>
          <button type="button" onClick={() => onShowToast('워드 타이핑 싱글 플레이 연습용 웹 앱입니다.')}>
            이용약관
          </button>
          <button type="button" onClick={() => onShowToast('추가 노선 및 기능 요청은 언제든 알려주세요.')}>
            문의하기
          </button>
        </div>
      </footer>
    </div>
  );
};
