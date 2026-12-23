import type { Vec3Tuple } from '../types/game';

export const LIVE_CINEMATIC_CAMERA: {
  active: boolean;
  pos: Vec3Tuple;
  lookAt: Vec3Tuple;
  drift: Vec3Tuple;
} = {
  active: false,
  pos: [0, 8.5, 22],
  lookAt: [0, 1.5, 0],
  drift: [0, 0, 0],
};
