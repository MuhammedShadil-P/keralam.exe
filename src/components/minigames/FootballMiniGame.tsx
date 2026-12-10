import { useCallback, useEffect, useRef, useState } from 'react';
import { playCarromClackSound, playPaChimeSound, playUiSound } from '../../systems/audio';
import { useGameStore } from '../../state/gameStore';

const TOTAL_KICKS = 5;
const GOAL_LEFT = 42;
const GOAL_RIGHT = 278;
const GOAL_TOP = 26;
const GOAL_BOTTOM = 114;

export function FootballMiniGame() {
  const { state, closeMiniGame, completeFootballMiniGame } = useGameStore();
  const isOpen = state.activeMiniGame === 'football';

  const [kickIndex, setKickIndex] = useState(1);
  const [goals, setGoals] = useState(0);
  const [aimPct, setAimPct] = useState(50);
  const [powerPct, setPowerPct] = useState(65);
  const [phase, setPhase] = useState<'aiming' | 'animating' | 'finished'>('aiming');
  const [keeperX, setKeeperX] = useState(160);
  const [ballPos, setBallPos] = useState({ x: 160, y: 190 });
  const [bannerText, setBannerText] = useState('Line up your Parambu Messi curve shot!');

  const aimRef = useRef(50);
  const powerRef = useRef(65);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setKickIndex(1);
    setGoals(0);
    setPhase('aiming');
    setKeeperX(160);
    setBallPos({ x: 160, y: 190 });
    setBannerText('Aim left/right & time the power meter! Press Space or click Shoot.');
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || phase !== 'aiming') return;
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const nextAim = 50 + Math.sin(t * 2.4) * 44;
      const nextPower = 55 + Math.cos(t * 3.1) * 40;
      aimRef.current = nextAim;
      powerRef.current = nextPower;
      setAimPct(nextAim);
      setPowerPct(nextPower);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, phase]);

  const takeKick = useCallback(() => {
    if (!isOpen || phase !== 'aiming') return;
    setPhase('animating');

    const aimVal = aimRef.current;
    const pwrVal = powerRef.current;
    const targetX = GOAL_LEFT + 14 + ((GOAL_RIGHT - GOAL_LEFT - 28) * aimVal) / 100;
    const targetY =
      pwrVal > 88
        ? GOAL_TOP + 6
        : GOAL_TOP + 22 + ((100 - pwrVal) / 100) * (GOAL_BOTTOM - GOAL_TOP - 32);

    // Keeper AI anticipates slightly toward center-biased corners
    const keeperChoice =
      Math.random() < 0.34 ? 160 : Math.random() < 0.5 ? GOAL_LEFT + 44 : GOAL_RIGHT - 44;
    setKeeperX(keeperChoice);
    setBallPos({ x: targetX, y: targetY });

    const caughtByKeeper = Math.abs(targetX - keeperChoice) < 34 && pwrVal < 82;
    const sailedOver = pwrVal > 93;
    const scored = !caughtByKeeper && !sailedOver;

    if (scored) {
      playPaChimeSound();
      setBannerText('GOOOAL! Unstoppable top-corner curl past the Sevens keeper!');
    } else {
      playCarromClackSound(0.75);
      setBannerText(
        sailedOver
          ? 'Oooh! Over the crossbar into the coconut fronds!'
          : 'Saved! Keeper dived right onto your shot!',
      );
    }

    const nextGoals = goals + (scored ? 1 : 0);
    setGoals(nextGoals);

    timerRef.current = window.setTimeout(() => {
      if (kickIndex >= TOTAL_KICKS) {
        setPhase('finished');
        playUiSound('confirm');
      } else {
        setKickIndex((k) => k + 1);
        setKeeperX(160);
        setBallPos({ x: 160, y: 190 });
        setPhase('aiming');
      }
    }, 1050);
  }, [goals, isOpen, kickIndex, phase]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (phase === 'aiming') {
          takeKick();
        } else if (phase === 'finished') {
          completeFootballMiniGame(goals, TOTAL_KICKS);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [completeFootballMiniGame, goals, isOpen, phase, takeKick]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-label="Kavala Football Penalty Shootout"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6, 12, 9, 0.72)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 45,
        padding: 16,
      }}
    >
      <div
        className="hud-panel"
        style={{
          width: 'min(94vw, 480px)',
          borderRadius: 18,
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--accent-gold)' }}>
              ⚽ Kavala Eleven Penalty Shootout
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Kick {kickIndex} / {TOTAL_KICKS} • Goals: <strong style={{ color: '#86efac' }}>{goals}</strong>
            </div>
          </div>
          <button
            type="button"
            onClick={closeMiniGame}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: 'var(--text-main)',
              borderRadius: 8,
              padding: '5px 11px',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Exit [Esc]
          </button>
        </div>

        {/* Pitch & Goal SVG */}
        <svg
          viewBox="0 0 320 210"
          style={{
            width: '100%',
            height: 210,
            borderRadius: 12,
            background: 'linear-gradient(180deg, #1b3d28 0%, #3d7533 48%, #548c3e 100%)',
            border: '1.5px solid rgba(255,255,255,0.2)',
          }}
        >
          {/* Goal Net */}
          <rect
            x={GOAL_LEFT}
            y={GOAL_TOP}
            width={GOAL_RIGHT - GOAL_LEFT}
            height={GOAL_BOTTOM - GOAL_TOP}
            fill="rgba(255,255,255,0.12)"
            stroke="#f7f7f2"
            strokeWidth={4}
            rx={3}
          />
          {/* Penalty Box Line */}
          <line x1={22} y1={GOAL_BOTTOM} x2={298} y2={GOAL_BOTTOM} stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
          {/* Diving Keeper */}
          <g transform={`translate(${keeperX}, ${GOAL_BOTTOM - 26})`}>
            <circle cx={0} cy={-16} r={9} fill="#f2c48d" />
            <rect x={-16} y={-6} width={32} height={24} rx={5} fill="#e04f3e" />
          </g>
          {/* Target Reticle while aiming */}
          {phase === 'aiming' && (
            <circle
              cx={GOAL_LEFT + 14 + ((GOAL_RIGHT - GOAL_LEFT - 28) * aimPct) / 100}
              cy={GOAL_TOP + 22 + ((100 - powerPct) / 100) * (GOAL_BOTTOM - GOAL_TOP - 32)}
              r={9}
              fill="none"
              stroke="#ffd56b"
              strokeWidth={2.5}
              strokeDasharray="3 2"
            />
          )}
          {/* Football */}
          <circle
            cx={ballPos.x}
            cy={ballPos.y}
            r={11}
            fill="#f7f7f2"
            stroke="#222"
            strokeWidth={2}
            style={{ transition: 'all 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
        </svg>

        <div
          style={{
            background: 'rgba(0,0,0,0.28)',
            borderRadius: 10,
            padding: '8px 12px',
            fontSize: 12.5,
            fontWeight: 600,
            color: '#f5e6ba',
            textAlign: 'center',
          }}
        >
          {bannerText}
        </div>

        {/* Live Aim & Power Gauges */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11.5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Curve Aim</span>
            <span className="mono">{Math.round(aimPct)}%</span>
          </div>
          <div style={{ height: 8, background: 'rgba(255,255,255,0.12)', borderRadius: 999, overflow: 'hidden' }}>
            <div
              style={{
                width: `${aimPct}%`,
                height: '100%',
                background: '#38bdf8',
              }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
            <span>Shot Power (Sweet Spot: 45–88%)</span>
            <span className="mono" style={{ color: powerPct > 92 ? '#ff8b6e' : '#86efac' }}>
              {Math.round(powerPct)}%
            </span>
          </div>
          <div style={{ height: 8, background: 'rgba(255,255,255,0.12)', borderRadius: 999, overflow: 'hidden' }}>
            <div
              style={{
                width: `${powerPct}%`,
                height: '100%',
                background: powerPct > 92 ? '#ef4444' : '#4ade80',
              }}
            />
          </div>
        </div>

        {phase === 'finished' ? (
          <button
            type="button"
            onClick={() => completeFootballMiniGame(goals, TOTAL_KICKS)}
            style={{
              background: 'linear-gradient(135deg, #2d8a4e, #1f6b3a)',
              border: '1.5px solid #86efac',
              color: '#fff',
              borderRadius: 10,
              padding: '10px 16px',
              fontSize: 14,
              fontWeight: 800,
            }}
          >
            Claim Reward ({goals}/{TOTAL_KICKS} Goals • +₹{20 + goals * 15})
          </button>
        ) : (
          <button
            type="button"
            disabled={phase !== 'aiming'}
            onClick={takeKick}
            style={{
              background:
                phase === 'aiming'
                  ? 'linear-gradient(135deg, #e09f3e, #b8731f)'
                  : 'rgba(255,255,255,0.1)',
              border: '1px solid #ffd56b',
              color: '#1b1408',
              borderRadius: 10,
              padding: '10px 16px',
              fontSize: 14,
              fontWeight: 800,
            }}
          >
            {phase === 'aiming' ? '⚡ Strike Penalty [Space]' : 'Ball In Flight...'}
          </button>
        )}
      </div>
    </div>
  );
}
