import type { CarromPiece } from '../systems/carromPhysics.ts';
import type { EquippedCosmetics } from '../types/game.ts';

export const MULTIPLAYER_DEFAULT_PORT = 8787;
export const MAX_ROOM_PLAYERS = 4;

// Cooperative large wooden cargo parcel spawned beside Chandran's Tea Shop road
export const COOP_PARCEL_SPAWN: readonly [number, number, number] = [7.4, 0, -4.3];
export const COOP_DELIVERY_POS: readonly [number, number, number] = [13.5, 0, 6.9];

export const COOP_REWARD_MONEY = 120;
export const COOP_REWARD_RESPECT = 18;
export const COOP_REWARD_FAME = 14;

export const CARROM_REWARD_MONEY = 50;
export const CARROM_REWARD_RESPECT = 8;
export const CARROM_REWARD_FAME = 12;

export type RemoteAnimState =
  | 'idle'
  | 'walk'
  | 'sprint'
  | 'jump'
  | 'sit'
  | 'slip'
  | 'interact'
  | 'carry';

export type EmoteId = 'wave' | 'namaskaram' | 'tea_cheers' | 'goal_celebrate';

export const EMOTE_META: Readonly<
  Record<EmoteId, { readonly label: string; readonly icon: string; readonly bubble: string }>
> = {
  wave: { label: 'Wave', icon: '👋', bubble: '👋 Hey!' },
  namaskaram: { label: 'Namaskaram', icon: '🙏', bubble: '🙏 നമസ്കാരം' },
  tea_cheers: { label: 'Chaya Cheers', icon: '☕', bubble: '☕ Chaya Time!' },
  goal_celebrate: { label: 'Mass Goal!', icon: '⚽', bubble: '⚽ Adipoli!' },
};

export interface PlayerSnapshot {
  readonly id: string;
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly vx: number;
  readonly vz: number;
  readonly anim: RemoteAnimState;
  readonly isSprinting: boolean;
  readonly cosmetics: EquippedCosmetics;
  readonly emote: EmoteId | null;
  readonly emoteUntil: number;
}

export type CoopParcelStatus =
  | 'at_spawn'
  | 'waiting_second'
  | 'carrying'
  | 'dropped'
  | 'completed';

export interface CoopParcelState {
  readonly runId: number;
  readonly status: CoopParcelStatus;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly tilt: number;
  readonly yaw: number;
  readonly carrierIds: readonly string[];
  readonly dropReason: string | null;
  readonly rewardClaimedPlayerIds: readonly string[];
}

export type SharedCarromStatus = 'waiting' | 'playing' | 'won_seat_0' | 'won_seat_1';

export interface SharedCarromState {
  readonly matchId: number;
  readonly status: SharedCarromStatus;
  readonly seatPlayerIds: readonly (string | null)[];
  readonly turnIndex: 0 | 1;
  readonly strikerX: number;
  readonly aimAngle: number;
  readonly power: number;
  readonly isMoving: boolean;
  readonly scores: readonly [number, number];
  readonly pieces: readonly CarromPiece[];
  readonly statusText: string;
  readonly rewardGranted: boolean;
}

export interface RoomStateSnapshot {
  readonly roomCode: string;
  readonly hostId: string;
  readonly serverTime: number;
  readonly players: readonly PlayerSnapshot[];
  readonly coopParcel: CoopParcelState;
  readonly carrom: SharedCarromState;
}

export type ClientMessage =
  | {
      readonly type: 'create_room';
      readonly playerName: string;
      readonly cosmetics: EquippedCosmetics;
    }
  | {
      readonly type: 'join_room';
      readonly roomCode: string;
      readonly playerName: string;
      readonly cosmetics: EquippedCosmetics;
    }
  | { readonly type: 'leave_room' }
  | {
      readonly type: 'player_state';
      readonly x: number;
      readonly y: number;
      readonly z: number;
      readonly yaw: number;
      readonly vx: number;
      readonly vz: number;
      readonly anim: RemoteAnimState;
      readonly isSprinting: boolean;
      readonly cosmetics: EquippedCosmetics;
    }
  | { readonly type: 'emote'; readonly emote: EmoteId }
  | { readonly type: 'coop_interact' }
  | { readonly type: 'coop_drop' }
  | { readonly type: 'coop_reset' }
  | { readonly type: 'carrom_join_seat' }
  | { readonly type: 'carrom_leave_seat' }
  | {
      readonly type: 'carrom_update_aim';
      readonly strikerX: number;
      readonly aimAngle: number;
      readonly power: number;
    }
  | {
      readonly type: 'carrom_shoot';
      readonly strikerX: number;
      readonly aimAngle: number;
      readonly power: number;
    }
  | { readonly type: 'carrom_reset' }
  | { readonly type: 'ping'; readonly ts: number };

export type ServerMessage =
  | { readonly type: 'welcome'; readonly playerId: string; readonly protocolVersion: number }
  | { readonly type: 'room_joined'; readonly playerId: string; readonly room: RoomStateSnapshot }
  | { readonly type: 'room_state'; readonly room: RoomStateSnapshot }
  | { readonly type: 'room_left'; readonly reason: string }
  | { readonly type: 'error'; readonly code: string; readonly message: string }
  | {
      readonly type: 'server_reward';
      readonly rewardId: string;
      readonly source: 'coop_parcel' | 'carrom_match';
      readonly money: number;
      readonly respect: number;
      readonly fame: number;
      readonly message: string;
    }
  | { readonly type: 'pong'; readonly ts: number };
