import { useEffect, useRef, useState } from 'react';
import { playCarromStrikeSound } from '../../systems/audio';
import {
  AI_BASELINE_Y,
  BOARD_MARGIN,
  BOARD_SIZE,
  PLAYER_BASELINE_Y,
  POCKETS,
  POCKET_RADIUS,
} from '../../systems/carromPhysics';
import { useMultiplayer } from '../../state/multiplayerStore';

export function SharedCarromModal() {
  const {
    room,
    localPlayerId,
    isSharedCarromOpen,
    closeSharedCarrom,
    joinCarromSeat,
    leaveCarromSeat,
    updateCarromAim,
    shootCarrom,
    resetSharedCarrom,
  } = useMultiplayer();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [localStrikerX, setLocalStrikerX] = useState(BOARD_SIZE / 2);
  const [localAimAngle, setLocalAimAngle] = useState(-Math.PI / 2);
  const [localPower, setLocalPower] = useState(65);

  const carrom = room?.carrom ?? null;
  const mySeatIdx = carrom && localPlayerId ? carrom.seatPlayerIds.indexOf(localPlayerId) : -1;
  const isMyTurn = Boolean(
    carrom &&
      carrom.status === 'playing' &&
      !carrom.isMoving &&
      mySeatIdx !== -1 &&
      carrom.turnIndex === mySeatIdx,
  );

  // Sync default aim direction when turn switches to local player
  useEffect(() => {
    if (!isSharedCarromOpen || !carrom || mySeatIdx === -1) return;
    if (carrom.turnIndex === mySeatIdx && !carrom.isMoving) {
      setLocalStrikerX(carrom.strikerX);
      setLocalAimAngle(mySeatIdx === 0 ? -Math.PI / 2 : Math.PI / 2);
      setLocalPower(carrom.power);
    }
  }, [isSharedCarromOpen, carrom?.turnIndex, carrom?.isMoving, mySeatIdx]);

  // Redraw server-authoritative board state
  useEffect(() => {
    if (!isSharedCarromOpen || !carrom) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#1d1d20';
    ctx.fillRect(0, 0, BOARD_SIZE, BOARD_SIZE);

    ctx.fillStyle = '#ebd7b2';
    ctx.fillRect(
      BOARD_MARGIN,
      BOARD_MARGIN,
      BOARD_SIZE - BOARD_MARGIN * 2,
      BOARD_SIZE - BOARD_MARGIN * 2,
    );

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

    ctx.strokeStyle = '#c9332b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(BOARD_SIZE / 2, BOARD_SIZE / 2, 52, 0, Math.PI * 2);
    ctx.stroke();

    for (const pk of POCKETS) {
      ctx.fillStyle = '#141416';
      ctx.beginPath();
      ctx.arc(pk.x, pk.y, POCKET_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw pieces from authoritative server state
    for (const p of carrom.pieces) {
      if (p.pocketed) continue;
      const drawX = isMyTurn && p.kind === 'striker' ? localStrikerX : p.x;
      const drawY =
        isMyTurn && p.kind === 'striker'
          ? mySeatIdx === 0
            ? PLAYER_BASELINE_Y
            : AI_BASELINE_Y
          : p.y;

      ctx.beginPath();
      ctx.arc(drawX, drawY, p.radius, 0, Math.PI * 2);
      if (p.kind === 'white') ctx.fillStyle = '#f8f2df';
      else if (p.kind === 'black') ctx.fillStyle = '#25262b';
      else if (p.kind === 'queen') ctx.fillStyle = '#d12c47';
      else ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = p.kind === 'striker' ? '#fff7d6' : '#18181a';
      ctx.stroke();
    }

    // Aim line for active seat
    if (carrom.status === 'playing' && !carrom.isMoving) {
      const activeStrikerX = isMyTurn ? localStrikerX : carrom.strikerX;
      const activeAngle = isMyTurn ? localAimAngle : carrom.aimAngle;
      const activePower = isMyTurn ? localPower : carrom.power;
      const baselineY = carrom.turnIndex === 0 ? PLAYER_BASELINE_Y : AI_BASELINE_Y;
      const len = 36 + (activePower / 100) * 85;
      ctx.strokeStyle = isMyTurn ? 'rgba(45, 138, 78, 0.9)' : 'rgba(201, 93, 55, 0.6)';
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(activeStrikerX, baselineY);
      ctx.lineTo(
        activeStrikerX + Math.cos(activeAngle) * len,
        baselineY + Math.sin(activeAngle) * len,
      );
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [isSharedCarromOpen, carrom, isMyTurn, localStrikerX, localAimAngle, localPower, mySeatIdx]);

  if (!isSharedCarromOpen || !room || !carrom) return null;

  const seat0Name =
    (carrom.seatPlayerIds[0]
      ? room.players.find((p) => p.id === carrom.seatPlayerIds[0])?.name
      : null) ?? 'Open Seat 1';
  const seat1Name =
    (carrom.seatPlayerIds[1]
      ? room.players.find((p) => p.id === carrom.seatPlayerIds[1])?.name
      : null) ?? 'Open Seat 2';

  const fireShot = () => {
    if (!isMyTurn) return;
    playCarromStrikeSound(localPower / 100);
    shootCarrom(localStrikerX, localAimAngle, localPower);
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
        zIndex: 52,
      }}
    >
      <div
        role="dialog"
        aria-label="Shared Multiplayer Carrom"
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
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--accent-gold)' }}>
              🎯 Shared Vayanashala Carrom (Server Sync)
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {seat0Name} (White): <strong>{carrom.scores[0]}</strong> · {seat1Name} (Black):{' '}
              <strong>{carrom.scores[1]}</strong>
            </div>
          </div>
          <button
            type="button"
            onClick={closeSharedCarrom}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: 'var(--text-main)',
              borderRadius: 8,
              padding: '5px 11px',
              fontSize: 12,
            }}
          >
            Close [Esc]
          </button>
        </div>

        <div
          style={{
            width: '100%',
            background: 'rgba(255,255,255,0.05)',
            borderRadius: 8,
            padding: '7px 12px',
            fontSize: 12,
            color: '#f6f3e8',
            textAlign: 'center',
            fontWeight: 600,
          }}
        >
          {carrom.statusText}
        </div>

        <canvas
          ref={canvasRef}
          width={BOARD_SIZE}
          height={BOARD_SIZE}
          onClick={(e) => {
            if (!isMyTurn) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const px = ((e.clientX - rect.left) / rect.width) * BOARD_SIZE;
            const py = ((e.clientY - rect.top) / rect.height) * BOARD_SIZE;
            const by = mySeatIdx === 0 ? PLAYER_BASELINE_Y : AI_BASELINE_Y;
            const angle = Math.atan2(py - by, px - localStrikerX);
            setLocalAimAngle(angle);
            updateCarromAim(localStrikerX, angle, localPower);
          }}
          style={{
            width: 'min(82vw, 360px, 50vh)',
            height: 'min(82vw, 360px, 50vh)',
            borderRadius: 8,
            cursor: isMyTurn ? 'crosshair' : 'default',
            boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
          }}
        />

        {mySeatIdx === -1 ? (
          <button
            type="button"
            onClick={joinCarromSeat}
            style={{
              width: '100%',
              background: '#2d8a4e',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              padding: '10px 14px',
              fontSize: 13,
              fontWeight: 800,
            }}
          >
            Sit at Carrom Table
          </button>
        ) : (
          <>
            <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Striker Slide
                <input
                  type="range"
                  min={96}
                  max={BOARD_SIZE - 96}
                  disabled={!isMyTurn}
                  value={localStrikerX}
                  onChange={(e) => {
                    const sx = Number(e.target.value);
                    setLocalStrikerX(sx);
                    updateCarromAim(sx, localAimAngle, localPower);
                  }}
                  style={{ width: '100%', accentColor: '#f5b942' }}
                />
              </label>
              <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Aim Angle
                <input
                  type="range"
                  min={mySeatIdx === 0 ? -Math.PI + 0.15 : 0.15}
                  max={mySeatIdx === 0 ? -0.15 : Math.PI - 0.15}
                  step={0.05}
                  disabled={!isMyTurn}
                  value={localAimAngle}
                  onChange={(e) => {
                    const ang = Number(e.target.value);
                    setLocalAimAngle(ang);
                    updateCarromAim(localStrikerX, ang, localPower);
                  }}
                  style={{ width: '100%', accentColor: '#f5b942' }}
                />
              </label>
              <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Power ({localPower}%)
                <input
                  type="range"
                  min={20}
                  max={100}
                  disabled={!isMyTurn}
                  value={localPower}
                  onChange={(e) => setLocalPower(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#f5b942' }}
                />
              </label>
            </div>

            <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 8 }}>
              <button
                type="button"
                disabled={!isMyTurn}
                onClick={fireShot}
                style={{
                  background: isMyTurn ? '#f5b942' : 'rgba(255,255,255,0.08)',
                  color: isMyTurn ? '#101613' : 'var(--text-muted)',
                  borderRadius: 10,
                  padding: '10px 14px',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                {isMyTurn ? '🎯 Shoot Striker' : 'Waiting for Opponent Turn…'}
              </button>
              <button
                type="button"
                onClick={resetSharedCarrom}
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: '#fff',
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontSize: 12,
                }}
              >
                ↻ Reset
              </button>
              <button
                type="button"
                onClick={leaveCarromSeat}
                style={{
                  background: 'rgba(201, 93, 55, 0.25)',
                  border: '1px solid rgba(201, 93, 55, 0.5)',
                  color: '#ffd6c7',
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontSize: 12,
                }}
              >
                Stand Up
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
