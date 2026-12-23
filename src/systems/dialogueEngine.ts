import type {
  ConversationRule,
  DamageControlStage,
  DialogueChoice,
  DialogueCondition,
  DialogueNode,
  EarnedEndingId,
  MissionStage,
  NpcDefinition,
  StoryChapterNumber,
  StoryFlagId,
  StoryLoreId,
  TimeOfDay,
  WeatherMode,
} from '../types/game';

export interface DialogueContext {
  readonly missionStage: MissionStage;
  readonly damageControlStage: DamageControlStage;
  readonly weather: WeatherMode;
  readonly timeOfDay: TimeOfDay;
  readonly reputation: number;
  readonly fame: number;
  readonly gossip: number;
  readonly isPlayerWet: boolean;
  readonly isPowerCutActive: boolean;
  readonly talkCount: number;
  readonly lastEntryId?: string;
  readonly storyChapter?: StoryChapterNumber;
  readonly discoveredLoreIds?: readonly StoryLoreId[];
  readonly npcTrust?: number;
  readonly storyFlags?: readonly StoryFlagId[];
  readonly completedQuests?: readonly string[];
  readonly earnedEnding?: EarnedEndingId | null;
}

export function matchesCondition(
  condition: DialogueCondition | undefined,
  ctx: DialogueContext,
): boolean {
  if (!condition) return true;
  if (condition.missionStages && !condition.missionStages.includes(ctx.missionStage)) {
    return false;
  }
  if (
    condition.damageControlStages &&
    !condition.damageControlStages.includes(ctx.damageControlStage)
  ) {
    return false;
  }
  if (condition.weathers && !condition.weathers.includes(ctx.weather)) {
    return false;
  }
  if (condition.timesOfDay && !condition.timesOfDay.includes(ctx.timeOfDay)) {
    return false;
  }
  if (condition.minReputation !== undefined && ctx.reputation < condition.minReputation) {
    return false;
  }
  if (condition.maxReputation !== undefined && ctx.reputation > condition.maxReputation) {
    return false;
  }
  if (condition.minFame !== undefined && ctx.fame < condition.minFame) {
    return false;
  }
  if (condition.minGossip !== undefined && ctx.gossip < condition.minGossip) {
    return false;
  }
  if (condition.requiresWetPlayer && !ctx.isPlayerWet) {
    return false;
  }
  if (condition.requiresPowerCut && !ctx.isPowerCutActive) {
    return false;
  }
  if (condition.minChapter !== undefined && (ctx.storyChapter ?? 1) < condition.minChapter) {
    return false;
  }
  if (condition.maxChapter !== undefined && (ctx.storyChapter ?? 1) > condition.maxChapter) {
    return false;
  }
  if (condition.requiresLoreIds && condition.requiresLoreIds.length > 0) {
    const owned = ctx.discoveredLoreIds ?? [];
    if (!condition.requiresLoreIds.every((id) => owned.includes(id))) {
      return false;
    }
  }
  if (condition.minNpcTrust !== undefined && (ctx.npcTrust ?? 0) < condition.minNpcTrust) {
    return false;
  }
  if (condition.maxNpcTrust !== undefined && (ctx.npcTrust ?? 0) > condition.maxNpcTrust) {
    return false;
  }
  if (condition.requiresFlags && condition.requiresFlags.length > 0) {
    const flags = ctx.storyFlags ?? [];
    if (!condition.requiresFlags.every((flag) => flags.includes(flag))) {
      return false;
    }
  }
  if (condition.forbidsFlags && condition.forbidsFlags.length > 0) {
    const flags = ctx.storyFlags ?? [];
    if (condition.forbidsFlags.some((flag) => flags.includes(flag))) {
      return false;
    }
  }
  if (condition.requiresCompletedQuests && condition.requiresCompletedQuests.length > 0) {
    const done = ctx.completedQuests ?? [];
    if (!condition.requiresCompletedQuests.every((qid) => done.includes(qid))) {
      return false;
    }
  }
  if (condition.requiresEarnedEndings && condition.requiresEarnedEndings.length > 0) {
    if (!ctx.earnedEnding || !condition.requiresEarnedEndings.includes(ctx.earnedEnding)) {
      return false;
    }
  }
  return true;
}

/**
 * Selects the best context-sensitive, reputation- and gossip-aware conversation entry
 * for an NPC while rotating across valid options so lines don't repeat endlessly.
 */
export function selectConversationEntry(
  npc: NpcDefinition,
  ctx: DialogueContext,
): ConversationRule | undefined {
  const valid = npc.conversations.filter((rule) => matchesCondition(rule.condition, ctx));
  if (valid.length === 0) return undefined;

  let highestPriority = -Infinity;
  for (const rule of valid) {
    if (rule.priority > highestPriority) highestPriority = rule.priority;
  }

  const topPool = valid.filter((rule) => rule.priority >= highestPriority - 15);
  const nonRepeating =
    topPool.length > 1 && ctx.lastEntryId
      ? topPool.filter((rule) => rule.id !== ctx.lastEntryId)
      : topPool;

  const pool = nonRepeating.length > 0 ? nonRepeating : topPool;
  return pool[ctx.talkCount % pool.length];
}

export function getVisibleChoices(
  node: DialogueNode,
  ctx: DialogueContext,
): readonly DialogueChoice[] {
  return node.choices.filter((choice) => matchesCondition(choice.condition, ctx));
}
