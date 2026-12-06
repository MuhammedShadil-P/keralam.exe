import type { TimeOfDay, Vec3Tuple } from '../types/game';

export interface LightingPreset {
  readonly skyColor: string;
  readonly fogColor: string;
  readonly fogNear: number;
  readonly fogFar: number;
  readonly sunPosition: Vec3Tuple;
  readonly sunColor: string;
  readonly sunIntensity: number;
  readonly ambientColor: string;
  readonly ambientIntensity: number;
  readonly hemiSkyColor: string;
  readonly hemiGroundColor: string;
  readonly hemiIntensity: number;
  readonly lampIntensity: number;
  readonly lampEmissiveIntensity: number;
  readonly sunInclination: number;
  readonly sunAzimuth: number;
}

export const LIGHTING_PRESETS: Readonly<Record<TimeOfDay, LightingPreset>> = {
  day: {
    skyColor: '#88c9ea',
    fogColor: '#b7dff0',
    fogNear: 38,
    fogFar: 95,
    sunPosition: [26, 36, 18],
    sunColor: '#fff6df',
    sunIntensity: 2.3,
    ambientColor: '#d9eef7',
    ambientIntensity: 0.45,
    hemiSkyColor: '#9ad4f5',
    hemiGroundColor: '#5e6b40',
    hemiIntensity: 0.75,
    lampIntensity: 0,
    lampEmissiveIntensity: 0.15,
    sunInclination: 0.47,
    sunAzimuth: 0.25,
  },
  evening: {
    skyColor: '#d97b54',
    fogColor: '#c97859',
    fogNear: 28,
    fogFar: 82,
    sunPosition: [-34, 9, -20],
    sunColor: '#ff9b52',
    sunIntensity: 1.85,
    ambientColor: '#5f4b6e',
    ambientIntensity: 0.4,
    hemiSkyColor: '#f59c6c',
    hemiGroundColor: '#362d2a',
    hemiIntensity: 0.65,
    lampIntensity: 3.4,
    lampEmissiveIntensity: 2.4,
    sunInclination: 0.495,
    sunAzimuth: 0.72,
  },
};
