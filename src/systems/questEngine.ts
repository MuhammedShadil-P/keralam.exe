import { QUEST_CATALOG, QUEST_MAP } from '../data/missions';
import type { QuestDefinition, QuestProgress } from '../types/game';

export type QuestWorldEvent =
  | { readonly type: 'main_parcel_accepted' }
  | { readonly type: 'main_parcel_delivered' }
  | { readonly type: 'collectible_picked'; readonly collectibleId: string }
  | { readonly type: 'house_door_interacted'; readonly houseId: string }
  | { readonly type: 'festival_lamp_lit' }
  | { readonly type: 'damage_control_cleared' }
  | { readonly type: 'football_goal_scored' }
  | { readonly type: 'npc_talked'; readonly npcId: string }
  | { readonly type: 'bus_stop_checked' }
  | { readonly type: 'kadam_settled' }
  | { readonly type: 'crow_defended' }
  | { readonly type: 'mic_check_won' };

export interface QuestEvalContext {
  readonly hasSnackParcel: boolean;
  readonly isBusActive: boolean;
}

export interface QuestEvalResult {
  readonly nextStates: Readonly<Record<string, QuestProgress>>;
  readonly completedQuests: readonly QuestDefinition[];
  readonly failedQuests: readonly QuestDefinition[];
  readonly consumedSnackParcel: boolean;
}

export function createInitialQuestStates(): Readonly<Record<string, QuestProgress>> {
  const states: Record<string, QuestProgress> = {};
  for (const quest of QUEST_CATALOG) {
    states[quest.id] = { status: 'available', attempts: 0 };
  }
  return states;
}

export function acceptQuest(
  states: Readonly<Record<string, QuestProgress>>,
  questId: string,
): Readonly<Record<string, QuestProgress>> {
  const def = QUEST_MAP[questId];
  const cur = states[questId];
  if (!def || !cur) return states;
  if (cur.status === 'active' || cur.status === 'completed') return states;

  return {
    ...states,
    [questId]: {
      status: 'active',
      attempts: cur.attempts + 1,
      note: def.objective,
    },
  };
}

export function abandonQuest(
  states: Readonly<Record<string, QuestProgress>>,
  questId: string,
): Readonly<Record<string, QuestProgress>> {
  const def = QUEST_MAP[questId];
  const cur = states[questId];
  if (!def || !cur || !def.canAbandon) return states;
  if (cur.status !== 'active') return states;

  return {
    ...states,
    [questId]: {
      ...cur,
      status: 'available',
      note: 'Abandoned — available to restart anytime.',
    },
  };
}

export function restartQuest(
  states: Readonly<Record<string, QuestProgress>>,
  questId: string,
): Readonly<Record<string, QuestProgress>> {
  const def = QUEST_MAP[questId];
  const cur = states[questId];
  if (!def || !cur || !def.canAbandon) return states;
  if (cur.status === 'active') return states;

  return {
    ...states,
    [questId]: {
      status: 'active',
      attempts: cur.attempts + 1,
      note: def.objective,
    },
  };
}

function isActive(states: Readonly<Record<string, QuestProgress>>, questId: string): boolean {
  return states[questId]?.status === 'active';
}

/**
 * Central event-driven evaluator connecting world interactions, NPCs, mini-games,
 * collectibles, credit repayments, and environmental events directly to quest outcomes.
 */
