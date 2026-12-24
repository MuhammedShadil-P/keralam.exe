import type {
  DamageControlStage,
  EarnedEndingId,
  GameSettings,
  GraphicsQuality,
  HomeDecorId,
  InventoryItem,
  InventoryItemId,
  KavalaTitleId,
  MissionStage,
  PattupettiWallet,
  PhotoFilter,
  QuestProgress,
  SavedGameDataV2,
  SavedPhoto,
  SavePlayerTransform,
  StoryChapterNumber,
  StoryFlagId,
  StoryLoreId,
  TimeOfDay,
  Vec3Tuple,
  WalletTransaction,
  WeatherMode,
  WitnessAccountId,
  WorldMemoryState,
} from '../types/game';
import {
  computeFestivalReadiness,
  createInitialNpcTrustMap,
  createInitialWorldMemory,
  evaluateEarnedEnding,
} from '../data/story';

export const SAVE_STORAGE_KEY = 'keralam_exe_save';
export const SETTINGS_STORAGE_KEY = 'keralam_exe_settings';
export const CURRENT_SAVE_VERSION = 2;

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  graphicsQuality: 'high',
  soundVolume: 0.85,
  musicVolume: 0.35,
  cameraSensitivity: 1.0,
  rainEffectsEnabled: true,
  invertCameraY: false,
  sprintToggle: false,
  touchControls: 'auto',
};

export type ParseSaveResult =
  | { readonly status: 'ok'; readonly data: SavedGameDataV2; readonly migratedFromV1: boolean }
  | { readonly status: 'missing' }
  | { readonly status: 'corrupted'; readonly error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function finiteNum(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function asStringArray(value: unknown): readonly string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === 'string');
}

function sanitizeTimeOfDay(value: unknown): TimeOfDay {
  if (value === 'evening' || value === 'night') return value;
  return 'day';
}

function sanitizeWeather(value: unknown): WeatherMode {
  if (value === 'light_rain' || value === 'heavy_rain') return value;
  return 'clear';
}

function sanitizeGraphics(value: unknown): GraphicsQuality {
  if (value === 'low' || value === 'medium') return value;
  return 'high';
}

function sanitizeMissionStage(value: unknown): MissionStage {
  if (value === 'collect_parcel' || value === 'deliver_parcel' || value === 'completed') {
    return value;
  }
  return 'not_started';
}

function sanitizeDamageControl(value: unknown): DamageControlStage {
  if (value === 'investigate_speaker' || value === 'prove_innocence' || value === 'completed') {
    return value;
  }
  return 'inactive';
}

export function sanitizeSettings(raw: unknown): GameSettings {
  if (!isRecord(raw)) return DEFAULT_GAME_SETTINGS;
  return {
    graphicsQuality: sanitizeGraphics(raw.graphicsQuality),
    soundVolume: clamp(finiteNum(raw.soundVolume, DEFAULT_GAME_SETTINGS.soundVolume), 0, 1),
    musicVolume: clamp(finiteNum(raw.musicVolume, DEFAULT_GAME_SETTINGS.musicVolume), 0, 1),
    cameraSensitivity: clamp(
      finiteNum(raw.cameraSensitivity, DEFAULT_GAME_SETTINGS.cameraSensitivity),
      0.4,
      2.0,
    ),
    rainEffectsEnabled:
      typeof raw.rainEffectsEnabled === 'boolean'
        ? raw.rainEffectsEnabled
        : DEFAULT_GAME_SETTINGS.rainEffectsEnabled,
    invertCameraY:
      typeof raw.invertCameraY === 'boolean'
        ? raw.invertCameraY
        : DEFAULT_GAME_SETTINGS.invertCameraY,
    sprintToggle:
      typeof raw.sprintToggle === 'boolean'
        ? raw.sprintToggle
        : DEFAULT_GAME_SETTINGS.sprintToggle,
    touchControls:
      raw.touchControls === 'on' || raw.touchControls === 'off'
        ? raw.touchControls
        : 'auto',
  };
}

