import type { BoxCollider, CylinderCollider } from '../types/game';

export interface XZPosition {
  x: number;
  z: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function resolveCircleVsBox(
  x: number,
  z: number,
  radius: number,
  box: BoxCollider,
): XZPosition {
  const closestX = clamp(x, box.minX, box.maxX);
  const closestZ = clamp(z, box.minZ, box.maxZ);
  const dx = x - closestX;
  const dz = z - closestZ;
  const distSq = dx * dx + dz * dz;

  if (distSq >= radius * radius) {
    return { x, z };
  }

  // Circle center is inside the AABB: push out along nearest edge
  if (distSq < 1e-6) {
    const leftDist = Math.abs(x - box.minX);
    const rightDist = Math.abs(box.maxX - x);
    const topDist = Math.abs(z - box.minZ);
    const bottomDist = Math.abs(box.maxZ - z);
    const minDist = Math.min(leftDist, rightDist, topDist, bottomDist);

    if (minDist === leftDist) return { x: box.minX - radius, z };
    if (minDist === rightDist) return { x: box.maxX + radius, z };
    if (minDist === topDist) return { x, z: box.minZ - radius };
    return { x, z: box.maxZ + radius };
  }

  const dist = Math.sqrt(distSq);
  const overlap = radius - dist;
  return {
    x: x + (dx / dist) * overlap,
    z: z + (dz / dist) * overlap,
  };
}

function resolveCircleVsCylinder(
  x: number,
  z: number,
  radius: number,
  cyl: CylinderCollider,
): XZPosition {
  const dx = x - cyl.x;
  const dz = z - cyl.z;
  const minDist = radius + cyl.radius;
  const distSq = dx * dx + dz * dz;

  if (distSq >= minDist * minDist) {
    return { x, z };
  }

  if (distSq < 1e-6) {
    return { x: cyl.x + minDist, z };
  }

  const dist = Math.sqrt(distSq);
  const overlap = minDist - dist;
  return {
    x: x + (dx / dist) * overlap,
    z: z + (dz / dist) * overlap,
  };
}

/**
 * Resolves player circle movement against all static AABB and cylinder colliders,
 * keeping the player smoothly sliding along walls and inside village bounds.
 */
export function resolvePlayerMovement(
  targetX: number,
  targetZ: number,
  playerRadius: number,
  boxes: readonly BoxCollider[],
  cylinders: readonly CylinderCollider[],
  halfBound: number,
): XZPosition {
  const maxCoord = halfBound - playerRadius;
  let x = clamp(targetX, -maxCoord, maxCoord);
  let z = clamp(targetZ, -maxCoord, maxCoord);

  // Two resolution passes keep corner contacts stable without jitter.
  for (let pass = 0; pass < 2; pass++) {
    for (const box of boxes) {
      const res = resolveCircleVsBox(x, z, playerRadius, box);
      x = res.x;
      z = res.z;
    }

    for (const cyl of cylinders) {
      const res = resolveCircleVsCylinder(x, z, playerRadius, cyl);
      x = res.x;
      z = res.z;
    }

    x = clamp(x, -maxCoord, maxCoord);
    z = clamp(z, -maxCoord, maxCoord);
  }

  return { x, z };
}

export interface Vec3Position {
  x: number;
  y: number;
  z: number;
}

/**
 * Pulls the third-person camera closer to the player pivot if a building AABB
 * blocks the camera arm, preventing camera wall clipping.
 */
export function resolveCameraObstruction(
  startX: number,
  startY: number,
  startZ: number,
  endX: number,
  endY: number,
  endZ: number,
  boxes: readonly BoxCollider[],
): Vec3Position {
  const dx = endX - startX;
  const dy = endY - startY;
  const dz = endZ - startZ;

  let closestT = 1.0;

  for (const box of boxes) {
    const maxY = box.maxY ?? 4.0;
    // Skip low walls/posts so they don't snap the elevated camera unexpectedly.
    if (maxY < 2.4) continue;

    const minX = box.minX - 0.3;
    const maxX = box.maxX + 0.3;
    const minY = 0;
    const boxMaxY = maxY + 0.35;
    const minZ = box.minZ - 0.3;
    const maxZ = box.maxZ + 0.3;

    let tMin = 0;
    let tMax = 1;

    const axes: readonly [number, number, number, number][] = [
      [startX, dx, minX, maxX],
      [startY, dy, minY, boxMaxY],
      [startZ, dz, minZ, maxZ],
    ];

    let hits = true;
    for (const [origin, dir, bMin, bMax] of axes) {
      if (Math.abs(dir) < 1e-6) {
        if (origin < bMin || origin > bMax) {
          hits = false;
          break;
        }
      } else {
        const inv = 1 / dir;
        let t1 = (bMin - origin) * inv;
        let t2 = (bMax - origin) * inv;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
        }
        tMin = Math.max(tMin, t1);
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) {
          hits = false;
          break;
        }
      }
    }

    if (hits && tMin > 0 && tMin < closestT) {
      closestT = tMin;
    }
  }

  const safeT = closestT < 1.0 ? Math.max(0.24, closestT - 0.06) : 1.0;
  return {
    x: startX + dx * safeT,
    y: Math.max(0.65, startY + dy * safeT),
    z: startZ + dz * safeT,
  };
}
