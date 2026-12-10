import { useState } from 'react';
import { MAX_SAVED_PHOTOS } from '../../data/homeDecor';
import { useGameStore } from '../../state/gameStore';
import type { PhotoFilter } from '../../types/game';

const FILTER_OPTIONS: readonly { readonly id: PhotoFilter; readonly label: string; readonly css: string }[] = [
  { id: 'classic', label: 'Classic', css: 'none' },
  { id: 'monsoon', label: 'Monsoon Kodak', css: 'contrast(1.12) saturate(1.22) hue-rotate(-6deg)' },
  { id: 'sepia', label: '1980s Sepia', css: 'sepia(0.78) contrast(1.08)' },
  { id: 'festival', label: 'Utsava Glow', css: 'saturate(1.38) brightness(1.06)' },
];

export function PhotoModeOverlay() {
  const { state, closePhotoMode, savePhoto, openPhone } = useGameStore();
  const [filter, setFilter] = useState<PhotoFilter>('classic');
  const [caption, setCaption] = useState('');
  const [flash, setFlash] = useState(false);

  if (!state.isPhotoModeOpen) return null;

  const activeFilterCss = FILTER_OPTIONS.find((f) => f.id === filter)?.css ?? 'none';

  const captureSnapshot = () => {
    const webglCanvas = document.querySelector('canvas');
    if (!(webglCanvas instanceof HTMLCanvasElement)) return;

    const targetW = 640;
    const targetH = Math.max(240, Math.round((webglCanvas.height / Math.max(1, webglCanvas.width)) * targetW));
    const offscreen = document.createElement('canvas');
    offscreen.width = targetW;
    offscreen.height = targetH;

    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    ctx.filter = activeFilterCss;
    ctx.drawImage(webglCanvas, 0, 0, targetW, targetH);
    ctx.filter = 'none';

    // Kerala stamp watermark in corner
    ctx.fillStyle = 'rgba(12, 20, 15, 0.72)';
    ctx.fillRect(10, targetH - 30, 230, 22);
    ctx.fillStyle = '#f5b942';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`KERALAM.EXE • DAY ${state.dayNumber} • ${state.currentZoneName.split(' (')[0]}`, 18, targetH - 15);

    const dataUrl = offscreen.toDataURL('image/jpeg', 0.8);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 180);
    savePhoto(dataUrl, filter, caption || `${state.currentZoneName.split(' (')[0]} Snapshot`);
    setCaption('');
  };

  return (
    <div
      role="dialog"
      aria-label="Kavala Camera Photo Mode"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 34,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 18,
      }}
    >
      {/* Viewfinder Frame Corners */}
      <div
        style={{
          position: 'fixed',
          inset: 14,
          border: '2px dashed rgba(245, 185, 66, 0.48)',
          borderRadius: 14,
          pointerEvents: 'none',
          background: flash ? 'rgba(255,255,255,0.6)' : 'transparent',
          transition: 'background 0.18s ease',
        }}
      />

      {/* Top Strip */}
      <div
        className="hud-panel"
        style={{
          pointerEvents: 'auto',
          alignSelf: 'center',
          borderRadius: 12,
          padding: '8px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <span style={{ fontWeight: 800, color: 'var(--accent-gold)', fontSize: 13 }}>
          📷 KAVALA PHOTO MODE
        </span>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Album: {state.photos.length}/{MAX_SAVED_PHOTOS} • {state.currentZoneName}
        </span>
        <button
          type="button"
          onClick={() => {
            closePhotoMode();
            openPhone('album');
          }}
          style={{
            background: 'rgba(59, 130, 246, 0.2)',
            border: '1px solid rgba(147, 197, 253, 0.5)',
            color: '#dbeafe',
            borderRadius: 7,
            padding: '4px 10px',
            fontSize: 11.5,
            fontWeight: 700,
          }}
        >
          View Album ({state.photos.length})
        </button>
        <button
          type="button"
          onClick={closePhotoMode}
          style={{
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.22)',
            color: '#fff',
            borderRadius: 7,
            padding: '4px 10px',
            fontSize: 11.5,
            fontWeight: 700,
          }}
        >
          Exit [K / Esc]
        </button>
      </div>

      {/* Bottom Controls */}
      <div
        className="hud-panel"
        style={{
          pointerEvents: 'auto',
          alignSelf: 'center',
          borderRadius: 14,
          padding: '10px 14px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', gap: 6 }}>
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              style={{
                background: filter === f.id ? 'rgba(245, 185, 66, 0.28)' : 'rgba(255,255,255,0.06)',
                border:
                  filter === f.id
                    ? '1px solid var(--accent-gold)'
                    : '1px solid rgba(255,255,255,0.18)',
                color: '#fff',
                borderRadius: 8,
                padding: '5px 9px',
                fontSize: 11.5,
                fontWeight: 700,
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={caption}
          maxLength={60}
          placeholder="Optional photo caption..."
          onChange={(e) => setCaption(e.target.value)}
          style={{
            background: 'rgba(0,0,0,0.35)',
            border: '1px solid rgba(255,255,255,0.2)',
            color: '#fff',
            borderRadius: 8,
            padding: '6px 10px',
            fontSize: 12,
            width: 190,
          }}
        />
        <button
          type="button"
          onClick={captureSnapshot}
          style={{
            background: 'linear-gradient(135deg, #2d8a4e, #1f6b3a)',
            border: '1.5px solid #86efac',
            color: '#fff',
            borderRadius: 9,
            padding: '7px 14px',
            fontSize: 13,
            fontWeight: 800,
          }}
        >
          📸 Snap Photo
        </button>
      </div>
    </div>
  );
}