function sanitizeTransform(
  rawTransform: unknown,
  rawPositionTuple?: unknown,
  rawYaw?: unknown,
): SavePlayerTransform {
  if (isRecord(rawTransform)) {
    return {
      x: clamp(finiteNum(rawTransform.x, 0), -52, 52),
      y: clamp(finiteNum(rawTransform.y, 0), -2, 12),
      z: clamp(finiteNum(rawTransform.z, 12), -52, 52),
      yaw: finiteNum(rawTransform.yaw, Math.PI),
    };
  }
  const tuple = sanitizeVec3Tuple(rawPositionTuple);
  if (tuple) {
    return {
      x: tuple[0],
      y: tuple[1],
      z: tuple[2],
      yaw: finiteNum(rawYaw, Math.PI),
    };
  }
  return { x: 0, y: 0, z: 12, yaw: Math.PI };
}

function sanitizeVec3Tuple(raw: unknown): Vec3Tuple | null {
  if (!Array.isArray(raw) || raw.length !== 3) return null;
  const x = raw[0];
  const y = raw[1];
  const z = raw[2];
  if (
    typeof x === 'number' &&
    Number.isFinite(x) &&
    typeof y === 'number' &&
    Number.isFinite(y) &&
    typeof z === 'number' &&
    Number.isFinite(z)
  ) {
    return [clamp(x, -52, 52), clamp(y, -2, 12), clamp(z, -52, 52)];
  }
  return null;
}

function sanitizeWallet(raw: unknown, fallbackMoney = 40): PattupettiWallet {
  if (!isRecord(raw)) {
    return {
      currentMoney: fallbackMoney,
      moneyEarned: 0,
      moneySpent: 0,
      outstandingCredit: 0,
      history: [
        {
          id: 1,
          kind: 'earned',
          amount: fallbackMoney,
          label: 'Pattupetti Balance',
          timeLabel: 'Day 1',
        },
      ],
      nextTxId: 2,
    };
  }

  const rawHistory = Array.isArray(raw.history) ? raw.history : [];
  const history: WalletTransaction[] = rawHistory
    .filter((entry): entry is Record<string, unknown> => isRecord(entry))
    .map((entry, idx): WalletTransaction => {
      const kind: WalletTransaction['kind'] =
        entry.kind === 'spent' ||
        entry.kind === 'credit_taken' ||
        entry.kind === 'credit_repaid'
          ? entry.kind
          : 'earned';
      return {
        id: Math.max(1, Math.round(finiteNum(entry.id, idx + 1))),
        kind,
        amount: Math.max(0, Math.round(finiteNum(entry.amount, 0))),
        label: typeof entry.label === 'string' ? entry.label : 'Transaction',
        timeLabel: typeof entry.timeLabel === 'string' ? entry.timeLabel : 'Kavala',
      };
    })
    .slice(0, 14);

  return {
    currentMoney: Math.max(0, Math.round(finiteNum(raw.currentMoney, fallbackMoney))),
    moneyEarned: Math.max(0, Math.round(finiteNum(raw.moneyEarned, 0))),
    moneySpent: Math.max(0, Math.round(finiteNum(raw.moneySpent, 0))),
    outstandingCredit: Math.max(0, Math.round(finiteNum(raw.outstandingCredit, 0))),
    history,
    nextTxId: Math.max(1, Math.round(finiteNum(raw.nextTxId, history.length + 1))),
  };
}

function sanitizeInventory(raw: unknown): readonly InventoryItem[] {
  if (!Array.isArray(raw)) return [];
  const list: InventoryItem[] = [];
  for (const entry of raw) {
    if (!isRecord(entry) || typeof entry.id !== 'string' || typeof entry.name !== 'string') {
      continue;
    }
    const category =
      entry.category === 'parcel' ||
      entry.category === 'snack' ||
      entry.category === 'collectible' ||
      entry.category === 'mission' ||
      entry.category === 'festival' ||
      entry.category === 'cosmetic'
        ? entry.category
        : 'collectible';
    list.push({
      id: entry.id as InventoryItemId,
      name: entry.name,
      category,
      description: typeof entry.description === 'string' ? entry.description : '',
      quantity: Math.max(1, Math.round(finiteNum(entry.quantity, 1))),
      actionLabel: typeof entry.actionLabel === 'string' ? entry.actionLabel : undefined,
    });
  }
  return list;
}

function sanitizeQuestStates(raw: unknown): Readonly<Record<string, QuestProgress>> {
  if (!isRecord(raw)) return {};
  const result: Record<string, QuestProgress> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (!isRecord(val)) continue;
    const status =
      val.status === 'active' || val.status === 'completed' || val.status === 'failed'
        ? val.status
        : 'available';
    result[key] = {
      status,
      attempts: Math.max(0, Math.round(finiteNum(val.attempts, 0))),
      note: typeof val.note === 'string' ? val.note : undefined,
    };
  }
  return result;
}

