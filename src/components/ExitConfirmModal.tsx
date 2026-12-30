import React, { useEffect, useRef } from 'react';

interface ExitConfirmModalProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ExitConfirmModal: React.FC<ExitConfirmModalProps> = ({
  open,
  onConfirm,
  onCancel,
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

  return (
    <dialog
      ref={dialogRef}
      className="metro-dialog exit-confirm-dialog"
      aria-labelledby="exit-confirm-title"
      aria-describedby="exit-confirm-desc"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      onPointerDown={(e) => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
          onCancel();
        }
      }}
    >
      <div className="exit-confirm-body">
        <h2 id="exit-confirm-title" className="exit-confirm-title">
          정말 나갈까요?
        </h2>
        <p id="exit-confirm-desc" className="exit-confirm-desc">
          진행 중인 운행을 종료하고 이전 화면으로 돌아갑니다.
        </p>
        <div className="exit-confirm-actions">
          <button
            type="button"
            className="exit-btn-confirm"
            onClick={onConfirm}
            autoFocus
          >
            확인
          </button>
          <button
            type="button"
            className="exit-btn-cancel"
            onClick={onCancel}
          >
            취소
          </button>
        </div>
      </div>
    </dialog>
  );
};
