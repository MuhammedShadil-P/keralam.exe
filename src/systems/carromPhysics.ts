export type CarromPieceKind = 'white' | 'black' | 'queen' | 'striker';

export interface CarromPiece {
  readonly id: string;
  readonly kind: CarromPieceKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  readonly radius: number;
  pocketed: boolean;
}

export const BOARD_SIZE = 440;
export const BOARD_MARGIN = 28;
export const POCKET_RADIUS = 19;
export const COIN_RADIUS = 11.5;
export const STRIKER_RADIUS = 15;
export const PLAYER_BASELINE_Y = BOARD_SIZE - 78;
export const AI_BASELINE_Y = 78;

export const POCKETS: readonly { readonly x: number; readonly y: number }[] = [
  { x: BOARD_MARGIN + 10, y: BOARD_MARGIN + 10 },
  { x: BOARD_SIZE - BOARD_MARGIN - 10, y: BOARD_MARGIN + 10 },
  { x: BOARD_MARGIN + 10, y: BOARD_SIZE - BOARD_MARGIN - 10 },
  { x: BOARD_SIZE - BOARD_MARGIN - 10, y: BOARD_SIZE - BOARD_MARGIN - 10 },
];

export function createInitialCarromPieces(): CarromPiece[] {
  const cx = BOARD_SIZE / 2;
  const cy = BOARD_SIZE / 2;
  const pieces: CarromPiece[] = [
    {
      id: 'queen',
      kind: 'queen',
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      radius: COIN_RADIUS,
      pocketed: false,
    },
    {
      id: 'striker',
      kind: 'striker',
      x: cx,
      y: PLAYER_BASELINE_Y,
      vx: 0,
      vy: 0,
      radius: STRIKER_RADIUS,
      pocketed: false,
    },
  ];

  // Compact 10-coin ring (5 white player coins + 5 black AI coins) around the Queen
  const ringDist = COIN_RADIUS * 2.15;
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    pieces.push({
      id: `ring_${i}`,
      kind: i % 2 === 0 ? 'white' : 'black',
      x: cx + Math.cos(angle) * ringDist,
      y: cy + Math.sin(angle) * ringDist,
      vx: 0,
      vy: 0,
      radius: COIN_RADIUS,
      pocketed: false,
    });
  }

  const outerDist = COIN_RADIUS * 4.25;
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    pieces.push({
      id: `outer_${i}`,
      kind: i % 2 === 0 ? 'white' : 'black',
      x: cx + Math.cos(angle) * outerDist,
      y: cy + Math.sin(angle) * outerDist,
      vx: 0,
      vy: 0,
      radius: COIN_RADIUS,
      pocketed: false,
    });
  }

  return pieces;
}

export interface StepPhysicsResult {
  readonly anyMoving: boolean;
  readonly pocketedThisStep: readonly CarromPieceKind[];
  readonly maxCollisionSpeed: number;
}

/**
 * Advances 2D carrom physics by dt seconds with elastic circle collisions,
 * cushion bounces, sliding friction, and corner pocket detection.
 */