const VALID_DECOR_IDS = new Set<string>([
  'decor_nilavilakku',
  'decor_pookkalam',
  'decor_toranam',
  'decor_wall_art',
  'decor_teak_swing',
]);

function sanitizeDecorIds(raw: unknown): readonly HomeDecorId[] {
  return asStringArray(raw).filter((id): id is HomeDecorId => VALID_DECOR_IDS.has(id));
}

function sanitizePhotoFilter(val: unknown): PhotoFilter {
  if (val === 'monsoon' || val === 'sepia' || val === 'festival') return val;
  return 'classic';
}

const VALID_LORE_IDS = new Set<string>([
  'lore_studio_photo_1988',
  'lore_vayanashala_letter',
  'lore_newspaper_1998',
  'lore_archive_ledger',
]);

const VALID_WITNESS_IDS = new Set<string>([
  'witness_unni',
  'witness_chandran',
  'witness_babu',
  'witness_saji',
  'witness_kuttappan',
  'witness_saraswathi',
]);

const VALID_STORY_FLAGS = new Set<string>([
  'helped_kunjuettan_parcel',
  'abandoned_an_errand',
  'spread_gossip_about_player',
  'secret_promise_kept',
  'secret_truth_told',
  'secret_investigated_first',
  'deduced_evidence_comparison',
  'flashback_appan_complete',
  'flashback_football_complete',
  'flashback_chaya_rain_complete',
  'kunjuettan_special_trust',
  'tea_shop_revived',
  'shibu_promise_kept',
  'shibu_promise_broken',
  'rasiya_clue_verified',
  'velayudhan_rumor_relayed',
  'librarian_memory_unlocked',
  'panchayat_conflict_resolved',
  'biriyani_covered_quietly',
  'biriyani_exposed_publicly',
  'biriyani_feast_delivered',
  'newspaper_1998_veto_found',
  'koottukaran_confess_fear',
  'koottukaran_defend_dream',
  'powercut_night_rescued',
  'vaayanashala_reborn_community',
  'flashback_festival_complete',
  'flashback_rainy_complete',
]);

function sanitizeWorldMemory(raw: unknown): WorldMemoryState {
  const base = createInitialWorldMemory();
  if (!isRecord(raw)) return base;
  const rawChap = Math.round(finiteNum(raw.storyChapter, 1));
  const storyChapter = (rawChap >= 1 && rawChap <= 6 ? rawChap : 1) as StoryChapterNumber;
  const completedChapters = Array.isArray(raw.completedChapters)
    ? raw.completedChapters
        .filter((c): c is number => typeof c === 'number' && c >= 1 && c <= 6)
        .map((c) => Math.round(c) as StoryChapterNumber)
    : [];
  const discoveredLoreIds = asStringArray(raw.discoveredLoreIds).filter((id): id is StoryLoreId =>
    VALID_LORE_IDS.has(id),
  );
  const witnessIdsRecorded = asStringArray(raw.witnessIdsRecorded).filter(
    (id): id is WitnessAccountId => VALID_WITNESS_IDS.has(id),
  );
  const storyFlags = asStringArray(raw.storyFlags).filter(
    (id): id is StoryFlagId => VALID_STORY_FLAGS.has(id),
  );
  const memoriesRecorded = asStringArray(raw.memoriesRecorded).slice(0, 24);
  const disputeResolution =
    raw.disputeResolution === 'mediate_peace' || raw.disputeResolution === 'expose_publicly'
      ? raw.disputeResolution
      : null;
  const vayanashalaPurpose =
    raw.vayanashalaPurpose === 'heritage_library' ||
    raw.vayanashalaPurpose === 'youth_cultural_hub' ||
    raw.vayanashalaPurpose === 'quiet_archive' ||
    raw.vayanashalaPurpose === 'village_tea_cooperative'
      ? raw.vayanashalaPurpose
      : null;
  const endingUnlocked =
    raw.endingUnlocked === 'heritage_library' ||
    raw.endingUnlocked === 'youth_cultural_hub' ||
    raw.endingUnlocked === 'quiet_archive' ||
    raw.endingUnlocked === 'village_tea_cooperative'
      ? raw.endingUnlocked
      : null;

  const earnedEnding: EarnedEndingId | null =
    raw.earnedEnding === 'homecoming' ||
    raw.earnedEnding === 'truth' ||
    raw.earnedEnding === 'forgotten' ||
    raw.earnedEnding === 'village_legend'
      ? raw.earnedEnding
      : null;

  return {
    storyChapter,
    completedChapters,
    discoveredLoreIds,
    witnessIdsRecorded,
    storyFlags,
    memoriesRecorded: memoriesRecorded.length > 0 ? memoriesRecorded : base.memoriesRecorded,
    disputeResolution,
    vayanashalaPurpose,
    endingUnlocked,
    earnedEnding,
    readingRoomUnlocked: Boolean(raw.readingRoomUnlocked),
    hasBicycle: Boolean(raw.hasBicycle),
  };
}

