import { NPCS } from '../data/npcs';

export interface LiveNpcPose {
  x: number;
  y: number;
  z: number;
}

export const LIVE_NPC_POSITIONS = new Map<string, LiveNpcPose>(
  NPCS.map((npc) => {
    const start = npc.dayRoute[0] ?? [0, 0, 0];
    return [npc.id, { x: start[0], y: start[1], z: start[2] }];
  }),
);
