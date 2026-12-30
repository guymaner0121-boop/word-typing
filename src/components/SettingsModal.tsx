import React, { useEffect, useRef, useState } from 'react';
import { Map, Sliders, Volume2, X } from 'lucide-react';
import type { GameSettings } from '../types/metro';
import { soundEngine } from '../utils/sound';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  accentColor: string;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
}

type SettingsTab = 'general' | 'sound' | 'map';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  accentColor,
  onChange,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [tab, setTab] = useState<SettingsTab>('general');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Light dismiss fallback for browsers without native closedby="any"
  const handleBackdropPointerDown = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const r = dialog.getBoundingClientRect();
    const outside =
      e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (outside) {
      onClose();
    }
  };

  const patch = (partial: Partial<GameSettings>) => {
    onChange({ ...settings, ...partial });
  };

  return (
    <dialog
      ref={dialogRef}
      className="metro-dialog settings-dialog"
      aria-labelledby="settings-dialog-title"
      style={{ '--dialog-accent': accentColor } as React.CSSProperties}
      onClose={onClose}
      onPointerDown={handleBackdropPointerDown}
    >
      <div className="dialog-header">
        <h1 id="settings-dialog-title" className="dialog-title">
          환경설정
        </h1>
        <button type="button" className="dialog-close-btn" aria-label="환경설정 닫기" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <div className="dialog-tabs" role="tablist" aria-label="환경설정 분류">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'general'}
          className={`dialog-tab ${tab === 'general' ? 'active' : ''}`}
          onClick={() => setTab('general')}
        >
          <Sliders size={16} aria-hidden="true" />
          <span>일반</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'sound'}
          className={`dialog-tab ${tab === 'sound' ? 'active' : ''}`}
          onClick={() => setTab('sound')}
        >
          <Volume2 size={16} aria-hidden="true" />
          <span>사운드</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'map'}
          className={`dialog-tab ${tab === 'map' ? 'active' : ''}`}
          onClick={() => setTab('map')}
        >
          <Map size={16} aria-hidden="true" />
          <span>지도</span>
        </button>
      </div>

      <div className="dialog-body">
        {tab === 'general' && (
          <div className="settings-list">
            <div className="setting-row">
              <div>
                <div className="setting-label">지하철 이동 방식</div>
                <div className="setting-desc">역 이동 시 열차와 카메라의 움직임 스타일</div>
              </div>
              <div className="segmented-control">
                <button
                  type="button"
                  className={settings.trainMotion === 'classic' ? 'active' : ''}
                  onClick={() => patch({ trainMotion: 'classic' })}
                >
                  클래식
                </button>
                <button
                  type="button"
                  className={settings.trainMotion === 'dynamic' ? 'active' : ''}
                  onClick={() => patch({ trainMotion: 'dynamic' })}
                >
                  다이나믹
                </button>
              </div>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">다음 역 이동 방식</div>
                <div className="setting-desc">역 이름 완성 후 Space/Enter로 출발하거나 즉시 자동 이동</div>
              </div>
              <div className="segmented-control">
                <button
                  type="button"
                  className={settings.advanceMode === 'manual' ? 'active' : ''}
                  onClick={() => patch({ advanceMode: 'manual' })}
                >
                  직접 출발
                </button>
                <button
                  type="button"
                  className={settings.advanceMode === 'auto' ? 'active' : ''}
                  onClick={() => patch({ advanceMode: 'auto' })}
                >
                  자동 출발
                </button>
              </div>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">한글 입력 방식</div>
                <div className="setting-desc">물리 키보드 자판 배열 (영문 상태에서도 바로 입력 가능)</div>
              </div>
              <div className="segmented-control">
                <button
                  type="button"
                  className={settings.hangulLayout === '2beolsik' ? 'active' : ''}
                  onClick={() => patch({ hangulLayout: '2beolsik' })}
                >
                  두벌식
                </button>
                <button
                  type="button"
                  className={settings.hangulLayout === '3beolsik' ? 'active' : ''}
                  onClick={() => patch({ hangulLayout: '3beolsik' })}
                >
                  세벌식
                </button>
              </div>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">백스페이스 삭제 방식</div>
                <div className="setting-desc">오타 수정 시 삭제되는 단위 선택</div>
              </div>
              <div className="segmented-control">
                <button
                  type="button"
                  className={settings.backspaceMode === 'jamo' ? 'active' : ''}
                  onClick={() => patch({ backspaceMode: 'jamo' })}
                >
                  자모 단위
                </button>
                <button
                  type="button"
                  className={settings.backspaceMode === 'syllable' ? 'active' : ''}
                  onClick={() => patch({ backspaceMode: 'syllable' })}
                >
                  글자 단위
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'sound' && (
          <div className="settings-list">
            <div className="setting-slider-row">
              <div className="setting-slider-head">
                <label htmlFor="bgm-vol" className="setting-label">
                  배경음악
                </label>
                <span className="setting-value">{settings.bgmVolume}%</span>
              </div>
              <input
                id="bgm-vol"
                type="range"
                min={0}
                max={100}
                value={settings.bgmVolume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  patch({ bgmVolume: val });
                  soundEngine.updateBgmVolume(val);
                }}
              />
            </div>

            <div className="setting-slider-row">
              <div className="setting-slider-head">
                <label htmlFor="type-vol" className="setting-label">
                  타이핑 효과음
                </label>
                <span className="setting-value">{settings.typeSoundVolume}%</span>
              </div>
              <input
                id="type-vol"
                type="range"
                min={0}
                max={100}
                value={settings.typeSoundVolume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  patch({ typeSoundVolume: val });
                  soundEngine.playKeyClick(val);
                }}
              />
            </div>

            <div className="setting-slider-row">
              <div className="setting-slider-head">
                <label htmlFor="err-vol" className="setting-label">
                  오타 발생 효과음
                </label>
                <span className="setting-value">{settings.errorSoundVolume}%</span>
              </div>
              <input
                id="err-vol"
                type="range"
                min={0}
                max={100}
                value={settings.errorSoundVolume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  patch({ errorSoundVolume: val });
                  soundEngine.playError(val);
                }}
              />
            </div>
          </div>
        )}

        {tab === 'map' && (
          <div className="settings-list">
            <div className="setting-row">
              <div>
                <div className="setting-label">지도 테마</div>
                <div className="setting-desc">주행 화면 배경 지도 색상</div>
              </div>
              <div className="segmented-control">
                <button
                  type="button"
                  className={settings.mapTheme === 'light' ? 'active' : ''}
                  onClick={() => patch({ mapTheme: 'light' })}
                >
                  라이트
                </button>
                <button
                  type="button"
                  className={settings.mapTheme === 'dark' ? 'active' : ''}
                  onClick={() => patch({ mapTheme: 'dark' })}
                >
                  다크
                </button>
              </div>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">지도 시점</div>
                <div className="setting-desc">열차를 따라가거나 전체 노선 공중뷰로 보기</div>
              </div>
              <div className="segmented-control">
                <button
                  type="button"
                  className={settings.cameraMode === 'follow' ? 'active' : ''}
                  onClick={() => patch({ cameraMode: 'follow' })}
                >
                  따라가기
                </button>
                <button
                  type="button"
                  className={settings.cameraMode === 'overview' ? 'active' : ''}
                  onClick={() => patch({ cameraMode: 'overview' })}
                >
                  공중뷰
                </button>
              </div>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">기본 축척</div>
                <div className="setting-desc">운행 시작 시 지도의 기본 확대 배율</div>
              </div>
              <div className="segmented-control">
                <button
                  type="button"
                  className={settings.mapZoom <= 80 ? 'active' : ''}
                  onClick={() => patch({ mapZoom: 75 })}
                >
                  작게
                </button>
                <button
                  type="button"
                  className={settings.mapZoom > 80 && settings.mapZoom <= 115 ? 'active' : ''}
                  onClick={() => patch({ mapZoom: 100 })}
                >
                  보통
                </button>
                <button
                  type="button"
                  className={settings.mapZoom > 115 ? 'active' : ''}
                  onClick={() => patch({ mapZoom: 135 })}
                >
                  크게
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="dialog-footer">
        <button type="button" className="btn-primary-solid" onClick={onClose}>
          닫기
        </button>
      </div>
    </dialog>
  );
};
