import type { SlipperyMossZone } from '../types/game';

export const BRIDGE_DECK_HEIGHT = 0.56;
export const BRIDGE_RAMP_LENGTH = 3.5;
export const BRIDGE_MIN_X = -38.5;
export const BRIDGE_MAX_X = -29.5;

export const FESTIVAL_TERRACE_HEIGHT = 0.5;

function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

function getBridgeElevation(x: number, z: number, bridgeCenterZ: number): number {
  if (Math.abs(z - bridgeCenterZ) > 2.75) return 0;

  if (x >= BRIDGE_MIN_X && x <= BRIDGE_MAX_X) {
    return BRIDGE_DECK_HEIGHT;
  }
  // West approach ramp
  if (x >= BRIDGE_MIN_X - BRIDGE_RAMP_LENGTH && x < BRIDGE_MIN_X) {
    const t = clamp01((x - (BRIDGE_MIN_X - BRIDGE_RAMP_LENGTH)) / BRIDGE_RAMP_LENGTH);
    return BRIDGE_DECK_HEIGHT * t;
  }
  // East approach ramp
  if (x > BRIDGE_MAX_X && x <= BRIDGE_MAX_X + BRIDGE_RAMP_LENGTH) {
    const t = clamp01((BRIDGE_MAX_X + BRIDGE_RAMP_LENGTH - x) / BRIDGE_RAMP_LENGTH);
    return BRIDGE_DECK_HEIGHT * t;
  }
  return 0;
}

function getFestivalTerraceElevation(x: number, z: number): number {
  // Raised festival terrace centered at (18, -39.5), flat plateau x: 9.5..26.5, z: -47.5..-31.5
  // with smooth 2.5m bevel slopes on all sides so player never hits a step wall.
  const innerMinX = 9.5;
  const innerMaxX = 26.5;
  const innerMinZ = -47.5;
  const innerMaxZ = -31.5;
  const rampWidth = 2.8;

  const dx = x < innerMinX ? innerMinX - x : x > innerMaxX ? x - innerMaxX : 0;
  const dz = z < innerMinZ ? innerMinZ - z : z > innerMaxZ ? z - innerMaxZ : 0;
  const dist = Math.hypot(dx, dz);

  if (dist >= rampWidth) return 0;
  return FESTIVAL_TERRACE_HEIGHT * (1 - dist / rampWidth);
}

/**
 * Computes exact walkable ground elevation at world (x, z),
 * supporting canal bridge ramps and raised village terraces.
 */
export function getGroundHeight(x: number, z: number): number {
  const mainBridge = getBridgeElevation(x, z, 0);
  const southBridge = getBridgeElevation(x, z, 22);
  const festivalTerrace = getFestivalTerraceElevation(x, z);
  return Math.max(mainBridge, southBridge, festivalTerrace);
}

export function findMossZoneAt(
  x: number,
  z: number,
  zones: readonly SlipperyMossZone[],
): SlipperyMossZone | null {
  for (const zone of zones) {
    const dx = x - zone.position[0];
    const dz = z - zone.position[2];
    if (dx * dx + dz * dz <= zone.radius * zone.radius) {
      return zone;
    }
  }
  return null;
}
