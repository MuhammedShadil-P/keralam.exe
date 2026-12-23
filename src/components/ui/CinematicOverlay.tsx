import { useCallback, useEffect, useState } from 'react';
import { useGameStore } from '../../state/gameStore';
import { LIVE_CINEMATIC_CAMERA } from '../../systems/cinematicCamera';

export function CinematicOverlay() {
  const { state, dismissCinematic, applyDialogueAction } = useGameStore();
  const seq = state.activeCinematic;
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    setSlideIdx(0);
  }, [seq?.id]);

  const currentSlide = seq ? seq.slides[Math.min(slideIdx, seq.slides.length - 1)] : undefined;

  useEffect(() => {
    if (!seq || !currentSlide) {
      LIVE_CINEMATIC_CAMERA.active = false;
      LIVE_CINEMATIC_CAMERA.drift = [0, 0, 0];
      return;
    }
    LIVE_CINEMATIC_CAMERA.active = true;
    LIVE_CINEMATIC_CAMERA.pos = currentSlide.cameraPos;
    LIVE_CINEMATIC_CAMERA.lookAt = currentSlide.cameraLookAt;
    LIVE_CINEMATIC_CAMERA.drift = currentSlide.cameraDrift ?? [0, 0, 0];
    return () => {
      LIVE_CINEMATIC_CAMERA.active = false;
      LIVE_CINEMATIC_CAMERA.drift = [0, 0, 0];
    };
  }, [seq, currentSlide]);

  const advanceOrFinish = useCallback(() => {
    if (!seq) return;
    if (slideIdx + 1 < seq.slides.length) {
      setSlideIdx((prev) => prev + 1);
    } else {
      dismissCinematic();
    }
  }, [seq, slideIdx, dismissCinematic]);

  useEffect(() => {
    if (!seq) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        advanceOrFinish();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [seq, advanceOrFinish]);

  if (!seq || !currentSlide) return null;

  const isLast = slideIdx + 1 >= seq.slides.length;
  const isFlashback = Boolean(seq.isFlashback);

  return (
    <div
      role="dialog"
      aria-label={seq.heading}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 48,
        pointerEvents: 'auto',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: isFlashback
          ? 'radial-gradient(circle at center, rgba(138, 88, 28, 0.14) 36%, rgba(24, 13, 4, 0.72) 100%)'
          : 'transparent',
        backdropFilter: isFlashback ? 'sepia(0.68) contrast(1.08) saturate(0.84)' : 'none',
        borderLeft: isFlashback ? '12px dashed rgba(245, 185, 66, 0.28)' : 'none',
        borderRight: isFlashback ? '12px dashed rgba(245, 185, 66, 0.28)' : 'none',
        boxShadow: isFlashback ? 'inset 0 0 90px rgba(32, 16, 4, 0.85)' : 'none',
      }}
    >
      {/* Top Cinema Letterbox Bar */}
      <div
        style={{
          background: isFlashback
            ? 'linear-gradient(180deg, rgba(24, 14, 5, 0.96) 0%, rgba(24, 14, 5, 0.74) 100%)'
            : 'linear-gradient(180deg, rgba(4, 8, 6, 0.94) 0%, rgba(4, 8, 6, 0.65) 100%)',
          padding: '16px 28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: isFlashback
            ? '1.5px dashed rgba(245, 185, 66, 0.55)'
            : '1px solid rgba(245, 185, 66, 0.3)',
        }}
      >
        <div>
          <div
            className="mono"
            style={{ fontSize: 12, fontWeight: 800, color: 'var(--accent-gold)', letterSpacing: '0.1em' }}
          >
            {isFlashback ? `📼 ${seq.memoryYear ?? 'CHILDHOOD FLASHBACK'} • ` : ''}
            {seq.heading}
          </div>
          <div style={{ fontSize: 13, color: '#cfe7d6', marginTop: 2 }}>{seq.chapterTag}</div>
        </div>
        <button
          type="button"
          onClick={dismissCinematic}
          style={{
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.28)',
            color: '#fff',
            borderRadius: 8,
            padding: '7px 14px',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          ⏭ Skip Scene [Esc]
        </button>
      </div>

      {/* Bottom Subtitle & Story Card */}
      <div
        style={{
          background: 'linear-gradient(0deg, rgba(4, 8, 6, 0.96) 0%, rgba(4, 8, 6, 0.78) 100%)',
          padding: '22px 28px',
          borderTop: '1px solid rgba(245, 185, 66, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div
          key={`${seq.id}_${slideIdx}`}
          className="cinema-slide-in"
          style={{ maxWidth: 760, width: '100%', display: 'flex', flexDirection: 'column', gap: 6 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#86efac' }}>
              {currentSlide.speakerLabel ?? 'Vellimala'} • {currentSlide.title}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {seq.slides.map((s, idx) => (
                  <span
                    key={s.id}
                    style={{
                      width: idx === slideIdx ? 16 : 6,
                      height: 6,
                      borderRadius: 99,
                      background: idx === slideIdx ? '#f5b942' : 'rgba(255,255,255,0.28)',
                      transition: 'width 200ms ease, background 200ms ease',
                    }}
                  />
                ))}
              </div>
              <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {slideIdx + 1} / {seq.slides.length}
              </span>
            </div>
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#ffd56b', lineHeight: 1.45 }}>
            {currentSlide.malayalamLine}
          </div>
          <div style={{ fontSize: 14, color: '#eef4ef', lineHeight: 1.55 }}>
            {currentSlide.englishLine}
          </div>
          {currentSlide.choices && currentSlide.choices.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
              {isFlashback && (
                <div
                  className="mono"
                  style={{ fontSize: 10.5, fontWeight: 800, color: '#f5b942', letterSpacing: '0.08em' }}
                >
                  PLAYABLE MEMORY CHOICE — RECALL WHAT HAPPENED:
                </div>
              )}
              {currentSlide.choices.map((c, idx) => (
                <button
                  key={c.action}
                  type="button"
                  onClick={() => {
                    applyDialogueAction(c.action);
                    advanceOrFinish();
                  }}
                  style={{
                    textAlign: 'left',
                    background: 'rgba(245, 185, 66, 0.14)',
                    border: '1.5px solid rgba(245, 185, 66, 0.65)',
                    color: '#fff7e6',
                    borderRadius: 9,
                    padding: '9px 14px',
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  [{idx + 1}] {c.label}
                </button>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
              <button
                type="button"
                onClick={advanceOrFinish}
                style={{
                  background: 'linear-gradient(135deg, #2d8a4e, #1f6b3a)',
                  border: '1.5px solid #86efac',
                  color: '#fff',
                  borderRadius: 9,
                  padding: '8px 18px',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                {isLast ? 'Continue Adventure [Space]' : 'Next Beat [Space] →'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
