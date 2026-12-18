import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useGameStore } from '../../state/gameStore';
import { useMultiplayer } from '../../state/multiplayerStore';
import { LIVE_TOUCH_INPUT } from '../../systems/touchInput';

export function MobileTouchControls() {
  const { state, openPhone, togglePaused, interactWith, toggleBicycle, openPhotoMode } = useGameStore();
  const { room, isMultiplayerModalOpen, isSharedCarromOpen, interactCoopParcel, openSharedCarrom } =
    useMultiplayer();

  const [isNarrowOrTouch, setIsNarrowOrTouch] = useState(false);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [sprintActive, setSprintActive] = useState(false);

  const joyCenterRef = useRef<{ x: number; y: number } | null>(null);
  const lookPrevRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const check = () => {
      const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
      setIsNarrowOrTouch(coarse || window.innerWidth < 960);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const mode = state.settings.touchControls ?? 'auto';
  const showUi =
    !state.isPaused &&
    !state.isMainMenuOpen &&
    !state.isContinuePromptOpen &&
    !isMultiplayerModalOpen &&
    !isSharedCarromOpen &&
    state.activeDialogueNodeId === null &&
    !state.isBlackboardOpen &&
    !state.isSittingAtBench &&
    state.activeMiniGame === null &&
    !state.isPhoneOpen &&
    !state.isMissionModalOpen &&
    state.activeShopId === null &&
    !state.isPhotoModeOpen &&
    !state.isTutorialOpen &&
    !state.isCompletionOpen &&
    state.activeCinematic === null;

  const visible = showUi && (mode === 'on' || (mode === 'auto' && isNarrowOrTouch));

  useEffect(() => {
    if (!visible) {
      LIVE_TOUCH_INPUT.moveX = 0;
      LIVE_TOUCH_INPUT.moveY = 0;
      LIVE_TOUCH_INPUT.lookDx = 0;
      LIVE_TOUCH_INPUT.lookDy = 0;
      LIVE_TOUCH_INPUT.sprint = false;
      LIVE_TOUCH_INPUT.jumpQueued = false;
      setKnobOffset({ x: 0, y: 0 });
    }
  }, [visible]);

  if (!visible) return null;

  const handleJoyDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joyCenterRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    updateJoy(e.clientX, e.clientY);
  };

  const updateJoy = (cx: number, cy: number) => {
    const center = joyCenterRef.current;
    if (!center) return;
    const maxR = 42;
    const dx = cx - center.x;
    const dy = cy - center.y;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(maxR, dist);
    const angle = Math.atan2(dy, dx);
    const nx = dist > 2 ? (Math.cos(angle) * clampedDist) / maxR : 0;
    const ny = dist > 2 ? (Math.sin(angle) * clampedDist) / maxR : 0;
    LIVE_TOUCH_INPUT.moveX = nx;
    LIVE_TOUCH_INPUT.moveY = -ny;
    setKnobOffset({ x: nx * maxR, y: ny * maxR });
  };

  const handleJoyUp = () => {
    joyCenterRef.current = null;
    LIVE_TOUCH_INPUT.moveX = 0;
    LIVE_TOUCH_INPUT.moveY = 0;
    setKnobOffset({ x: 0, y: 0 });
  };

  const handleLookDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    lookPrevRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleLookMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!lookPrevRef.current) return;
    LIVE_TOUCH_INPUT.lookDx += e.clientX - lookPrevRef.current.x;
    LIVE_TOUCH_INPUT.lookDy += e.clientY - lookPrevRef.current.y;
    lookPrevRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleLookUp = () => {
    lookPrevRef.current = null;
  };

  const triggerPrimaryInteract = () => {
    const target = state.nearbyInteractable;
    if (!target) return;
    if (target.kind === 'coop_parcel' || target.kind === 'coop_delivery') {
      interactCoopParcel();
    } else if (target.kind === 'carrom_board' && room) {
      openSharedCarrom();
    } else {
      interactWith(target);
    }
  };

  return (
    <div
      aria-label="Touch Controls Overlay"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 18,
      }}
    >
      {/* Right-Side Touch Camera Swipe Surface */}
      <div
        onPointerDown={handleLookDown}
        onPointerMove={handleLookMove}
        onPointerUp={handleLookUp}
        onPointerCancel={handleLookUp}
        style={{
          position: 'fixed',
          top: 90,
          right: 0,
          width: '42vw',
          bottom: 185,
          pointerEvents: 'auto',
          touchAction: 'none',
        }}
      />

      {/* Left Virtual Analog Thumbstick */}
      <div
        role="slider"
        aria-label="Virtual Movement Joystick"
        aria-valuetext={`${Math.round(knobOffset.x)}, ${Math.round(knobOffset.y)}`}
        onPointerDown={handleJoyDown}
        onPointerMove={(e) => {
          if (joyCenterRef.current) updateJoy(e.clientX, e.clientY);
        }}
        onPointerUp={handleJoyUp}
        onPointerCancel={handleJoyUp}
        style={{
          position: 'fixed',
          left: 24,
          bottom: 26,
          width: 112,
          height: 112,
          borderRadius: '50%',
          background: 'rgba(12, 22, 17, 0.55)',
          border: '2px solid rgba(245, 185, 66, 0.55)',
          backdropFilter: 'blur(4px)',
          pointerEvents: 'auto',
          touchAction: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: 'rgba(245, 185, 66, 0.85)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
        />
      </div>

      {/* Right Touch Action Cluster */}
      <div
        style={{
          position: 'fixed',
          right: 20,
          bottom: 24,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 56px)',
          gap: 8,
          pointerEvents: 'auto',
        }}
      >
        <button
          type="button"
          onClick={() => openPhone('menu')}
          style={{
            height: 48,
            borderRadius: 12,
            background: 'rgba(14, 24, 18, 0.85)',
            border: '1px solid rgba(245, 185, 66, 0.6)',
            color: '#ffd56b',
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          📱
        </button>
        <button
          type="button"
          onClick={openPhotoMode}
          style={{
            height: 48,
            borderRadius: 12,
            background: 'rgba(14, 24, 18, 0.85)',
            border: '1px solid rgba(255,255,255,0.28)',
            color: '#fde68a',
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          📷
        </button>
        <button
          type="button"
          onClick={togglePaused}
          style={{
            height: 48,
            borderRadius: 12,
            background: 'rgba(14, 24, 18, 0.85)',
            border: '1px solid rgba(255,255,255,0.28)',
            color: '#fff',
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          Menu
        </button>

        {state.worldMemory.hasBicycle ? (
          <button
            type="button"
            onClick={toggleBicycle}
            style={{
              height: 52,
              borderRadius: 12,
              background: state.isRidingBicycle ? 'rgba(45, 138, 78, 0.88)' : 'rgba(14, 24, 18, 0.85)',
              border: '1px solid rgba(134, 239, 172, 0.6)',
              color: '#ecfdf5',
              fontSize: 12,
              fontWeight: 800,
            }}
          >
            🚲
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              const next = !sprintActive;
              setSprintActive(next);
              LIVE_TOUCH_INPUT.sprint = next;
            }}
            style={{
              height: 52,
              borderRadius: 12,
              background: sprintActive ? 'rgba(245, 185, 66, 0.85)' : 'rgba(14, 24, 18, 0.85)',
              border: '1px solid rgba(245, 185, 66, 0.6)',
              color: sprintActive ? '#141008' : '#fde68a',
              fontSize: 11,
              fontWeight: 800,
            }}
          >
            Sprint
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            LIVE_TOUCH_INPUT.jumpQueued = true;
          }}
          style={{
            height: 52,
            borderRadius: 12,
            background: 'rgba(14, 24, 18, 0.85)',
            border: '1px solid rgba(147, 197, 253, 0.55)',
            color: '#dbeafe',
            fontSize: 11,
            fontWeight: 800,
          }}
        >
          Jump
        </button>

        <button
          type="button"
          disabled={!state.nearbyInteractable}
          onClick={triggerPrimaryInteract}
          style={{
            height: 52,
            borderRadius: 12,
            background: state.nearbyInteractable
              ? 'linear-gradient(135deg, #2d8a4e, #1f6b3a)'
              : 'rgba(14, 24, 18, 0.55)',
            border: state.nearbyInteractable
              ? '1.5px solid #86efac'
              : '1px solid rgba(255,255,255,0.16)',
            color: state.nearbyInteractable ? '#fff' : 'var(--text-muted)',
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          Act [E]
        </button>
      </div>
    </div>
  );
}
