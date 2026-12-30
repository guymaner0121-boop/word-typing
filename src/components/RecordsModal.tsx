import React, { useEffect, useRef } from 'react';
import { Trash2, Trophy, X } from 'lucide-react';
import type { RunResult } from '../types/metro';
import { formatDuration } from '../utils/storage';
import { RouteBadge } from './RouteBadge';

interface RecordsModalProps {
  open: boolean;
  records: RunResult[];
  onClear: () => void;
  onClose: () => void;
}

const MODE_LABELS: Record<string, string> = {
  normal: '일반 모드',
  timeattack: '타임어택',
  announcement: '안내방송',
  chase: '추격 모드',
  memory: '암기 모드',
  infinite: '무한 모드',
  english: '영어 모드',
};

export const RecordsModal: React.FC<RecordsModalProps> = ({
  open,
  records,
  onClear,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleBackdropPointerDown = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const r = dialog.getBoundingClientRect();
    const outside =
      e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (outside) onClose();
  };

  const bestCpm = records.reduce((max, r) => Math.max(max, r.cpm), 0);
  const totalStations = records.reduce((sum, r) => sum + r.completedStations, 0);

  return (
    <dialog
      ref={dialogRef}
      className="metro-dialog records-dialog"
      aria-labelledby="records-dialog-title"
      onClose={onClose}
      onPointerDown={handleBackdropPointerDown}
    >
      <div className="dialog-header">
        <div className="dialog-title-row">
          <Trophy size={20} className="accent-gold" aria-hidden="true" />
          <h1 id="records-dialog-title" className="dialog-title">
            운행 기록
          </h1>
        </div>
        <button type="button" className="dialog-close-btn" aria-label="운행 기록 닫기" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <div className="records-summary-strip">
        <div className="record-kpi">
          <span className="record-kpi-label">총 운행</span>
          <strong className="record-kpi-val">{records.length}회</strong>
        </div>
        <div className="record-kpi">
          <span className="record-kpi-label">누적 정차역</span>
          <strong className="record-kpi-val">{totalStations}개 역</strong>
        </div>
        <div className="record-kpi">
          <span className="record-kpi-label">최고 평균 타수</span>
          <strong className="record-kpi-val">{bestCpm} 타/분</strong>
        </div>
      </div>

      <div className="dialog-body records-list-wrap">
        {records.length === 0 ? (
          <div className="empty-records">
            <p>아직 저장된 운행 기록이 없습니다.</p>
            <p className="empty-sub">서울 1~9호선 중 원하는 노선으로 첫 운행을 시작해 보세요!</p>
          </div>
        ) : (
          <ul className="records-list">
            {records.map((rec, idx) => (
              <li key={`${rec.timestamp}-${idx}`} className="record-item">
                <div className="record-item-left">
                  <RouteBadge badgeText={rec.lineBadge} color={rec.lineColor} size={30} />
                  <div>
                    <div className="record-route-title">
                      {rec.lineName} · {rec.startStation} → {rec.finalStation}
                    </div>
                    <div className="record-route-meta">
                      {rec.directionLabel} · {rec.playMode === 'quiz' ? '퀴즈' : MODE_LABELS[rec.runMode] ?? rec.runMode} ·{' '}
                      {rec.completedStations}개 역
                    </div>
                  </div>
                </div>
                <div className="record-item-stats">
                  <span className="record-stat-strong">{rec.cpm} 타/분</span>
                  <span>{rec.accuracy}%</span>
                  <span className="record-stat-time">{formatDuration(rec.elapsedMs)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="dialog-footer records-footer">
        {records.length > 0 && (
          <button type="button" className="btn-danger-ghost" onClick={onClear}>
            <Trash2 size={15} aria-hidden="true" />
            <span>기록 초기화</span>
          </button>
        )}
        <button type="button" className="btn-primary-solid" onClick={onClose}>
          닫기
        </button>
      </div>
    </dialog>
  );
};
