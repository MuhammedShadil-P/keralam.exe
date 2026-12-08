import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../state/gameStore';
import {
  playCarromClackSound,
  playCarromPocketSound,
  playCarromStrikeSound,
} from '../../systems/audio';
import {
  AI_BASELINE_Y,
  BOARD_MARGIN,
  BOARD_SIZE,
  computeAiStrike,
  createInitialCarromPieces,
  PLAYER_BASELINE_Y,
  POCKET_RADIUS,
  POCKETS,
  stepCarromPhysics,
  type CarromPiece,
} from '../../systems/carromPhysics';

type TurnOwner = 'player' | 'ai';
type MatchStatus = 'playing' | 'won' | 'lost';

export function CarromMiniGame() {
  const { state, closeMiniGame, completeCarromMiniGame } = useGameStore();
  const isOpen = state.activeMiniGame === 'carrom';

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const piecesRef = useRef<CarromPiece[]>(createInitialCarromPieces());
  const turnRef = useRef<TurnOwner>('player');
  const movingRef = useRef(false);
  const pocketedInShotRef = useRef<{ white: number; black: number; queen: boolean; striker: boolean }>({
    white: 0,
    black: 0,
    queen: false,
    striker: false,
  });

  const [turn, setTurn] = useState<TurnOwner>('player');
  const [isMoving, setIsMoving] = useState(false);
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [strikerX, setStrikerX] = useState(BOARD_SIZE / 2);
  const [aimAngle, setAimAngle] = useState(-Math.PI / 2);
  const [power, setPower] = useState(65);
  const [statusText, setStatusText] = useState(
    'Your turn (White Coins)! Slide striker, aim, and click Shoot or press [Space].',
  );
  const [matchStatus, setMatchStatus] = useState<MatchStatus>('playing');

  const strikerXRef = useRef(strikerX);
  strikerXRef.current = strikerX;
  const lastClackAtRef = useRef(0);
  const aimAngleRef = useRef(aimAngle);
  aimAngleRef.current = aimAngle;
  const powerRef = useRef(power);
  powerRef.current = power;
  const matchStatusRef = useRef(matchStatus);
  matchStatusRef.current = matchStatus;
  const completeCarromRef = useRef(completeCarromMiniGame);
  completeCarromRef.current = completeCarromMiniGame;

  const dragAimRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: BOARD_SIZE / 2,
    y: PLAYER_BASELINE_Y,
  });

  const resetMatch = useCallback(() => {
    piecesRef.current = createInitialCarromPieces();
    turnRef.current = 'player';
    movingRef.current = false;
    setTurn('player');
    setIsMoving(false);
    setPlayerScore(0);
    setAiScore(0);
    setStrikerX(BOARD_SIZE / 2);
    setAimAngle(-Math.PI / 2);
    setPower(65);
    setMatchStatus('playing');
    setStatusText('Your turn (White Coins)! Slide striker, aim, and click Shoot or press [Space].');
  }, []);

  useEffect(() => {
    if (isOpen) {
      resetMatch();
    }
  }, [isOpen, resetMatch]);

  const shootStriker = useCallback(
    (vx: number, vy: number) => {
      if (movingRef.current || matchStatusRef.current !== 'playing') return;
      const striker = piecesRef.current.find((p) => p.kind === 'striker');
      if (!striker) return;
      striker.pocketed = false;
      striker.vx = vx;
      striker.vy = vy;
      movingRef.current = true;
      setIsMoving(true);
      pocketedInShotRef.current = { white: 0, black: 0, queen: false, striker: false };
      playCarromStrikeSound(Math.min(1, Math.hypot(vx, vy) / 880));
    },
    [],
  );

  const firePlayerShot = useCallback(() => {
    if (turnRef.current !== 'player' || movingRef.current || matchStatus !== 'playing') return;
    const speed = 260 + (power / 100) * 620;
    shootStriker(Math.cos(aimAngle) * speed, Math.sin(aimAngle) * speed);
  }, [aimAngle, power, matchStatus, shootStriker]);

  // Keyboard support for Carrom (A/D slide striker, Q/E or Left/Right aim, W/S power, Space shoot, Esc close)
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        closeMiniGame();
        return;
      }
      if (turnRef.current !== 'player' || movingRef.current || matchStatus !== 'playing') return;

      if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        e.preventDefault();
        setStrikerX((x) => Math.max(96, x - 14));
      } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        e.preventDefault();
        setStrikerX((x) => Math.min(BOARD_SIZE - 96, x + 14));
      } else if (e.code === 'KeyQ') {
        setAimAngle((a) => Math.max(-Math.PI + 0.15, a - 0.1));
      } else if (e.code === 'KeyE') {
        setAimAngle((a) => Math.min(-0.15, a + 0.1));
      } else if (e.code === 'KeyW' || e.code === 'ArrowUp') {
        e.preventDefault();
        setPower((p) => Math.min(100, p + 8));
      } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        e.preventDefault();
        setPower((p) => Math.max(20, p - 8));
      } else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        firePlayerShot();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeMiniGame, firePlayerShot, matchStatus]);

  // Sync player striker position on baseline while aiming
  useEffect(() => {
    if (!isOpen || turn !== 'player' || movingRef.current) return;
    const striker = piecesRef.current.find((p) => p.kind === 'striker');
    if (striker) {
      striker.pocketed = false;
      striker.x = strikerX;
      striker.y = PLAYER_BASELINE_Y;
    }
  }, [isOpen, strikerX, turn]);

  // Main physics + render loop
  useEffect(() => {
    if (!isOpen) return;

    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(0.12, (now - lastTime) / 1000);
      lastTime = now;

      if (movingRef.current) {
        let remaining = elapsed;
        let lastAnyMoving = true;
        let stepMaxImpact = 0;
        let stepPocketedCount = 0;
        while (remaining > 0.0001) {
          const stepDt = Math.min(1 / 60, remaining);
          remaining -= stepDt;
          const res = stepCarromPhysics(piecesRef.current, stepDt);
          stepMaxImpact = Math.max(stepMaxImpact, res.maxCollisionSpeed);
          stepPocketedCount += res.pocketedThisStep.length;
          for (const kind of res.pocketedThisStep) {
            if (kind === 'white') pocketedInShotRef.current.white += 1;
            else if (kind === 'black') pocketedInShotRef.current.black += 1;
            else if (kind === 'queen') pocketedInShotRef.current.queen = true;
            else if (kind === 'striker') pocketedInShotRef.current.striker = true;
          }
          lastAnyMoving = res.anyMoving;
          if (!lastAnyMoving) break;
        }
        if (stepMaxImpact > 35 && now - lastClackAtRef.current >= 38) {
          lastClackAtRef.current = now;
          playCarromClackSound(Math.min(1, stepMaxImpact / 620));
        }
        if (stepPocketedCount > 0) {
          playCarromPocketSound();
        }

        if (!lastAnyMoving) {
          movingRef.current = false;
          setIsMoving(false);
          const summary = pocketedInShotRef.current;

          const pDelta = summary.white + (summary.queen && turnRef.current === 'player' ? 3 : 0);
          const aiDelta = summary.black + (summary.queen && turnRef.current === 'ai' ? 3 : 0);

          if (pDelta > 0) setPlayerScore((s) => s + pDelta);
          if (aiDelta > 0) setAiScore((s) => s + aiDelta);

          const remainingWhite = piecesRef.current.filter(
            (p) => !p.pocketed && p.kind === 'white',
          ).length;
          const remainingBlack = piecesRef.current.filter(
            (p) => !p.pocketed && p.kind === 'black',
          ).length;

          if (remainingWhite === 0) {
            setMatchStatus('won');
            setStatusText('You pocketed all White coins! Unniyettan bows in respect!');
            completeCarromRef.current();
          } else if (remainingBlack === 0) {
            setMatchStatus('lost');
            setStatusText('Unniyettan cleared the Black coins! Try a rematch.');
          } else {
            // Turn continuation check
            const currentTurn = turnRef.current;
            const keepTurn =
              !summary.striker &&
              ((currentTurn === 'player' && (summary.white > 0 || summary.queen)) ||
                (currentTurn === 'ai' && (summary.black > 0 || summary.queen)));

            const nextTurn: TurnOwner = keepTurn
              ? currentTurn
              : currentTurn === 'player'
                ? 'ai'
                : 'player';
            turnRef.current = nextTurn;
            setTurn(nextTurn);

            const striker = piecesRef.current.find((p) => p.kind === 'striker');
            if (striker) {
              striker.pocketed = false;
              striker.vx = 0;
              striker.vy = 0;
              striker.y = nextTurn === 'player' ? PLAYER_BASELINE_Y : AI_BASELINE_Y;
              if (nextTurn === 'player') {
                striker.x = strikerXRef.current;
              }
            }

            if (summary.striker) {
              setStatusText(
                nextTurn === 'ai'
                  ? 'Striker pocketed! Foul—Unniyettan takes a shot.'
                  : 'Unniyettan fouled! Your turn.',
              );
            } else if (nextTurn === 'ai') {
              setStatusText("Unniyettan's turn — calculating boric powder angles...");
            } else {
              setStatusText(
                keepTurn
                  ? 'Nice shot! Bonus turn—aim and shoot again!'
                  : 'Your turn (White Coins)!',
              );
            }
          }
        }
      }

      // Draw Carrom Board (inspired by Images 1 & 3)
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        // Matte black outer wooden frame
        ctx.fillStyle = '#1d1d20';
        ctx.fillRect(0, 0, BOARD_SIZE, BOARD_SIZE);

        // Cream/tan wooden playing surface
        ctx.fillStyle = '#ebd7b2';
        ctx.fillRect(
          BOARD_MARGIN,
          BOARD_MARGIN,
          BOARD_SIZE - BOARD_MARGIN * 2,
          BOARD_SIZE - BOARD_MARGIN * 2,
        );

        // Baselines & red end circles
        ctx.strokeStyle = '#2d2822';
        ctx.lineWidth = 2;
        for (const by of [AI_BASELINE_Y, PLAYER_BASELINE_Y]) {
          ctx.beginPath();
          ctx.moveTo(92, by - 10);
          ctx.lineTo(BOARD_SIZE - 92, by - 10);
          ctx.moveTo(92, by + 10);
          ctx.lineTo(BOARD_SIZE - 92, by + 10);
          ctx.stroke();

          for (const cx of [92, BOARD_SIZE - 92]) {
            ctx.fillStyle = '#c9332b';
            ctx.beginPath();
            ctx.arc(cx, by, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }

        // Center star circle
        ctx.strokeStyle = '#c9332b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(BOARD_SIZE / 2, BOARD_SIZE / 2, 52, 0, Math.PI * 2);
        ctx.stroke();

        // Corner pockets
        for (const pk of POCKETS) {
          ctx.fillStyle = '#141416';
          ctx.beginPath();
          ctx.arc(pk.x, pk.y, POCKET_RADIUS, 0, Math.PI * 2);
          ctx.fill();
        }

        // Aim guide line on player turn
        if (
          turnRef.current === 'player' &&
          !movingRef.current &&
          matchStatusRef.current === 'playing'
        ) {
          const striker = piecesRef.current.find((p) => p.kind === 'striker');
          if (striker && !striker.pocketed) {
            const curPower = powerRef.current;
            const curAngle = aimAngleRef.current;
            const guideLen = 50 + curPower * 1.1;
            ctx.save();
            ctx.setLineDash([6, 5]);
            ctx.strokeStyle = 'rgba(201, 51, 43, 0.85)';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(striker.x, striker.y);
            ctx.lineTo(
              striker.x + Math.cos(curAngle) * guideLen,
              striker.y + Math.sin(curAngle) * guideLen,
            );
            ctx.stroke();
            ctx.restore();
          }
        }

        // Pieces
        for (const p of piecesRef.current) {
          if (p.pocketed) continue;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          if (p.kind === 'white') {
            ctx.fillStyle = '#f8efd8';
            ctx.strokeStyle = '#9c8663';
          } else if (p.kind === 'black') {
            ctx.fillStyle = '#2d2b29';
            ctx.strokeStyle = '#111010';
          } else if (p.kind === 'queen') {
            ctx.fillStyle = '#c9332b';
            ctx.strokeStyle = '#751813';
          } else {
            ctx.fillStyle = '#fff9eb';
            ctx.strokeStyle = '#c9332b';
          }
          ctx.lineWidth = 2.2;
          ctx.fill();
          ctx.stroke();

          if (p.kind === 'striker') {
            ctx.fillStyle = '#c9332b';
            ctx.beginPath();
            ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen]);

  // AI turn trigger
  useEffect(() => {
    if (!isOpen || turn !== 'ai' || matchStatus !== 'playing') return;
    const timer = window.setTimeout(() => {
      if (turnRef.current !== 'ai' || movingRef.current || matchStatus !== 'playing') return;
      const aiShot = computeAiStrike(piecesRef.current);
      const striker = piecesRef.current.find((p) => p.kind === 'striker');
      if (striker) {
        striker.pocketed = false;
        striker.x = aiShot.strikerX;
        striker.y = AI_BASELINE_Y;
      }
      shootStriker(aiShot.vx, aiShot.vy);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [isOpen, turn, matchStatus, shootStriker]);

  if (!isOpen) return null;

  const getBoardCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * BOARD_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * BOARD_SIZE,
    };
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6, 10, 8, 0.78)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 35,
      }}
    >
      <div
        role="dialog"
        aria-label="Vayanashala Carrom Mini-Game"
        style={{
          background: 'rgba(17, 27, 21, 0.97)',
          border: '1px solid var(--panel-border)',
          borderRadius: 16,
          padding: 16,
          maxWidth: 540,
          width: '100%',
          maxHeight: 'calc(100vh - 24px)',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
        }}
      >
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--accent-gold)' }}>
              Vayanashala Carrom Challenge
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              You (White): <strong>{playerScore}</strong> vs Unniyettan (Black):{' '}
              <strong>{aiScore}</strong>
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
            }}
          >
            Leave Table [Esc]
          </button>
        </div>

        <div
          style={{
            width: '100%',
            background: 'rgba(255,255,255,0.05)',
            borderRadius: 8,
            padding: '7px 12px',
            fontSize: 13,
            color: matchStatus === 'won' ? '#7ee8a6' : '#f6f3e8',
            textAlign: 'center',
            fontWeight: 600,
          }}
        >
          {statusText}
        </div>

        <canvas
          ref={canvasRef}
          width={BOARD_SIZE}
          height={BOARD_SIZE}
          onMouseDown={(e) => {
            if (turn !== 'player' || movingRef.current || matchStatus !== 'playing') return;
            const pt = getBoardCoords(e);
            dragAimRef.current = { active: true, x: pt.x, y: pt.y };
            const dx = pt.x - strikerX;
            const dy = pt.y - PLAYER_BASELINE_Y;
            if (Math.hypot(dx, dy) > 12) {
              setAimAngle(Math.atan2(dy, dx));
            }
          }}
          onMouseMove={(e) => {
            if (!dragAimRef.current.active) return;
            const pt = getBoardCoords(e);
            const dx = pt.x - strikerX;
            const dy = pt.y - PLAYER_BASELINE_Y;
            if (Math.hypot(dx, dy) > 12) {
              setAimAngle(Math.atan2(dy, dx));
              setPower(Math.max(20, Math.min(100, Math.round(Math.hypot(dx, dy) * 0.65))));
            }
          }}
          onMouseUp={() => {
            dragAimRef.current.active = false;
          }}
          style={{
            width: 'min(82vw, 370px, 52vh)',
            height: 'min(82vw, 370px, 52vh)',
            borderRadius: 8,
            cursor: turn === 'player' && matchStatus === 'playing' ? 'crosshair' : 'default',
            boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
          }}
        />

        {/* Direct Aim/Slide/Power Sliders & Shoot Button */}
        <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Striker Slide [A / D]:
            <input
              type="range"
              min={96}
              max={BOARD_SIZE - 96}
              value={strikerX}
              disabled={turn !== 'player' || matchStatus !== 'playing'}
              onChange={(e) => setStrikerX(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#f5b942' }}
            />
          </label>
          <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Shot Power [W / S]: {power}%
            <input
              type="range"
              min={20}
              max={100}
              value={power}
              disabled={turn !== 'player' || matchStatus !== 'playing'}
              onChange={(e) => setPower(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#48c774' }}
            />
          </label>
        </div>

        <div style={{ width: '100%', display: 'flex', gap: 8 }}>
          {matchStatus === 'playing' ? (
            <button
              type="button"
              disabled={turn !== 'player' || isMoving}
              onClick={firePlayerShot}
              style={{
                flex: 1,
                background:
                  turn === 'player' && !isMoving ? 'var(--accent-gold)' : 'rgba(255,255,255,0.1)',
                color: turn === 'player' && !isMoving ? '#101613' : 'var(--text-muted)',
                border: 'none',
                borderRadius: 10,
                padding: '10px 16px',
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              {isMoving
                ? turn === 'player'
                  ? 'Striker Moving...'
                  : 'Unniyettan Shooting...'
                : turn === 'player'
                  ? 'Shoot Striker [Space]'
                  : "Unniyettan's Turn..."}
            </button>
          ) : (
            <button
              type="button"
              onClick={resetMatch}
              style={{
                flex: 1,
                background: 'var(--accent-gold)',
                color: '#101613',
                border: 'none',
                borderRadius: 10,
                padding: '10px 16px',
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              Play Rematch
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