export function stepCarromPhysics(
  pieces: CarromPiece[],
  dtSeconds: number,
): StepPhysicsResult {
  const scale60 = dtSeconds * 60;
  const friction = Math.pow(0.968, scale60);
  const pocketedThisStep: CarromPieceKind[] = [];
  let maxCollisionSpeed = 0;

  // Move & bounce off board walls
  const minBound = BOARD_MARGIN;
  const maxBound = BOARD_SIZE - BOARD_MARGIN;

  for (const p of pieces) {
    if (p.pocketed) continue;

    p.x += p.vx * dtSeconds;
    p.y += p.vy * dtSeconds;
    p.vx *= friction;
    p.vy *= friction;

    if (Math.hypot(p.vx, p.vy) < 14) {
      p.vx = 0;
      p.vy = 0;
    }

    if (p.x - p.radius < minBound) {
      p.x = minBound + p.radius;
      maxCollisionSpeed = Math.max(maxCollisionSpeed, Math.abs(p.vx));
      p.vx = Math.abs(p.vx) * 0.84;
    } else if (p.x + p.radius > maxBound) {
      p.x = maxBound - p.radius;
      maxCollisionSpeed = Math.max(maxCollisionSpeed, Math.abs(p.vx));
      p.vx = -Math.abs(p.vx) * 0.84;
    }

    if (p.y - p.radius < minBound) {
      p.y = minBound + p.radius;
      maxCollisionSpeed = Math.max(maxCollisionSpeed, Math.abs(p.vy));
      p.vy = Math.abs(p.vy) * 0.84;
    } else if (p.y + p.radius > maxBound) {
      p.y = maxBound - p.radius;
      maxCollisionSpeed = Math.max(maxCollisionSpeed, Math.abs(p.vy));
      p.vy = -Math.abs(p.vy) * 0.84;
    }
  }

  // Elastic pairwise collisions
  for (let i = 0; i < pieces.length; i++) {
    const a = pieces[i]!;
    if (a.pocketed) continue;

    for (let j = i + 1; j < pieces.length; j++) {
      const b = pieces[j]!;
      if (b.pocketed) continue;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const minDist = a.radius + b.radius;
      const distSq = dx * dx + dy * dy;

      if (distSq >= minDist * minDist || distSq < 1e-6) continue;

      const dist = Math.sqrt(distSq);
      const nx = dx / dist;
      const ny = dy / dist;

      // Positional separation
      const overlap = (minDist - dist) * 0.5;
      a.x -= nx * overlap;
      a.y -= ny * overlap;
      b.x += nx * overlap;
      b.y += ny * overlap;

      // Relative velocity impulse (striker slightly heavier than coins)
      const massA = a.kind === 'striker' ? 1.8 : 1.0;
      const massB = b.kind === 'striker' ? 1.8 : 1.0;
      const rvx = b.vx - a.vx;
      const rvy = b.vy - a.vy;
      const velAlongNormal = rvx * nx + rvy * ny;

      if (velAlongNormal > 0) continue;

      maxCollisionSpeed = Math.max(maxCollisionSpeed, Math.abs(velAlongNormal));
      const restitution = 0.88;
      const impulse = (-(1 + restitution) * velAlongNormal) / (1 / massA + 1 / massB);

      a.vx -= (impulse / massA) * nx;
      a.vy -= (impulse / massA) * ny;
      b.vx += (impulse / massB) * nx;
      b.vy += (impulse / massB) * ny;
    }
  }

  // Pocket checks
  let anyMoving = false;
  for (const p of pieces) {
    if (p.pocketed) continue;
    for (const pocket of POCKETS) {
      if (Math.hypot(p.x - pocket.x, p.y - pocket.y) <= POCKET_RADIUS) {
        p.pocketed = true;
        p.vx = 0;
        p.vy = 0;
        pocketedThisStep.push(p.kind);
        break;
      }
    }
    if (!p.pocketed && (p.vx !== 0 || p.vy !== 0)) {
      anyMoving = true;
    }
  }

  return { anyMoving, pocketedThisStep, maxCollisionSpeed };
}

export function computeAiStrike(
  pieces: readonly CarromPiece[],
): { readonly strikerX: number; readonly vx: number; readonly vy: number } {
  const blackCoins = pieces.filter((p) => !p.pocketed && p.kind === 'black');
  const targets =
    blackCoins.length > 0
      ? blackCoins
      : pieces.filter((p) => !p.pocketed && p.kind === 'queen');

  const target = targets[0];
  if (!target) {
    return { strikerX: BOARD_SIZE / 2, vx: 0, vy: 450 };
  }

  // Pick nearest pocket to the chosen black coin for an authentic carrom cut shot
  let bestPocket = POCKETS[0]!;
  let bestDist = Infinity;
  for (const pk of POCKETS) {
    const d = Math.hypot(pk.x - target.x, pk.y - target.y);
    if (d < bestDist) {
      bestDist = d;
      bestPocket = pk;
    }
  }

  // Ghost-ball aim point behind the coin away from the pocket
  const toPocketDx = bestPocket.x - target.x;
  const toPocketDy = bestPocket.y - target.y;
  const norm = Math.max(1, Math.hypot(toPocketDx, toPocketDy));
  const aimX = target.x - (toPocketDx / norm) * (COIN_RADIUS + STRIKER_RADIUS * 0.8);
  const aimY = target.y - (toPocketDy / norm) * (COIN_RADIUS + STRIKER_RADIUS * 0.8);

  const clampedStrikerX = Math.max(108, Math.min(BOARD_SIZE - 108, aimX));
  const shotDx = aimX - clampedStrikerX;
  const shotDy = aimY - AI_BASELINE_Y;
  const shotDist = Math.max(1, Math.hypot(shotDx, shotDy));
  const speed = 640;

  return {
    strikerX: clampedStrikerX,
    vx: (shotDx / shotDist) * speed,
    vy: (shotDy / shotDist) * speed,
  };
}
