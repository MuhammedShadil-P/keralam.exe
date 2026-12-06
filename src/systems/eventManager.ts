import type { TimeOfDay, WeatherMode } from '../types/game';

export type EnvironmentalEventId = 'ksrtc_bus' | 'power_cut';

export interface EnvironmentalEventConfig {
  readonly id: EnvironmentalEventId;
  readonly title: string;
  readonly allowedTimes: readonly TimeOfDay[];
  readonly allowedWeathers: readonly WeatherMode[];
  readonly durationSeconds: number;
  readonly cooldownSeconds: number;
  readonly baseProbabilityPerCheck: number;
  readonly rainProbabilityBonus: number;
  readonly avoidOverlapWith: readonly EnvironmentalEventId[];
}

export const ENVIRONMENTAL_EVENTS: Readonly<
  Record<EnvironmentalEventId, EnvironmentalEventConfig>
> = {
  ksrtc_bus: {
    id: 'ksrtc_bus',
    title: 'KSRTC Fast Passenger Arrival',
    allowedTimes: ['day', 'evening', 'night'],
    allowedWeathers: ['clear', 'light_rain', 'heavy_rain'],
    durationSeconds: 20,
    cooldownSeconds: 36,
    baseProbabilityPerCheck: 0.42,
    rainProbabilityBonus: 0.08,
    avoidOverlapWith: ['ksrtc_bus'],
  },
  power_cut: {
    id: 'power_cut',
    title: 'KSEB Evening Power Cut',
    allowedTimes: ['evening', 'night'],
    allowedWeathers: ['clear', 'light_rain', 'heavy_rain'],
    durationSeconds: 28,
    cooldownSeconds: 46,
    baseProbabilityPerCheck: 0.26,
    rainProbabilityBonus: 0.28,
    avoidOverlapWith: ['power_cut'],
  },
};

export interface EventManagerState {
  readonly activeEvents: Readonly<Partial<Record<EnvironmentalEventId, number>>>;
  readonly cooldowns: Readonly<Record<EnvironmentalEventId, number>>;
  readonly autoEventsEnabled: boolean;
  readonly checkAccumulator: number;
}

export interface EventTickContext {
  readonly timeOfDay: TimeOfDay;
  readonly weather: WeatherMode;
}

export interface EventTickResult {
  readonly nextState: EventManagerState;
  readonly startedEvents: readonly EnvironmentalEventId[];
  readonly endedEvents: readonly EnvironmentalEventId[];
}

const CHECK_INTERVAL_SECONDS = 6;

export function createInitialEventManagerState(): EventManagerState {
  return {
    activeEvents: {},
    cooldowns: {
      ksrtc_bus: 16,
      power_cut: 18,
    },
    autoEventsEnabled: true,
    checkAccumulator: 0,
  };
}

export function isEventActive(
  state: EventManagerState,
  eventId: EnvironmentalEventId,
): boolean {
  return (state.activeEvents[eventId] ?? 0) > 0;
}

export function canAutoTriggerEvent(
  eventId: EnvironmentalEventId,
  state: EventManagerState,
  ctx: EventTickContext,
): boolean {
  const cfg = ENVIRONMENTAL_EVENTS[eventId];
  if (!cfg.allowedTimes.includes(ctx.timeOfDay)) return false;
  if (!cfg.allowedWeathers.includes(ctx.weather)) return false;
  if ((state.cooldowns[eventId] ?? 0) > 0) return false;
  if (isEventActive(state, eventId)) return false;

  for (const blockedId of cfg.avoidOverlapWith) {
    if (isEventActive(state, blockedId)) return false;
  }
  return true;
}

export function triggerEventManually(
  state: EventManagerState,
  eventId: EnvironmentalEventId,
): EventManagerState {
  const cfg = ENVIRONMENTAL_EVENTS[eventId];
  return {
    ...state,
    activeEvents: {
      ...state.activeEvents,
      [eventId]: cfg.durationSeconds,
    },
    cooldowns: {
      ...state.cooldowns,
      [eventId]: cfg.cooldownSeconds,
    },
  };
}

export function stopEventManually(
  state: EnvironmentalEventStateCompat,
  eventId: EnvironmentalEventId,
): EventManagerState {
  const nextActive = { ...state.activeEvents };
  delete nextActive[eventId];
  return {
    ...state,
    activeEvents: nextActive,
  };
}

type EnvironmentalEventStateCompat = EventManagerState;

export function advanceEventManager(
  state: EventManagerState,
  dt: number,
  ctx: EventTickContext,
  rng: () => number = Math.random,
): EventTickResult {
  const startedEvents: EnvironmentalEventId[] = [];
  const endedEvents: EnvironmentalEventId[] = [];

  const nextActive: Partial<Record<EnvironmentalEventId, number>> = {};
  for (const id of ['ksrtc_bus', 'power_cut'] as const) {
    const remaining = state.activeEvents[id];
    if (remaining !== undefined) {
      const updated = remaining - dt;
      if (updated <= 0) {
        endedEvents.push(id);
      } else {
        nextActive[id] = updated;
      }
    }
  }

  const nextCooldowns: Record<EnvironmentalEventId, number> = {
    ksrtc_bus: Math.max(0, state.cooldowns.ksrtc_bus - dt),
    power_cut: Math.max(0, state.cooldowns.power_cut - dt),
  };

  let accumulator = state.checkAccumulator + dt;
  let workingState: EventManagerState = {
    activeEvents: nextActive,
    cooldowns: nextCooldowns,
    autoEventsEnabled: state.autoEventsEnabled,
    checkAccumulator: accumulator,
  };

  if (accumulator >= CHECK_INTERVAL_SECONDS) {
    accumulator -= CHECK_INTERVAL_SECONDS;
    workingState = { ...workingState, checkAccumulator: accumulator };

    if (workingState.autoEventsEnabled) {
      const checkOrder: readonly EnvironmentalEventId[] =
        ctx.timeOfDay === 'day' ? ['ksrtc_bus'] : ['power_cut', 'ksrtc_bus'];
      for (const id of checkOrder) {
        if (!canAutoTriggerEvent(id, workingState, ctx)) continue;
        const cfg = ENVIRONMENTAL_EVENTS[id];
        const chance =
          cfg.baseProbabilityPerCheck +
          (ctx.weather !== 'clear' ? cfg.rainProbabilityBonus : 0);

        if (rng() <= chance) {
          workingState = triggerEventManually(workingState, id);
          startedEvents.push(id);
          // Start at most one scheduled event per check interval so events don't bunch up
          break;
        }
      }
    }
  }

  return {
    nextState: workingState,
    startedEvents,
    endedEvents,
  };
}