function sanitizeNpcTrust(raw: unknown): Readonly<Record<string, number>> {
  const base: Record<string, number> = { ...createInitialNpcTrustMap() };
  if (!isRecord(raw)) return base;
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === 'number' && Number.isFinite(v)) {
      base[k] = clamp(Math.round(v), 0, 100);
    }
  }
  return base;
}

function sanitizePhotos(raw: unknown): readonly SavedPhoto[] {
  if (!Array.isArray(raw)) return [];
  const photos: SavedPhoto[] = [];
  for (const item of raw) {
    if (!isRecord(item) || typeof item.id !== 'string' || typeof item.dataUrl !== 'string') {
      continue;
    }
    if (!item.dataUrl.startsWith('data:image/')) continue;
    photos.push({
      id: item.id,
      dataUrl: item.dataUrl,
      filter: sanitizePhotoFilter(item.filter),
      caption: typeof item.caption === 'string' ? item.caption.slice(0, 80) : 'Kavala Snapshot',
      zoneName: typeof item.zoneName === 'string' ? item.zoneName : 'Kavala Junction',
      dayNumber: Math.max(1, Math.round(finiteNum(item.dayNumber, 1))),
      takenAt: typeof item.takenAt === 'string' ? item.takenAt : new Date().toISOString(),
    });
    if (photos.length >= 8) break;
  }
  return photos;
}

/**
 * Parses raw JSON save string, migrating v1 -> v2 cleanly and rejecting corrupted payloads safely.
 */
