import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  CarFront,
  Cookie,
  MapPin,
  Mountain,
  SlidersHorizontal,
  Store,
  TrainFront,
  Trophy,
  X,
} from 'lucide-react';
import {
  HIGHWAY_COURSE,
  MARKET_COURSE,
  MOUNTAIN_COURSE,
  type ExploreTopicCourse,
} from '../data/exploreTopics';
import {
  SNACK_TOPIC,
  type TopicCourse,
  type TypingTopic,
} from '../data/typingTopics';
import type { AuthUser } from '../types/metro';
import { TopAppBar } from './TopAppBar';

type CoursePickerKind = 'snack';

interface SingleModeSelectScreenProps {
  user: AuthUser | null;
  userLevel: number;
  onSelectMetro: () => void;
  onSelectCompany: () => void;
  onSelectPlace: () => void;
  onSelectExploreCourse: (course: ExploreTopicCourse) => void;
  onSelectTopicCourse: (topic: TypingTopic, course: TopicCourse) => void;
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onOpenRecords: () => void;
  onShowToast: (msg: string) => void;
}

export const SingleModeSelectScreen: React.FC<SingleModeSelectScreenProps> = ({
  user,
  userLevel,
  onSelectMetro,
  onSelectCompany,
  onSelectPlace,
  onSelectExploreCourse,
  onSelectTopicCourse,
  onBack,
  onOpenAuth,
  onOpenSettings,
  onOpenRecords,
  onShowToast,
}) => {
  const [activePicker, setActivePicker] = useState<CoursePickerKind | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activePicker !== null && !dialog.open) {
      dialog.showModal();
    } else if (activePicker === null && dialog.open) {
      dialog.close();
    }
  }, [activePicker]);

  const activeTopic: TypingTopic | null =
    activePicker === 'snack' ? SNACK_TOPIC : null;

  const pickerTitle = activeTopic ? `${activeTopic.title} 코스 선택` : '';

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
        {/* Metro Typing preserved as a sleek full-width banner above the 6-card grid */}
        <button
          type="button"
          className="mode-card mode-metro-strip"
          onClick={onSelectMetro}
        >
          <span className="mode-metro-strip-left">
            <span className="mode-icon-box icon-metro" aria-hidden="true">
              <TrainFront size={34} strokeWidth={2.2} />
            </span>
            <span className="mode-metro-strip-text">
              <strong className="mode-title">메트로 타이핑</strong>
              <span className="mode-subtitle">서울 1~9호선 지하철역 이름 입력</span>
            </span>
          </span>
          <span className="mode-badge-new mode-badge-inline">NEW</span>
        </button>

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
            onClick={() => setActivePicker('snack')}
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

      {/* Shared Course Picker Dialog (Snack) */}
      <dialog
        ref={dialogRef}
        className="metro-dialog more-modes-dialog"
        aria-labelledby="course-picker-title"
        onClose={() => setActivePicker(null)}
        onPointerDown={(e) => {
          const dialog = dialogRef.current;
          if (!dialog) return;
          const r = dialog.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
            setActivePicker(null);
          }
        }}
      >
        <div className="dialog-header">
          <h1 id="course-picker-title" className="dialog-title">
            {pickerTitle}
          </h1>
          <button
            type="button"
            className="dialog-close-btn"
            aria-label="닫기"
            onClick={() => setActivePicker(null)}
          >
            <X size={20} />
          </button>
        </div>
        <div className="dialog-body more-modes-list">
          {activeTopic &&
            activeTopic.courses.map((course) => (
              <button
                key={course.id}
                type="button"
                className="mode-card-btn topic-course-btn"
                style={{ '--topic-accent': course.color } as React.CSSProperties}
                onClick={() => {
                  setActivePicker(null);
                  onSelectTopicCourse(activeTopic, course);
                }}
              >
                <span
                  className="topic-course-badge"
                  style={{ background: course.color }}
                  aria-hidden="true"
                >
                  {course.badge}
                </span>
                <div>
                  <strong>{course.name}</strong>
                  <p>{course.subtitle}</p>
                </div>
              </button>
            ))}
        </div>
      </dialog>
    </div>
  );
};
