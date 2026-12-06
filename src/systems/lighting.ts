import type { TimeOfDay, Vec3Tuple, WeatherMode } from '../types/game';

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
  readonly showSkyDome: boolean;
}

export const LIGHTING_PRESETS: Readonly<Record<TimeOfDay, LightingPreset>> = {
  day: {
    skyColor: '#a6cde0',
    fogColor: '#c6dce6',
    fogNear: 42,
    fogFar: 120,
    sunPosition: [30, 40, 20],
    sunColor: '#fff5dd',
    sunIntensity: 2.25,
    ambientColor: '#dcecf5',
    ambientIntensity: 0.48,
    hemiSkyColor: '#a6d6f0',
    hemiGroundColor: '#5c6b42',
    hemiIntensity: 0.78,
    lampIntensity: 0,
    lampEmissiveIntensity: 0.15,
    sunInclination: 0.46,
    sunAzimuth: 0.25,
    showSkyDome: true,
  },
  evening: {
    skyColor: '#d97b54',
    fogColor: '#c97859',
    fogNear: 32,
    fogFar: 98,
    sunPosition: [-36, 10, -22],
    sunColor: '#ff9b52',
    sunIntensity: 1.85,
    ambientColor: '#5f4b6e',
    ambientIntensity: 0.42,
    hemiSkyColor: '#f59c6c',
    hemiGroundColor: '#362d2a',
    hemiIntensity: 0.65,
    lampIntensity: 3.6,
    lampEmissiveIntensity: 2.5,
    sunInclination: 0.495,
    sunAzimuth: 0.72,
    showSkyDome: true,
  },
  night: {
    skyColor: '#0e1729',
    fogColor: '#131d30',
    fogNear: 24,
    fogFar: 86,
    sunPosition: [-22, 34, -26],
    sunColor: '#9ab4e8',
    sunIntensity: 0.62,
    ambientColor: '#2c3d5e',
    ambientIntensity: 0.42,
    hemiSkyColor: '#3a4f7a',
    hemiGroundColor: '#171d24',
    hemiIntensity: 0.5,
    lampIntensity: 4.8,
    lampEmissiveIntensity: 3.1,
    sunInclination: 0.48,
    sunAzimuth: 0.25,
    showSkyDome: false,
  },
};

export function resolveEffectiveLighting(
  timeOfDay: TimeOfDay,
  weather: WeatherMode,
  isPowerCutActive = false,
): LightingPreset {
  const base = LIGHTING_PRESETS[timeOfDay];

  if (isPowerCutActive) {
    // Deep slate-blue evening power-cut ("blue hour") with zero electric streetlights
    return {
      ...base,
      skyColor: weather === 'heavy_rain' ? '#0b121e' : '#16233b',
      fogColor: weather === 'heavy_rain' ? '#0e1624' : '#182640',
      fogNear: 16,
      fogFar: 68,
      sunColor: '#6f87b5',
      sunIntensity: 0.32,
      ambientColor: '#1f2b42',
      ambientIntensity: 0.24,
      hemiSkyColor: '#2a3d61',
      hemiGroundColor: '#12171d',
      hemiIntensity: 0.35,
      lampIntensity: 0,
      lampEmissiveIntensity: 0,
      showSkyDome: false,
    };
  }

  if (weather === 'clear') {
    return base;
  }

  if (weather === 'light_rain') {
    return {
      ...base,
      skyColor:
        timeOfDay === 'day' ? '#7b8d99' : timeOfDay === 'evening' ? '#5f535d' : '#0b1220',
      fogColor:
        timeOfDay === 'day' ? '#8b9ba6' : timeOfDay === 'evening' ? '#5c5259' : '#101829',
      fogNear: 22,
      fogFar: 82,
      sunIntensity: base.sunIntensity * 0.48,
      ambientIntensity: base.ambientIntensity + 0.1,
      hemiSkyColor: timeOfDay === 'day' ? '#8ea0ad' : base.hemiSkyColor,
      hemiIntensity: 0.78,
      lampIntensity: timeOfDay === 'day' ? 1.2 : 4.5,
      lampEmissiveIntensity: timeOfDay === 'day' ? 1.0 : 3.0,
      showSkyDome: false,
    };
  }

  return {
    ...base,
    skyColor:
      timeOfDay === 'day' ? '#586773' : timeOfDay === 'evening' ? '#323742' : '#080d17',
    fogColor:
      timeOfDay === 'day' ? '#657582' : timeOfDay === 'evening' ? '#3a3f4a' : '#0c1320',
    fogNear: 14,
    fogFar: 60,
    sunIntensity: base.sunIntensity * 0.22,
    ambientColor: timeOfDay === 'night' ? '#253147' : '#6d7c8a',
    ambientIntensity: timeOfDay === 'night' ? 0.44 : 0.62,
    hemiSkyColor: timeOfDay === 'night' ? '#2e3e5c' : '#758594',
    hemiGroundColor: '#222926',
    hemiIntensity: 0.7,
    lampIntensity: timeOfDay === 'day' ? 2.2 : 5.2,
    lampEmissiveIntensity: timeOfDay === 'day' ? 1.8 : 3.4,
    showSkyDome: false,
  };
}