export function evaluateQuestEvent(
  states: Readonly<Record<string, QuestProgress>>,
  event: QuestWorldEvent,
  ctx: QuestEvalContext,
): QuestEvalResult {
  const next: Record<string, QuestProgress> = { ...states };
  const completedIds: string[] = [];
  const failedIds: string[] = [];
  let consumedSnackParcel = false;

  const markCompleted = (id: string, note: string) => {
    const cur = next[id];
    if (!cur || cur.status === 'completed') return;
    next[id] = { ...cur, status: 'completed', note };
    completedIds.push(id);
  };

  const markFailed = (id: string, note: string) => {
    const cur = next[id];
    if (!cur || cur.status !== 'active') return;
    next[id] = { ...cur, status: 'failed', note };
    failedIds.push(id);
  };

  switch (event.type) {
    case 'main_parcel_accepted':
      if (next.tea_shop_parcel && next.tea_shop_parcel.status === 'available') {
        next.tea_shop_parcel = {
          status: 'active',
          attempts: next.tea_shop_parcel.attempts + 1,
          note: QUEST_MAP.tea_shop_parcel?.objective,
        };
      }
      break;

    case 'main_parcel_delivered':
      if (next.tea_shop_parcel && next.tea_shop_parcel.status !== 'completed') {
        next.tea_shop_parcel = {
          status: 'completed',
          attempts: Math.max(1, next.tea_shop_parcel.attempts),
          note: 'Mystery Parcel delivered safely to Menon House.',
        };
        const def = QUEST_MAP.tea_shop_parcel;
        if (def) completedIds.push(def.id);
      }
      break;

    case 'collectible_picked':
      if (
        event.collectibleId === 'carrom_striker' &&
        isActive(next, 'missing_carrom_striker')
      ) {
        markCompleted(
          'missing_carrom_striker',
          "Recovered Unniyettan's Lucky Carrom Striker!",
        );
      }
      break;

    case 'house_door_interacted':
      if (isActive(next, 'wrong_wedding_parcel')) {
        if (event.houseId === 'wrong_varghese') {
          markCompleted(
            'wrong_wedding_parcel',
            'Delivered festive wedding bundle right on time at Varghese Villa!',
          );
        } else {
          markFailed(
            'wrong_wedding_parcel',
            'Knocked on the wrong house! Restart errand from Babu Chettan or [Q].',
          );
        }
      }
      break;

    case 'festival_lamp_lit':
      if (isActive(next, 'current_poyee_kavala')) {
        markCompleted('current_poyee_kavala', 'Nilavilakku lit cleanly at Utsava Ground!');
      }
      break;

    case 'damage_control_cleared':
      if (isActive(next, 'panchayat_loudspeaker_mystery')) {
        markCompleted(
          'panchayat_loudspeaker_mystery',
          'Crow-feather evidence presented & name cleared at Kavala!',
        );
      }
      break;

    case 'football_goal_scored':
      if (isActive(next, 'parambu_messi_final')) {
        markCompleted('parambu_messi_final', 'Buried the winning penalty at Sevens Turf!');
      }
      break;

    case 'npc_talked':
      if (
        event.npcId === 'npc_unniyettan' &&
        isActive(next, 'great_pazhampori_delivery') &&
        ctx.hasSnackParcel
      ) {
        consumedSnackParcel = true;
        markCompleted(
          'great_pazhampori_delivery',
          'Delivered piping-hot Pazhampori & Fish Parcel to Unniyettan!',
        );
      }
      if (
        event.npcId === 'npc_meera' &&
        isActive(next, 'last_bus_home') &&
        ctx.isBusActive
      ) {
        markCompleted('last_bus_home', 'Helped Meera catch the KSRTC Fast Passenger!');
      }
      break;

    case 'bus_stop_checked':
      if (isActive(next, 'last_bus_home') && ctx.isBusActive) {
        markCompleted('last_bus_home', 'Verified bus stop & got Meera onto the KSRTC bus!');
      }
      break;

    case 'kadam_settled':
      if (isActive(next, 'tea_shop_kadam_crisis')) {
        markCompleted('tea_shop_kadam_crisis', 'Settled Chaya Kada IOU balance down to ₹0!');
      }
      break;

    case 'crow_defended':
      if (isActive(next, 'crow_ate_my_parcel')) {
        markCompleted('crow_ate_my_parcel', 'Shooed diving crow cleanly mid-air!');
      }
      break;

    case 'mic_check_won':
      if (isActive(next, 'festival_mic_disaster')) {
        markCompleted('festival_mic_disaster', 'Tuned Utsava stage audio to perfection!');
      }
      break;
  }

  return {
    nextStates: next,
    completedQuests: completedIds
      .map((id) => QUEST_MAP[id])
      .filter((q): q is QuestDefinition => Boolean(q)),
    failedQuests: failedIds
      .map((id) => QUEST_MAP[id])
      .filter((q): q is QuestDefinition => Boolean(q)),
    consumedSnackParcel,
  };
}