export function parseAndMigrateSave(rawJson: string | null): ParseSaveResult {
  if (rawJson === null || rawJson.trim() === '') {
    return { status: 'missing' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { status: 'corrupted', error: 'Invalid JSON in local save data.' };
  }

  if (!isRecord(parsed)) {
    return { status: 'corrupted', error: 'Save payload is not a valid object.' };
  }

  const version = parsed.version;
  if (version !== 1 && version !== 2) {
    return {
      status: 'corrupted',
      error: `Unsupported save format version: ${String(version)}.`,
    };
  }

  // Validate critical structural expectations so corrupted junk objects don't sneak through
  if (version === 2 && !isRecord(parsed.wallet) && typeof parsed.reputation !== 'number') {
    return { status: 'corrupted', error: 'Corrupted v2 save fields.' };
  }

  if (version === 1) {
    const legacyMoney = Math.max(0, Math.round(finiteNum(parsed.money, 40)));
    const migrated: SavedGameDataV2 = {
      version: 2,
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
      reason: 'checkpoint',
      playerTransform: sanitizeTransform(
        parsed.playerTransform,
        parsed.playerPosition,
        parsed.playerYaw,
      ),
      wallet: sanitizeWallet(parsed.wallet, legacyMoney),
      inventory: sanitizeInventory(parsed.inventory),
      ownedCosmeticIds: asStringArray(parsed.ownedCosmeticIds) as InventoryItemId[],
      equippedCosmeticIds: asStringArray(parsed.equippedCosmeticIds) as InventoryItemId[],
      reputation: clamp(Math.round(finiteNum(parsed.reputation, 0)), 0, 100),
      fame: clamp(Math.round(finiteNum(parsed.fame, 0)), 0, 100),
      gossip: clamp(Math.round(finiteNum(parsed.gossip, 0)), 0, 100),
      activeTitleId:
        typeof parsed.activeTitleId === 'string' ? (parsed.activeTitleId as KavalaTitleId) : null,
      unlockedTitleIds: asStringArray(parsed.unlockedTitleIds) as KavalaTitleId[],
      showTitleAbovePlayer:
        typeof parsed.showTitleAbovePlayer === 'boolean' ? parsed.showTitleAbovePlayer : true,
      missionStage: sanitizeMissionStage(parsed.missionStage),
      damageControlStage: sanitizeDamageControl(parsed.damageControlStage),
      questStates: sanitizeQuestStates(parsed.questStates),
      trackedQuestId: typeof parsed.trackedQuestId === 'string' ? parsed.trackedQuestId : null,
      droppedParcelPosition: sanitizeVec3Tuple(parsed.droppedParcelPosition),
      hasDroppedParcelInRain: Boolean(parsed.hasDroppedParcelInRain),
      droppedSnackPosition: sanitizeVec3Tuple(parsed.droppedSnackPosition),
      discoveredClueIds: asStringArray(parsed.discoveredClueIds),
      collectedItemIds: asStringArray(parsed.collectedItemIds),
      eavesdropCount: Math.max(0, Math.round(finiteNum(parsed.eavesdropCount, 0))),
      carromWins: Math.max(0, Math.round(finiteNum(parsed.carromWins, 0))),
      footballGoalsScored: Math.max(0, Math.round(finiteNum(parsed.footballGoalsScored, 0))),
      festivalTasksCompleted: Math.max(0, Math.round(finiteNum(parsed.festivalTasksCompleted, 0))),
      chairNudgeCount: Math.max(0, Math.round(finiteNum(parsed.chairNudgeCount, 0))),
      teaPurchasedCount: Math.max(0, Math.round(finiteNum(parsed.teaPurchasedCount, 0))),
      unpaidTeaCount: Math.max(0, Math.round(finiteNum(parsed.unpaidTeaCount, 0))),
      dayNumber: Math.max(1, Math.round(finiteNum(parsed.dayNumber, 1))),
      timeOfDay: sanitizeTimeOfDay(parsed.timeOfDay),
      weather: sanitizeWeather(parsed.weather),
      settings: sanitizeSettings(parsed.settings),
      ownedDecorIds: [],
      equippedDecorIds: [],
      photos: [],
      tutorialSeen: false,
      completionSeen: false,
      worldMemory: createInitialWorldMemory(),
      npcTrust: createInitialNpcTrustMap(),
    };
    return { status: 'ok', data: migrated, migratedFromV1: true };
  }

  const sanitizedWorldMemory = sanitizeWorldMemory(parsed.worldMemory);
  const sanitizedNpcTrust = sanitizeNpcTrust(parsed.npcTrust);
  const v2Data: SavedGameDataV2 = {
    version: 2,
    savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
    reason: parsed.reason === 'manual' ? 'manual' : 'checkpoint',
    playerTransform: sanitizeTransform(
      parsed.playerTransform,
      parsed.playerPosition,
      parsed.playerYaw,
    ),
    wallet: sanitizeWallet(parsed.wallet, 40),
    inventory: sanitizeInventory(parsed.inventory),
    ownedCosmeticIds: asStringArray(parsed.ownedCosmeticIds) as InventoryItemId[],
    equippedCosmeticIds: asStringArray(parsed.equippedCosmeticIds) as InventoryItemId[],
    reputation: clamp(Math.round(finiteNum(parsed.reputation, 0)), 0, 100),
    fame: clamp(Math.round(finiteNum(parsed.fame, 0)), 0, 100),
    gossip: clamp(Math.round(finiteNum(parsed.gossip, 0)), 0, 100),
    activeTitleId:
      typeof parsed.activeTitleId === 'string' ? (parsed.activeTitleId as KavalaTitleId) : null,
    unlockedTitleIds: asStringArray(parsed.unlockedTitleIds) as KavalaTitleId[],
    showTitleAbovePlayer:
      typeof parsed.showTitleAbovePlayer === 'boolean' ? parsed.showTitleAbovePlayer : true,
    missionStage: sanitizeMissionStage(parsed.missionStage),
    damageControlStage: sanitizeDamageControl(parsed.damageControlStage),
    questStates: sanitizeQuestStates(parsed.questStates),
    trackedQuestId: typeof parsed.trackedQuestId === 'string' ? parsed.trackedQuestId : null,
    droppedParcelPosition: sanitizeVec3Tuple(parsed.droppedParcelPosition),
    hasDroppedParcelInRain: Boolean(parsed.hasDroppedParcelInRain),
    droppedSnackPosition: sanitizeVec3Tuple(parsed.droppedSnackPosition),
    discoveredClueIds: asStringArray(parsed.discoveredClueIds),
    collectedItemIds: asStringArray(parsed.collectedItemIds),
    eavesdropCount: Math.max(0, Math.round(finiteNum(parsed.eavesdropCount, 0))),
    carromWins: Math.max(0, Math.round(finiteNum(parsed.carromWins, 0))),
    footballGoalsScored: Math.max(0, Math.round(finiteNum(parsed.footballGoalsScored, 0))),
    festivalTasksCompleted: Math.max(0, Math.round(finiteNum(parsed.festivalTasksCompleted, 0))),
    chairNudgeCount: Math.max(0, Math.round(finiteNum(parsed.chairNudgeCount, 0))),
    teaPurchasedCount: Math.max(0, Math.round(finiteNum(parsed.teaPurchasedCount, 0))),
    unpaidTeaCount: Math.max(0, Math.round(finiteNum(parsed.unpaidTeaCount, 0))),
    dayNumber: Math.max(1, Math.round(finiteNum(parsed.dayNumber, 1))),
    timeOfDay: sanitizeTimeOfDay(parsed.timeOfDay),
    weather: sanitizeWeather(parsed.weather),
    settings: sanitizeSettings(parsed.settings),
    ownedDecorIds: sanitizeDecorIds(parsed.ownedDecorIds),
    equippedDecorIds: sanitizeDecorIds(parsed.equippedDecorIds),
    photos: sanitizePhotos(parsed.photos),
    tutorialSeen: typeof parsed.tutorialSeen === 'boolean' ? parsed.tutorialSeen : false,
    completionSeen: typeof parsed.completionSeen === 'boolean' ? parsed.completionSeen : false,
    worldMemory: sanitizedWorldMemory,
    npcTrust: sanitizedNpcTrust,
  };

  // Backwards-compatibility migration: pre-Stage 5 completed saves without earnedEnding
  // evaluate their earned ending from persisted reputation, quests, lore & trust.
  if (sanitizedWorldMemory.endingUnlocked !== null && !sanitizedWorldMemory.earnedEnding) {
    const readiness = computeFestivalReadiness({
      questStates: v2Data.questStates,
      discoveredLoreCount: sanitizedWorldMemory.discoveredLoreIds.length,
      festivalTasksCompleted: v2Data.festivalTasksCompleted,
      carromWins: v2Data.carromWins,
      footballGoalsScored: v2Data.footballGoalsScored,
    });
    const completedQuestsCount = Object.values(v2Data.questStates).filter(
      (q) => q.status === 'completed',
    ).length;
    const migratedEnding = evaluateEarnedEnding({
      reputation: v2Data.reputation,
      readiness,
      discoveredLoreCount: sanitizedWorldMemory.discoveredLoreIds.length,
      storyFlags: sanitizedWorldMemory.storyFlags,
      disputeResolution: sanitizedWorldMemory.disputeResolution,
      npcTrust: sanitizedNpcTrust,
      completedQuestsCount,
    });
    return {
      status: 'ok',
      data: {
        ...v2Data,
        worldMemory: {
          ...sanitizedWorldMemory,
          earnedEnding: migratedEnding,
        },
      },
      migratedFromV1: false,
    };
  }

  return { status: 'ok', data: v2Data, migratedFromV1: false };
}

export function readSaveFromStorage(): ParseSaveResult {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { status: 'missing' };
  }
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    return parseAndMigrateSave(raw);
  } catch {
    return { status: 'corrupted', error: 'Unable to access localStorage.' };
  }
}

export function writeSaveToStorage(data: SavedGameDataV2): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(data.settings));
    return true;
  } catch {
    return false;
  }
}

export function clearSaveFromStorage(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore storage quota / privacy mode failures gracefully.
  }
}

export function readSettingsFromStorage(): GameSettings {
  if (typeof window === 'undefined' || !window.localStorage) {
    return DEFAULT_GAME_SETTINGS;
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_GAME_SETTINGS;
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return DEFAULT_GAME_SETTINGS;
  }
}

export function writeSettingsToStorage(settings: GameSettings): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors gracefully.
  }
}
