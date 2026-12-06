export interface SocialReputationStats {
  readonly reputation: number; // Respect (0..100)
  readonly fame: number;       // Fame (0..100)
  readonly gossip: number;     // Gossip (0..100)
}

export const REPUTATION_LIMITS = {
  reputation: { min: 0, max: 100 },
  fame: { min: 0, max: 100 },
  gossip: { min: 0, max: 100 },
} as const;

export type ReputationEventId =
  | 'parcel_delivered_clean'
  | 'parcel_delivered_wrong'
  | 'parcel_dropped_rain'
  | 'tea_paid'
  | 'tea_credit_borrowed'
  | 'tea_credit_settled'
  | 'eavesdrop_clue'
  | 'collectible_recovered'
  | 'carrom_match_won'
  | 'football_goal_scored'
  | 'festival_task_completed'
  | 'mic_check_passed'
  | 'crow_defended'
  | 'kadam_overdue'
  | 'damage_control_cleared';

export interface ReputationEventRule {
  readonly respectDelta: number;
  readonly fameDelta: number;
  readonly gossipDelta: number;
  readonly label: string;
}

export const REPUTATION_EVENT_RULES: Readonly<Record<ReputationEventId, ReputationEventRule>> = {
  parcel_delivered_clean: {
    respectDelta: 15,
    fameDelta: 12,
    gossipDelta: -5,
    label: 'Parcel Delivered',
  },
  parcel_delivered_wrong: {
    respectDelta: -4,
    fameDelta: 4,
    gossipDelta: 18,
    label: 'Wrong House Delivery',
  },
  parcel_dropped_rain: {
    respectDelta: -2,
    fameDelta: 3,
    gossipDelta: 20,
    label: 'Wet Moss Slip',
  },
  tea_paid: {
    respectDelta: 2,
    fameDelta: 2,
    gossipDelta: 0,
    label: 'Honest Tea Customer',
  },
  tea_credit_borrowed: {
    respectDelta: -2,
    fameDelta: 1,
    gossipDelta: 15,
    label: 'Tea Taken on Credit',
  },
  tea_credit_settled: {
    respectDelta: 8,
    fameDelta: 4,
    gossipDelta: -12,
    label: 'Credit Tab Settled',
  },
  eavesdrop_clue: {
    respectDelta: 0,
    fameDelta: 2,
    gossipDelta: 10,
    label: 'Overheard Town Buzz',
  },
  collectible_recovered: {
    respectDelta: 10,
    fameDelta: 10,
    gossipDelta: 0,
    label: 'Lost Item Returned',
  },
  carrom_match_won: {
    respectDelta: 6,
    fameDelta: 18,
    gossipDelta: 4,
    label: 'Vayanashala Carrom Win',
  },
  football_goal_scored: {
    respectDelta: 5,
    fameDelta: 16,
    gossipDelta: 3,
    label: 'Panchayat Turf Goal',
  },
  festival_task_completed: {
    respectDelta: 10,
    fameDelta: 18,
    gossipDelta: -4,
    label: 'Festival Lamp Lit',
  },
  mic_check_passed: {
    respectDelta: 8,
    fameDelta: 16,
    gossipDelta: -3,
    label: 'Festival Mic Check Cleared',
  },
  crow_defended: {
    respectDelta: 3,
    fameDelta: 2,
    gossipDelta: 0,
    label: 'Parcel Protected from Crow',
  },
  kadam_overdue: {
    respectDelta: -2,
    fameDelta: 0,
    gossipDelta: 8,
    label: 'Unpaid Kadam Whisper',
  },
  damage_control_cleared: {
    respectDelta: 20,
    fameDelta: 12,
    gossipDelta: -45,
    label: 'Name Cleared',
  },
};

export function clampReputationStat(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export interface AppliedReputationResult {
  readonly stats: SocialReputationStats;
  readonly actualRespectDelta: number;
  readonly actualFameDelta: number;
  readonly actualGossipDelta: number;
  readonly label: string;
}

export function applyReputationEvent(
  current: SocialReputationStats,
  eventId: ReputationEventId,
): AppliedReputationResult {
  const rule = REPUTATION_EVENT_RULES[eventId];

  const nextRespect = clampReputationStat(
    current.reputation + rule.respectDelta,
    REPUTATION_LIMITS.reputation.min,
    REPUTATION_LIMITS.reputation.max,
  );
  const nextFame = clampReputationStat(
    current.fame + rule.fameDelta,
    REPUTATION_LIMITS.fame.min,
    REPUTATION_LIMITS.fame.max,
  );
  const nextGossip = clampReputationStat(
    current.gossip + rule.gossipDelta,
    REPUTATION_LIMITS.gossip.min,
    REPUTATION_LIMITS.gossip.max,
  );

  return {
    stats: {
      reputation: nextRespect,
      fame: nextFame,
      gossip: nextGossip,
    },
    actualRespectDelta: nextRespect - current.reputation,
    actualFameDelta: nextFame - current.fame,
    actualGossipDelta: nextGossip - current.gossip,
    label: rule.label,
  };
}

export function getSocialStandingLabel(stats: SocialReputationStats): string {
  if (stats.gossip >= 35) return 'Hot Kavala Gossip';
  if (stats.reputation >= 25 && stats.fame >= 25) return 'Local Legend';
  if (stats.reputation >= 25) return 'Trusted Local';
  if (stats.fame >= 25) return 'Town Celebrity';
  return 'Newcomer';
}
