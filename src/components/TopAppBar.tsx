import React from 'react';
import {
  Bell,
  ChevronLeft,
  MessageCircle,
  Settings,
  User,
  Users,
} from 'lucide-react';

import type { AuthUser } from '../types/metro';

interface TopAppBarProps {
  variant: 'home' | 'subpage';
  title?: string;
  user: AuthUser | null;
  userLevel?: number;
  onBack?: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onOpenRecords?: () => void;
  onShowToast?: (message: string) => void;
  rightExtra?: React.ReactNode;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  variant,
  title,
  user,
  userLevel = 1,
  onBack,
  onOpenAuth,
  onOpenSettings,
  onShowToast,
  rightExtra,
}) => {
  const notifySoon = (feature: string) => {
    onShowToast?.(`${feature} 기능은 추후 업데이트 예정입니다.`);
  };

  return (
    <header className="metro-appbar">
      <div className="appbar-left">
        {variant === 'home' ? (
          <div className="brand-lockup">
            <img src="./favicon.svg" alt="" className="brand-icon" width={36} height={36} />
            <span className="brand-text">
              <span className="brand-metro">WORD</span>{' '}
              <span className="brand-typing">TYPING</span>
            </span>
          </div>
        ) : (
          <div className="subpage-title-group">
            <button type="button" className="back-btn" onClick={onBack}>
              <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
              <span>돌아가기</span>
            </button>
            {title && <h1 className="subpage-title">{title}</h1>}
          </div>
        )}
      </div>

      <div className="appbar-right">
        {rightExtra ? (
          rightExtra
        ) : (
          <div className="utility-bar" aria-label="계정 및 유틸리티">
            <button
              type="button"
              className={`profile-pill ${user ? 'profile-pill-signed' : ''}`}
              aria-label={user ? `${user.nickname} 계정 관리` : '로그인'}
              onClick={onOpenAuth}
            >
              {user ? (
                <>
                  <span
                    className={`profile-avatar profile-avatar-signed provider-bg-${user.provider}`}
                    aria-hidden="true"
                  >
                    {user.nickname.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="profile-signed-meta">
                    <span className="profile-label">{user.nickname}</span>
                    <span className="level-chip level-chip-sm">Lv.{userLevel}</span>
                  </span>
                </>
              ) : (
                <>
                  <span className="profile-avatar" aria-hidden="true">
                    <User size={18} />
                  </span>
                  <span className="profile-label">로그인</span>
                </>
              )}
            </button>

            <span className="utility-divider" aria-hidden="true" />

            <button
              type="button"
              className="icon-btn"
              aria-label="채팅"
              onClick={() => notifySoon('채팅')}
            >
              <MessageCircle size={20} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="소셜"
              onClick={() => notifySoon('소셜')}
            >
              <Users size={20} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="알림"
              onClick={() => notifySoon('알림')}
            >
              <Bell size={20} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="환경설정"
              onClick={onOpenSettings}
            >
              <Settings size={20} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
