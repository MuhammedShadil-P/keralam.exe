import { useEffect, useRef, useState } from 'react';
import { EAVESDROP_CONVERSATIONS } from '../../data/rumors';
import {
  CHAYA_PRICE,
  KATTAN_PRICE,
  SNACK_PARCEL_PRICE,
  useGameStore,
} from '../../state/gameStore';
import { isEventActive } from '../../systems/eventManager';

const NORMAL_EAVESDROP_HOLD_MS = 1100;
const POWERCUT_EAVESDROP_HOLD_MS = 550;

export function TeaBenchOverlay() {
  const {
    state,
    standUpFromBench,
    orderTea,
    payCreditTab,
    buySnackParcel,
    openShop,
    completeEavesdrop,
  } = useGameStore();
  const isPowerCut = isEventActive(state.eventManager, 'power_cut');
  const holdDurationMs = isPowerCut ? POWERCUT_EAVESDROP_HOLD_MS : NORMAL_EAVESDROP_HOLD_MS;
  const [holdProgress, setHoldProgress] = useState(0);
  const holdProgressRef = useRef(0);
  const isHoldingRef = useRef(false);
  const completedInHoldRef = useRef(false);

  const stopHolding = () => {
    isHoldingRef.current = false;
    completedInHoldRef.current = false;
    holdProgressRef.current = 0;
    setHoldProgress(0);
  };

  const isActive =
    state.isSittingAtBench &&
    !state.isPaused &&
    state.activeDialogueNodeId === null &&
    !state.isBlackboardOpen &&
    state.activeMiniGame === null &&
    !state.isPhoneOpen &&
    !state.isMissionModalOpen &&
    state.activeShopId === null;

  useEffect(() => {
    if (!isActive) {
      isHoldingRef.current = false;
      completedInHoldRef.current = false;
      holdProgressRef.current = 0;
      setHoldProgress(0);
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyH') {
        isHoldingRef.current = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyH') {
        isHoldingRef.current = false;
        completedInHoldRef.current = false;
        holdProgressRef.current = 0;
        setHoldProgress(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return;

    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;

      if (isHoldingRef.current && !completedInHoldRef.current) {
        const next = Math.min(1, holdProgressRef.current + dt / holdDurationMs);
        if (next >= 1) {
          completedInHoldRef.current = true;
          holdProgressRef.current = 0;
          setHoldProgress(0);
          completeEavesdrop();
        } else {
          holdProgressRef.current = next;
          setHoldProgress(next);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isActive, completeEavesdrop, holdDurationMs]);

  if (!isActive) return null;

  const creditOwed = state.wallet.outstandingCredit;

  return (
    <div
      style={{
        position: 'fixed',
        left: '50%',
        bottom: 22,
        transform: 'translateX(-50%)',
        width: 'min(94vw, 680px)',
        background: 'rgba(15, 25, 20, 0.95)',
        border: '1px solid var(--panel-border)',
        borderRadius: 16,
        padding: '16px 20px',
        boxShadow: '0 20px 50px rgba(0,0,0,0.58)',
        backdropFilter: 'blur(10px)',
        zIndex: 22,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-gold)' }}>
            Chandran&apos;s Tea Shop Bench
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Order tea or hold [H] to listen in on local gossip • Clues:{' '}
            {state.discoveredClueIds.length}/{EAVESDROP_CONVERSATIONS.length}
          </div>
        </div>
        <button
          type="button"
          onClick={standUpFromBench}
          style={{
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.2)',
            color: 'var(--text-main)',
            borderRadius: 8,
            padding: '6px 12px',
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          Stand Up [Space]
        </button>
      </div>

      {/* Order Tea / Kattan / Credit Buttons */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button
          type="button"
          onClick={() => orderTea('chaya', false)}
          style={{
            background: 'rgba(245, 185, 66, 0.16)',
            border: '1px solid rgba(245, 185, 66, 0.45)',
            color: 'var(--text-main)',
            borderRadius: 9,
            padding: '8px 12px',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          ☕ Order Chaya (₹{CHAYA_PRICE})
        </button>
        <button
          type="button"
          onClick={() => orderTea('kattan', false)}
          style={{
            background: 'rgba(201, 93, 55, 0.2)',
            border: '1px solid rgba(201, 93, 55, 0.48)',
            color: 'var(--text-main)',
            borderRadius: 9,
            padding: '8px 12px',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          🫖 Order Kattan (₹{KATTAN_PRICE})
        </button>
        <button
          type="button"
          onClick={() => orderTea('chaya', true)}
          style={{
            background: 'rgba(255, 255, 255, 0.06)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#ffd6a6',
            borderRadius: 9,
            padding: '8px 12px',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          📝 Put Tea on Credit (₹12 Pattu)
        </button>
        {creditOwed > 0 && (
          <button
            type="button"
            onClick={payCreditTab}
            style={{
              background: 'rgba(72, 199, 116, 0.18)',
              border: '1px solid rgba(72, 199, 116, 0.5)',
              color: '#bff5d1',
              borderRadius: 9,
              padding: '8px 12px',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            💸 Pay Credit Tab (₹{creditOwed})
          </button>
        )}
        <button
          type="button"
          onClick={buySnackParcel}
          style={{
            background: 'rgba(224, 154, 43, 0.18)',
            border: '1px solid rgba(224, 154, 43, 0.48)',
            color: '#ffe8b5',
            borderRadius: 9,
            padding: '8px 12px',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          🥡 Buy Snacks &amp; Fish Parcel (₹{SNACK_PARCEL_PRICE})
        </button>
        <button
          type="button"
          onClick={() => openShop('chaya_kada')}
          style={{
            background: 'rgba(126, 200, 227, 0.16)',
            border: '1px solid rgba(126, 200, 227, 0.45)',
            color: '#c9efff',
            borderRadius: 9,
            padding: '8px 12px',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          🛍 Open Chaya Kada Shop
        </button>
      </div>

      {/* Hold-to-Eavesdrop Button */}
      <button
        type="button"
        onMouseDown={() => {
          completedInHoldRef.current = false;
          holdProgressRef.current = 0;
          isHoldingRef.current = true;
        }}
        onMouseUp={stopHolding}
        onMouseLeave={stopHolding}
        onTouchStart={() => {
          completedInHoldRef.current = false;
          holdProgressRef.current = 0;
          isHoldingRef.current = true;
        }}
        onTouchEnd={stopHolding}
        style={{
          position: 'relative',
          overflow: 'hidden',
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid var(--accent-gold)',
          color: 'var(--text-main)',
          borderRadius: 10,
          padding: '10px 14px',
          fontSize: 14,
          fontWeight: 700,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: `${Math.round(holdProgress * 100)}%`,
            background: 'rgba(245, 185, 66, 0.35)',
            transition: 'width 40ms linear',
          }}
        />
        <span style={{ position: 'relative', zIndex: 1 }}>
          {isPowerCut
            ? '⚡ Hold [H] to Eavesdrop (2x Fast & Zero Gossip in Blackout!)'
            : '👂 Hold [H] or Hold Here to Eavesdrop Nearby Conversation'}
        </span>
      </button>

      {/* Overheard Conversation Output */}
      {state.lastEavesdrop && (
        <div
          style={{
            background: 'rgba(10, 17, 13, 0.9)',
            border: '1px solid rgba(72, 199, 116, 0.45)',
            borderRadius: 10,
            padding: '10px 14px',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: '#7ee8a6', marginBottom: 4 }}>
            Overheard: {state.lastEavesdrop.speakers}
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#fff6de', marginBottom: 4 }}>
            {state.lastEavesdrop.malayalamText}
          </div>
          <div style={{ fontSize: 13, color: '#c4d4c8', marginBottom: 6 }}>
            {state.lastEavesdrop.englishSubtitle}
          </div>
          <div style={{ fontSize: 12, color: 'var(--accent-gold)', fontWeight: 600 }}>
            Clue Logged: {state.lastEavesdrop.clueTitle}
          </div>
        </div>
      )}
    </div>
  );
}
