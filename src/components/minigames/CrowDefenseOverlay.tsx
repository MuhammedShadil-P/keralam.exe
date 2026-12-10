import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../state/gameStore';
import { useMultiplayer } from '../../state/multiplayerStore';

const TOTAL_WINDOW_SECONDS = 4.2;
const SWEET_MIN = 25;
const SWEET_MAX = 75;

export function CrowDefenseOverlay() {
  const { state, resolveCrowAttack } = useGameStore();
  const { isMultiplayerModalOpen, isSharedCarromOpen } = useMultiplayer();
  const isActive =
    state.crowAttackActive &&
    !state.isPaused &&
    !state.isMainMenuOpen &&
    !state.isContinuePromptOpen &&
    !state.isPhoneOpen &&
    !state.isMissionModalOpen &&
    state.activeShopId === null &&
    state.activeDialogueNodeId === null &&
    !state.isBlackboardOpen &&
    state.activeMiniGame === null &&
    !state.isPhotoModeOpen &&
    !state.isTutorialOpen &&
    !state.isCompletionOpen &&
    state.activeCinematic === null &&
    !isMultiplayerModalOpen &&
    !isSharedCarromOpen;

  const [cursorPct, setCursorPct] = useState(50);
  const [timeLeft, setTimeLeft] = useState(TOTAL_WINDOW_SECONDS);
  const cursorRef = useRef(50);
  const resolvedRef = useRef(false);

  const attemptShoo = useCallback(() => {
    if (!isActive || resolvedRef.current) return;
    resolvedRef.current = true;
    const hitSweetSpot = cursorRef.current >= SWEET_MIN && cursorRef.current <= SWEET_MAX;
    resolveCrowAttack(hitSweetSpot);
  }, [isActive, resolveCrowAttack]);

  useEffect(() => {
    if (!isActive) {
      resolvedRef.current = false;
      return;
    }
    resolvedRef.current = false;
    setTimeLeft(TOTAL_WINDOW_SECONDS);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'KeyF') {
        e.preventDefault();
        attemptShoo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, attemptShoo]);

  useEffect(() => {
    if (!isActive) return;

    let last = performance.now();
    let elapsed = 0;
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;

      // Smooth oscillating pointer across 0..100
      const pct = 50 + Math.sin(elapsed * 4.2) * 48;
      cursorRef.current = pct;
      setCursorPct(pct);

      const remaining = Math.max(0, TOTAL_WINDOW_SECONDS - elapsed);
      setTimeLeft(remaining);

      if (remaining <= 0 && !resolvedRef.current) {
        resolvedRef.current = true;
        resolveCrowAttack(false);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isActive, resolveCrowAttack]);

  if (!isActive) return null;

  return (
    <div
      role="dialog"
      aria-label="Crow Snack Defense"
      style={{
        position: 'fixed',
        top: 108,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'min(92vw, 440px)',
        background: 'rgba(20, 26, 22, 0.96)',
        border: '2px solid #ff9d3b',
        borderRadius: 16,
        padding: '14px 18px',
        boxShadow: '0 18px 44px rgba(0,0,0,0.6)',
        zIndex: 26,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 15, fontWeight: 800, color: '#ffd257' }}>
          🐦 കാക്ക വരുന്നു! Crow Swooping for Your Snacks!
        </div>
        <span className="mono" style={{ fontSize: 12, color: '#ff9d3b' }}>
          {timeLeft.toFixed(1)}s
        </span>
      </div>

      <div style={{ fontSize: 12, color: '#d0ddd4' }}>
        Press <strong>[F]</strong> or click below when the marker enters the green zone!
      </div>

      {/* Timing Bar */}
      <div
        style={{
          position: 'relative',
          height: 22,
          borderRadius: 999,
          background: 'rgba(255,255,255,0.1)',
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.2)',
        }}
      >
        {/* Green Sweet Spot */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${SWEET_MIN}%`,
            width: `${SWEET_MAX - SWEET_MIN}%`,
            background: 'rgba(72, 199, 116, 0.45)',
            borderLeft: '2px solid #5ce089',
            borderRight: '2px solid #5ce089',
          }}
        />
        {/* Moving Marker */}
        <div
          style={{
            position: 'absolute',
            top: 2,
            bottom: 2,
            left: `calc(${cursorPct}% - 5px)`,
            width: 10,
            borderRadius: 4,
            background: '#ffd257',
            boxShadow: '0 0 8px rgba(255, 210, 87, 0.9)',
          }}
        />
      </div>

      <button
        type="button"
        onClick={attemptShoo}
        style={{
          background: '#f5b942',
          color: '#101613',
          border: 'none',
          borderRadius: 10,
          padding: '9px 14px',
          fontSize: 14,
          fontWeight: 800,
        }}
      >
        🖐 Shoo Crow Away! [F]
      </button>
    </div>
  );
}
