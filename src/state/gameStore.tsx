import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import { DIALOGUE_NODES } from '../data/dialogue';
import { FIRST_MISSION, QUEST_CATALOG, QUEST_MAP } from '../data/missions';
import { HOME_DECOR_MAP, MAX_SAVED_PHOTOS } from '../data/homeDecor';
import {
  ARCHIVE_INTERIOR_Y,
  buildChapterCinematic,
  buildEndingCinematic,
  computeFestivalReadiness,
  createInitialNpcTrustMap,
  createInitialWorldMemory,
  evaluateEarnedEnding,
  FLASHBACK_SEQUENCES,
  OPENING_CINEMATIC,
  STORY_LORE_MAP,
  WITNESS_ACCOUNT_MAP,
} from '../data/story';
import { NPC_MAP } from '../data/npcs';
import { EAVESDROP_CONVERSATIONS, WORLD_COLLECTIBLES } from '../data/rumors';
import { evaluateUnlockedTitles, KAVALA_TITLE_MAP } from '../data/titles';
import {
  DEFAULT_EQUIPPED_COSMETICS,
  isShopOpenNow,
  makeInventoryItem,
  SHOP_CATALOG,
} from '../data/items';
import { BOX_COLLIDERS, CYLINDER_COLLIDERS, VILLAGE_HALF_SIZE } from '../data/worldData';
import {
  playBusHornSound,
  playChairScrapeSound,
  playCrowSound,
  playDogBarkSound,
  playPaChimeSound,
  playParcelSound,
  playPowerCutSound,
  playPuddleSplashSound,
  playTeaShopClinkSound,
  playTeaSipSound,
  playUiSound,
  setAmbientMusicVolume,
  setSfxMasterVolume,
} from '../systems/audio';
import {
  clearSaveFromStorage,
  DEFAULT_GAME_SETTINGS,
  parseAndMigrateSave,
  readSaveFromStorage,
  readSettingsFromStorage,
  sanitizeSettings,
  writeSaveToStorage,
  writeSettingsToStorage,
} from '../systems/saveSystem';
import { resolvePlayerMovement } from '../systems/collision';
import {
  addItemToInventory,
  applyShopPurchase,
  consumeItemFromInventory,
  CREDIT_AUDIT_INTERVAL_SECONDS,
  createInitialWallet,
  recordEarnings,
  repayCreditAmount,
  spendCash,
} from '../systems/economy';
import { LIVE_PLAYER_POS } from '../systems/playerPosition';
import { getGroundHeight } from '../systems/terrain';
import {
  getVisibleChoices,
  selectConversationEntry,
  type DialogueContext,
} from '../systems/dialogueEngine';
import {
  advanceEventManager,
  createInitialEventManagerState,
  ENVIRONMENTAL_EVENTS,
  isEventActive,
  stopEventManually,
  triggerEventManually,
  type EnvironmentalEventId,
  type EventManagerState,
} from '../systems/eventManager';
import {
  applyReputationEvent,
  clampReputationStat,
  REPUTATION_LIMITS,
  type ReputationEventId,
} from '../systems/reputation';
import {
  abandonQuest,
  acceptQuest,
  createInitialQuestStates,
  evaluateQuestEvent,
  restartQuest,
  type QuestWorldEvent,
} from '../systems/questEngine';
import { generateMorningHeadlines } from '../systems/rumorEngine';
import type {
  CinematicSequence,
  DamageControlStage,
  DialogueAction,
  EavesdropConversation,
  EquippedCosmetics,
  GameNotification,
  GameSettings,
  HomeDecorId,
  InteractableInfo,
  InventoryItem,
  InventoryItemId,
  KavalaTitleId,
  MissionStage,
  PattupettiWallet,
  PhoneAppId,
  PhotoFilter,
  QuestProgress,
  ReputationChangePopup,
  RumorHeadline,
  SavedGameDataV2,
  SavedPhoto,
  SavePlayerTransform,
  ShopId,
  StoryChapterNumber,
  StoryFlagId,
  StoryLoreId,
  TimeOfDay,
  Vec3Tuple,
  WeatherMode,
  WitnessAccountId,
  WorldMemoryState,
} from '../types/game';

export const GOSSIP_RUMOR_THRESHOLD = 35;
export const CHAYA_PRICE = 12;
export const KATTAN_PRICE = 10;
export const SNACK_PARCEL_PRICE = 15;

export interface CentralGameState {
  readonly money: number;
  readonly reputation: number;
  readonly fame: number;
  readonly gossip: number;
  readonly unlockedTitleIds: readonly KavalaTitleId[];
  readonly activeTitleId: KavalaTitleId | null;
  readonly showTitleAbovePlayer: boolean;
  readonly reputationPopups: readonly ReputationChangePopup[];
  readonly nextPopupId: number;
  readonly dayNumber: number;
  readonly inventory: readonly InventoryItem[];
  readonly missionStage: MissionStage;
  readonly damageControlStage: DamageControlStage;
  readonly droppedParcelPosition: Vec3Tuple | null;
  readonly hasDroppedParcelInRain: boolean;
  readonly unpaidTeaCount: number;
  readonly teaPurchasedCount: number;
  readonly footballGoalsScored: number;
  readonly carromWins: number;
  readonly festivalTasksCompleted: number;
  readonly morningHeadlines: readonly RumorHeadline[];
  readonly discoveredClueIds: readonly string[];
  readonly collectedItemIds: readonly string[];
  readonly eavesdropCount: number;
  readonly lastEavesdrop: EavesdropConversation | null;
  readonly isBlackboardOpen: boolean;
  readonly isSittingAtBench: boolean;
  readonly eventManager: EventManagerState;
  readonly playerWetSeconds: number;
  readonly activeDialogueNodeId: string | null;
  readonly activeNpcId: string | null;
  readonly npcTalkCounts: Readonly<Record<string, number>>;
  readonly lastNpcEntryIds: Readonly<Record<string, string>>;
  readonly isPaused: boolean;
  readonly isPointerLocked: boolean;
  readonly timeOfDay: TimeOfDay;
  readonly weather: WeatherMode;
  readonly currentZoneName: string;
  readonly mouseSensitivity: number;
  readonly nearbyInteractable: InteractableInfo | null;
  readonly notifications: readonly GameNotification[];
  readonly nextNotificationId: number;
  readonly playerResetTick: number;
  readonly activeMiniGame: 'carrom' | 'mic_check' | 'football' | 'bus_travel' | 'home_decor' | null;
  readonly ownedDecorIds: readonly HomeDecorId[];
  readonly equippedDecorIds: readonly HomeDecorId[];
  readonly photos: readonly SavedPhoto[];
  readonly isPhotoModeOpen: boolean;
  readonly isTutorialOpen: boolean;
  readonly tutorialSeen: boolean;
  readonly isCompletionOpen: boolean;
  readonly completionSeen: boolean;
  readonly crowAttackActive: boolean;
  readonly droppedSnackPosition: Vec3Tuple | null;
  readonly wallet: PattupettiWallet;
  readonly creditAuditTimerSeconds: number;
  readonly ownedCosmeticIds: readonly InventoryItemId[];
  readonly equippedCosmeticIds: readonly InventoryItemId[];
  readonly equippedCosmetics: EquippedCosmetics;
  readonly isPhoneOpen: boolean;
  readonly activePhoneTab: PhoneAppId;
  readonly activeShopId: ShopId | null;
  readonly questStates: Readonly<Record<string, QuestProgress>>;
  readonly trackedQuestId: string | null;
  readonly isMissionModalOpen: boolean;
  readonly chairNudgeCount: number;
  readonly incomingComedyCall: {
    readonly id: number;
    readonly caller: string;
    readonly message: string;
  } | null;
  readonly settings: GameSettings;
  readonly isMainMenuOpen: boolean;
  readonly hasEnteredWorld: boolean;
  readonly isContinuePromptOpen: boolean;
  readonly savedGameSummary: SavedGameDataV2 | null;
  readonly loadedPlayerTransform: SavePlayerTransform | null;
  readonly playerLoadTick: number;
  readonly checkpointSeq: number;
  readonly lastSavedAt: string | null;
  readonly lastSaveReason: 'checkpoint' | 'manual' | null;
  readonly teaSipTick: number;
  readonly interactAnimTick: number;
  readonly claimedServerRewardIds: readonly string[];
  readonly npcTrust: Readonly<Record<string, number>>;
  readonly worldMemory: WorldMemoryState;
  readonly activeCinematic: CinematicSequence | null;
  readonly isRidingBicycle: boolean;
  readonly isInsideArchive: boolean;
}

const INITIAL_MONEY = 40;
const INITIAL_REPUTATION = 0;

const PARCEL_ITEM: InventoryItem = makeInventoryItem('tea_shop_parcel', 1);
const SNACK_PARCEL_ITEM: InventoryItem = makeInventoryItem('snack_parcel', 1);

const WEATHER_ORDER: readonly WeatherMode[] = ['clear', 'light_rain', 'heavy_rain'];
const TIME_ORDER: readonly TimeOfDay[] = ['day', 'evening', 'night'];

const TIME_LABELS: Readonly<Record<TimeOfDay, string>> = {
  day: 'Morning — New Chaya Kada Blackboard Edition posted!',
  evening: 'Golden Kerala Evening — lamps lit & townsfolk gathering.',
  night: 'Kerala Night — townsfolk returning home or chatting at late tea.',
};

const WEATHER_LABELS: Readonly<Record<WeatherMode, string>> = {
  clear: 'Clear Tropical Skies',
  light_rain: 'Light Drizzle — watch out for wet moss & puddles!',
  heavy_rain: 'Heavy Kerala Monsoon — glossy roads, puddles & slippery moss!',
};

function computeHeadlinesForState(state: {
  readonly dayNumber: number;
  readonly missionStage: MissionStage;
  readonly hasDroppedParcelInRain: boolean;
  readonly unpaidTeaCount: number;
  readonly teaPurchasedCount: number;
  readonly damageControlStage: DamageControlStage;
  readonly discoveredClueIds: readonly string[];
  readonly collectedItemIds: readonly string[];
  readonly worldMemory?: WorldMemoryState;
  readonly questStates?: Readonly<Record<string, QuestProgress>>;
}): readonly RumorHeadline[] {
  const completedQuestsCount = state.questStates
    ? Object.values(state.questStates).filter((q) => q.status === 'completed').length
    : 0;
  return generateMorningHeadlines({
    ...state,
    storyChapter: state.worldMemory?.storyChapter,
    disputeResolution: state.worldMemory?.disputeResolution,
    vayanashalaPurpose: state.worldMemory?.vayanashalaPurpose,
    earnedEnding: state.worldMemory?.earnedEnding ?? null,
    witnessCount: state.worldMemory?.witnessIdsRecorded.length ?? 0,
    storyFlags: state.worldMemory?.storyFlags ?? [],
    completedQuestsCount,
  });
}

const initialState: CentralGameState = {
  money: INITIAL_MONEY,
  reputation: INITIAL_REPUTATION,
  fame: 0,
  gossip: 0,
  unlockedTitleIds: [],
  activeTitleId: null,
  showTitleAbovePlayer: true,
  reputationPopups: [],
  nextPopupId: 1,
  dayNumber: 1,
  inventory: [],
  missionStage: 'not_started',
  damageControlStage: 'inactive',
  droppedParcelPosition: null,
  hasDroppedParcelInRain: false,
  unpaidTeaCount: 0,
  teaPurchasedCount: 0,
  footballGoalsScored: 0,
  carromWins: 0,
  festivalTasksCompleted: 0,
  morningHeadlines: computeHeadlinesForState({
    dayNumber: 1,
    missionStage: 'not_started',
    hasDroppedParcelInRain: false,
    unpaidTeaCount: 0,
    teaPurchasedCount: 0,
    damageControlStage: 'inactive',
    discoveredClueIds: [],
    collectedItemIds: [],
  }),
  discoveredClueIds: [],
  collectedItemIds: [],
  eavesdropCount: 0,
  lastEavesdrop: null,
  isBlackboardOpen: false,
  isSittingAtBench: false,
  eventManager: createInitialEventManagerState(),
  playerWetSeconds: 0,
  activeDialogueNodeId: null,
  activeNpcId: null,
  npcTalkCounts: {},
  lastNpcEntryIds: {},
  isPaused: false,
  isPointerLocked: false,
  timeOfDay: 'day',
  weather: 'clear',
  currentZoneName: 'Residential Streets',
  mouseSensitivity: 1.0,
  nearbyInteractable: null,
  notifications: [],
  nextNotificationId: 1,
  playerResetTick: 0,
  activeMiniGame: null,
  crowAttackActive: false,
  droppedSnackPosition: null,
  wallet: createInitialWallet(INITIAL_MONEY),
  creditAuditTimerSeconds: 0,
  ownedCosmeticIds: [],
  equippedCosmeticIds: [],
  equippedCosmetics: DEFAULT_EQUIPPED_COSMETICS,
  isPhoneOpen: false,
  activePhoneTab: 'menu',
  activeShopId: null,
  questStates: createInitialQuestStates(),
  trackedQuestId: 'tea_shop_parcel',
  isMissionModalOpen: false,
  chairNudgeCount: 0,
  incomingComedyCall: null,
  settings: DEFAULT_GAME_SETTINGS,
  isMainMenuOpen: true,
  hasEnteredWorld: false,
  isContinuePromptOpen: false,
  savedGameSummary: null,
  loadedPlayerTransform: null,
  playerLoadTick: 0,
  checkpointSeq: 0,
  lastSavedAt: null,
  lastSaveReason: null,
  teaSipTick: 0,
  interactAnimTick: 0,
  claimedServerRewardIds: [],
  ownedDecorIds: [],
  equippedDecorIds: [],
  photos: [],
  isPhotoModeOpen: false,
  isTutorialOpen: false,
  tutorialSeen: false,
  isCompletionOpen: false,
  completionSeen: false,
  npcTrust: createInitialNpcTrustMap(),
  worldMemory: createInitialWorldMemory(),
  activeCinematic: null,
  isRidingBicycle: false,
  isInsideArchive: false,
};

function clampTransformSafely(raw: SavePlayerTransform): SavePlayerTransform {
  const resolved = resolvePlayerMovement(
    raw.x,
    raw.z,
    0.42,
    BOX_COLLIDERS,
    CYLINDER_COLLIDERS,
    VILLAGE_HALF_SIZE,
  );
  const groundY = getGroundHeight(resolved.x, resolved.z);
  return {
    x: Number(resolved.x.toFixed(2)),
    y: Number(groundY.toFixed(2)),
    z: Number(resolved.z.toFixed(2)),
    yaw: Number.isFinite(raw.yaw) ? raw.yaw : Math.PI,
  };
}

function buildSaveSnapshot(
  state: CentralGameState,
  reason: 'checkpoint' | 'manual',
): SavedGameDataV2 {
  return {
    version: 2,
    savedAt: new Date().toISOString(),
    reason,
    playerTransform: {
      x: Number(LIVE_PLAYER_POS.x.toFixed(2)),
      y: Number(LIVE_PLAYER_POS.y.toFixed(2)),
      z: Number(LIVE_PLAYER_POS.z.toFixed(2)),
      yaw: Number((Number.isFinite(LIVE_PLAYER_POS.yaw) ? LIVE_PLAYER_POS.yaw : Math.PI).toFixed(4)),
    },
    wallet: state.wallet,
    inventory: state.inventory,
    ownedCosmeticIds: state.ownedCosmeticIds,
    equippedCosmeticIds: state.equippedCosmeticIds,
    reputation: state.reputation,
    fame: state.fame,
    gossip: state.gossip,
    activeTitleId: state.activeTitleId,
    unlockedTitleIds: state.unlockedTitleIds,
    showTitleAbovePlayer: state.showTitleAbovePlayer,
    missionStage: state.missionStage,
    damageControlStage: state.damageControlStage,
    questStates: state.questStates,
    trackedQuestId: state.trackedQuestId,
    droppedParcelPosition: state.droppedParcelPosition,
    hasDroppedParcelInRain: state.hasDroppedParcelInRain,
    droppedSnackPosition: state.droppedSnackPosition,
    discoveredClueIds: state.discoveredClueIds,
    collectedItemIds: state.collectedItemIds,
    eavesdropCount: state.eavesdropCount,
    carromWins: state.carromWins,
    footballGoalsScored: state.footballGoalsScored,
    festivalTasksCompleted: state.festivalTasksCompleted,
    chairNudgeCount: state.chairNudgeCount,
    teaPurchasedCount: state.teaPurchasedCount,
    unpaidTeaCount: state.unpaidTeaCount,
    dayNumber: state.dayNumber,
    timeOfDay: state.timeOfDay,
    weather: state.weather,
    settings: state.settings,
    ownedDecorIds: state.ownedDecorIds,
    equippedDecorIds: state.equippedDecorIds,
    photos: state.photos,
    tutorialSeen: state.tutorialSeen,
    completionSeen: state.completionSeen,
    worldMemory: state.worldMemory,
    npcTrust: state.npcTrust,
  };
}

function createInitialStoreState(): CentralGameState {
  const storedSettings = readSettingsFromStorage();
  const parsedSave = readSaveFromStorage();

  if (parsedSave.status === 'ok') {
    return {
      ...initialState,
      settings: storedSettings,
      mouseSensitivity: storedSettings.cameraSensitivity,
      savedGameSummary: parsedSave.data,
      isMainMenuOpen: true,
      isContinuePromptOpen: false,
      lastSavedAt: parsedSave.data.savedAt,
      lastSaveReason: parsedSave.data.reason,
      notifications: parsedSave.migratedFromV1
        ? [
            {
              id: 1,
              text: 'Migrated your v1 Kavala save to v2 local storage format.',
              tone: 'info',
            },
          ]
        : [],
      nextNotificationId: parsedSave.migratedFromV1 ? 2 : 1,
    };
  }

  if (parsedSave.status === 'corrupted') {
    return {
      ...initialState,
      settings: storedSettings,
      mouseSensitivity: storedSettings.cameraSensitivity,
      isMainMenuOpen: true,
      notifications: [
        {
          id: 1,
          text: 'Corrupted local save was skipped safely — starting fresh Day 1 in Kavala!',
          tone: 'comedy',
        },
      ],
      nextNotificationId: 2,
    };
  }

  return {
    ...initialState,
    settings: storedSettings,
    mouseSensitivity: storedSettings.cameraSensitivity,
    isMainMenuOpen: true,
  };
}

type GameAction =
  | { type: 'OPEN_DIALOGUE'; nodeId: string; npcId?: string | null; entryId?: string }
  | { type: 'CLOSE_DIALOGUE' }
  | { type: 'APPLY_DIALOGUE_ACTION'; action: DialogueAction }
  | { type: 'PICKUP_PARCEL' }
  | { type: 'DROP_PARCEL'; position: Vec3Tuple }
  | { type: 'RECOVER_DROPPED_PARCEL' }
  | { type: 'WRONG_PARCEL_DELIVERY'; houseName: string }
  | { type: 'OPEN_BLACKBOARD' }
  | { type: 'CLOSE_BLACKBOARD' }
  | { type: 'SET_SITTING_BENCH'; sitting: boolean }
  | { type: 'ORDER_TEA'; drink: 'chaya' | 'kattan'; onCredit: boolean }
  | { type: 'PAY_CREDIT_TAB' }
  | { type: 'COMPLETE_EAVESDROP' }
  | { type: 'COLLECT_WORLD_ITEM'; collectibleId: string }
  | { type: 'INSPECT_LOUDSPEAKER' }
  | { type: 'PLAY_CARROM_MATCH' }
  | { type: 'SCORE_FOOTBALL_GOAL' }
  | { type: 'COMPLETE_FESTIVAL_TASK' }
  | {
      type: 'OPEN_MINI_GAME';
      game: 'carrom' | 'mic_check' | 'football' | 'bus_travel' | 'home_decor';
    }
  | { type: 'CLOSE_MINI_GAME' }
  | { type: 'COMPLETE_CARROM_MINIGAME' }
  | { type: 'COMPLETE_MIC_CHECK_MINIGAME' }
  | { type: 'COMPLETE_FOOTBALL_MINIGAME'; goalsScored: number; shotsTaken: number }
  | {
      type: 'RIDE_KSRTC_BUS';
      stopId: string;
      fare: number;
      targetPos: Vec3Tuple;
      targetYaw: number;
      stopName: string;
      isHomeRoute?: boolean;
    }
  | { type: 'BUY_HOME_DECOR'; decorId: HomeDecorId }
  | { type: 'TOGGLE_EQUIP_DECOR'; decorId: HomeDecorId }
  | { type: 'OPEN_PHOTO_MODE' }
  | { type: 'CLOSE_PHOTO_MODE' }
  | { type: 'SAVE_PHOTO'; dataUrl: string; filter: PhotoFilter; caption: string }
  | { type: 'DELETE_PHOTO'; photoId: string }
  | { type: 'OPEN_TUTORIAL' }
  | { type: 'CLOSE_TUTORIAL' }
  | { type: 'OPEN_COMPLETION' }
  | { type: 'CLOSE_COMPLETION' }
  | { type: 'COLLECT_STORY_LORE'; loreId: StoryLoreId }
  | { type: 'INSPECT_VAYANASHALA_ARCHIVE' }
  | { type: 'TOGGLE_BICYCLE' }
  | { type: 'DISMISS_CINEMATIC' }
  | { type: 'TRIGGER_OPENING_CINEMATIC' }
  | { type: 'PLAY_CHAPTER_INTRO'; chapter: StoryChapterNumber }
  | { type: 'PLAY_FLASHBACK'; flashbackId: keyof typeof FLASHBACK_SEQUENCES }
  | { type: 'SOLVE_EVIDENCE_COMPARISON' }
  | { type: 'EXIT_ARCHIVE' }
  | { type: 'READ_ARCHIVE_REGISTER' }
  | { type: 'CELEBRATE_FESTIVAL_CROWD' }
  | { type: 'BUY_SNACK_PARCEL' }
  | { type: 'TRIGGER_CROW_ATTACK'; isDebug?: boolean }
  | { type: 'RESOLVE_CROW_ATTACK'; defended: boolean }
  | { type: 'RECOVER_DROPPED_SNACK' }
  | { type: 'OPEN_PHONE'; tab?: PhoneAppId }
  | { type: 'CLOSE_PHONE' }
  | { type: 'SET_PHONE_TAB'; tab: PhoneAppId }
  | { type: 'OPEN_SHOP'; shopId: ShopId }
  | { type: 'CLOSE_SHOP' }
  | { type: 'BUY_SHOP_ITEM'; itemId: InventoryItemId; useCredit: boolean }
  | { type: 'REPAY_CREDIT'; amount: number | 'all' }
  | { type: 'USE_INVENTORY_ITEM'; itemId: InventoryItemId }
  | { type: 'OPEN_MISSIONS_MODAL' }
  | { type: 'CLOSE_MISSIONS_MODAL' }
  | { type: 'ACCEPT_QUEST'; questId: string }
  | { type: 'ABANDON_QUEST'; questId: string }
  | { type: 'RESTART_QUEST'; questId: string }
  | { type: 'SET_TRACKED_QUEST'; questId: string | null }
  | { type: 'CHECK_WEDDING_DELIVERY'; houseId: string; houseName: string }
  | { type: 'BUS_STOP_CHECKED' }
  | { type: 'NUDGE_COMEDY_CHAIR' }
  | { type: 'PET_STRAY_DOG' }
  | { type: 'TRIGGER_INCONVENIENT_CALL'; reason: 'slip' | 'sprint' }
  | { type: 'DISMISS_COMEDY_CALL' }
  | { type: 'TICK_EVENTS'; dt: number }
  | { type: 'TRIGGER_EVENT_DEBUG'; eventId: EnvironmentalEventId }
  | { type: 'STOP_EVENT_DEBUG'; eventId: EnvironmentalEventId }
  | { type: 'TOGGLE_AUTO_EVENTS' }
  | { type: 'SPLASH_PLAYER_FROM_BUS' }
  | { type: 'SET_ACTIVE_TITLE'; titleId: KavalaTitleId | null }
  | { type: 'SET_SHOW_TITLE_ABOVE_PLAYER'; show: boolean }
  | { type: 'DISMISS_REPUTATION_POPUP'; id: number }
  | { type: 'SET_PAUSED'; paused: boolean }
  | { type: 'TOGGLE_PAUSED' }
  | { type: 'SET_POINTER_LOCKED'; locked: boolean }
  | { type: 'SET_TIME_OF_DAY'; timeOfDay: TimeOfDay }
  | { type: 'TOGGLE_TIME_OF_DAY' }
  | { type: 'SET_WEATHER'; weather: WeatherMode }
  | { type: 'CYCLE_WEATHER' }
  | { type: 'SET_CURRENT_ZONE'; zoneName: string }
  | { type: 'SET_MOUSE_SENSITIVITY'; sensitivity: number }
  | { type: 'SET_NEARBY_INTERACTABLE'; target: InteractableInfo | null }
  | { type: 'PUSH_NOTIFICATION'; text: string; tone: GameNotification['tone'] }
  | { type: 'DISMISS_NOTIFICATION'; id: number }
  | { type: 'RESET_PLAYER_POSITION' }
  | { type: 'RESET_MISSION' }
  | { type: 'UPDATE_SETTINGS'; partial: Partial<GameSettings> }
  | {
      type: 'MARK_SAVED';
      savedAt: string;
      reason: 'checkpoint' | 'manual';
      snapshot: SavedGameDataV2;
    }
  | { type: 'LOAD_SAVED_GAME'; data: SavedGameDataV2 }
  | { type: 'START_NEW_GAME' }
  | { type: 'DISMISS_CONTINUE_PROMPT' }
  | { type: 'OPEN_MAIN_MENU' }
  | { type: 'RESUME_FROM_MAIN_MENU' }
  | { type: 'TRIGGER_INTERACT_ANIM' }
  | {
      type: 'GRANT_MULTIPLAYER_REWARD';
      rewardId: string;
      source: 'coop_parcel' | 'carrom_match';
      money: number;
      respect: number;
      fame: number;
      message: string;
    };

function addStoryFlag(flags: readonly StoryFlagId[], flag: StoryFlagId): readonly StoryFlagId[] {
  return flags.includes(flag) ? flags : [...flags, flag];
}

function withNotification(
  state: CentralGameState,
  text: string,
  tone: GameNotification['tone'],
): CentralGameState {
  const id = state.nextNotificationId;
  const trimmed = state.notifications.slice(-2);
  return {
    ...state,
    notifications: [...trimmed, { id, text, tone }],
    nextNotificationId: id + 1,
  };
}

function syncUnlockedTitles(state: CentralGameState): CentralGameState {
  const evaluated = evaluateUnlockedTitles({
    missionStage: state.missionStage,
    damageControlStage: state.damageControlStage,
    teaPurchasedCount: state.teaPurchasedCount,
    unpaidTeaCount: state.unpaidTeaCount,
    discoveredClueIds: state.discoveredClueIds,
    footballGoalsScored: state.footballGoalsScored,
    festivalTasksCompleted: state.festivalTasksCompleted,
    fame: state.fame,
  });

  const newlyUnlocked = evaluated.filter((id) => !state.unlockedTitleIds.includes(id));
  if (newlyUnlocked.length === 0) {
    return state;
  }

  const merged = [...state.unlockedTitleIds, ...newlyUnlocked];
  const latestTitleId = newlyUnlocked[newlyUnlocked.length - 1] ?? state.activeTitleId;
  const titleLabel = latestTitleId ? KAVALA_TITLE_MAP[latestTitleId].label : '';

  return withNotification(
    {
      ...state,
      unlockedTitleIds: merged,
      activeTitleId: latestTitleId,
    },
    `Title Unlocked: "${titleLabel}"!`,
    'success',
  );
}

function triggerReputationEvent(
  state: CentralGameState,
  eventId: ReputationEventId,
): CentralGameState {
  const res = applyReputationEvent(
    { reputation: state.reputation, fame: state.fame, gossip: state.gossip },
    eventId,
  );

  let nextState: CentralGameState = {
    ...state,
    reputation: res.stats.reputation,
    fame: res.stats.fame,
    gossip: res.stats.gossip,
  };

  if (
    res.actualRespectDelta !== 0 ||
    res.actualFameDelta !== 0 ||
    res.actualGossipDelta !== 0
  ) {
    const popupId = nextState.nextPopupId;
    nextState = {
      ...nextState,
      reputationPopups: [
        ...nextState.reputationPopups.slice(-2),
        {
          id: popupId,
          respectDelta: res.actualRespectDelta,
          fameDelta: res.actualFameDelta,
          gossipDelta: res.actualGossipDelta,
          label: res.label,
        },
      ],
      nextPopupId: popupId + 1,
    };
  }

  if (
    nextState.gossip >= GOSSIP_RUMOR_THRESHOLD &&
    nextState.damageControlStage === 'inactive'
  ) {
    const nextFlags = addStoryFlag(nextState.worldMemory.storyFlags, 'spread_gossip_about_player');
    nextState = withNotification(
      {
        ...nextState,
        damageControlStage: 'investigate_speaker',
        worldMemory: { ...nextState.worldMemory, storyFlags: nextFlags },
      },
      'GOSSIP ALERT: Rumor blames YOU for breaking the Kavala Junction loudspeaker! Inspect the pole [E].',
      'comedy',
    );
  } else if (nextState.gossip >= GOSSIP_RUMOR_THRESHOLD) {
    nextState = {
      ...nextState,
      worldMemory: {
        ...nextState.worldMemory,
        storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'spread_gossip_about_player'),
      },
    };
  }

  return syncUnlockedTitles(nextState);
}

function withWallet(state: CentralGameState, nextWallet: PattupettiWallet): CentralGameState {
  return {
    ...state,
    wallet: nextWallet,
    money: nextWallet.currentMoney,
  };
}

function processQuestEvent(
  state: CentralGameState,
  event: QuestWorldEvent,
): CentralGameState {
  const hasSnackParcel = state.inventory.some((item) => item.id === 'snack_parcel');
  const isBusActive = isEventActive(state.eventManager, 'ksrtc_bus');
  const result = evaluateQuestEvent(state.questStates, event, {
    hasSnackParcel,
    isBusActive,
  });

  if (
    result.completedQuests.length === 0 &&
    result.failedQuests.length === 0 &&
    !result.consumedSnackParcel &&
    result.nextStates === state.questStates
  ) {
    return state;
  }

  let next: CentralGameState = {
    ...state,
    questStates: result.nextStates,
    inventory: result.consumedSnackParcel
      ? consumeItemFromInventory(state.inventory, 'snack_parcel', 1)
      : state.inventory,
  };

  for (const quest of result.completedQuests) {
    if (quest.id !== 'tea_shop_parcel') {
      const nextWallet = recordEarnings(
        next.wallet,
        quest.rewardMoney,
        `Mission: ${quest.title}`,
        next.dayNumber,
        next.timeOfDay,
      );
      const nextRespect = clampReputationStat(
        next.reputation + quest.reputationEffects.respectDelta,
        REPUTATION_LIMITS.reputation.min,
        REPUTATION_LIMITS.reputation.max,
      );
      const nextFame = clampReputationStat(
        next.fame + quest.reputationEffects.fameDelta,
        REPUTATION_LIMITS.fame.min,
        REPUTATION_LIMITS.fame.max,
      );
      const nextGossip = clampReputationStat(
        next.gossip + quest.reputationEffects.gossipDelta,
        REPUTATION_LIMITS.gossip.min,
        REPUTATION_LIMITS.gossip.max,
      );
      const rDelta = nextRespect - next.reputation;
      const fDelta = nextFame - next.fame;
      const gDelta = nextGossip - next.gossip;
      const popupId = next.nextPopupId;
      next = withNotification(
        withWallet(
          {
            ...next,
            reputation: nextRespect,
            fame: nextFame,
            gossip: nextGossip,
            reputationPopups: [
              ...next.reputationPopups.slice(-2),
              {
                id: popupId,
                respectDelta: rDelta,
                fameDelta: fDelta,
                gossipDelta: gDelta,
                label: quest.title,
              },
            ],
            nextPopupId: popupId + 1,
          },
          nextWallet,
        ),
        `Mission Completed: ${quest.title}! (+₹${quest.rewardMoney})`,
        'success',
      );
    }
    if (next.trackedQuestId === quest.id) {
      const nextActive = Object.keys(next.questStates).find(
        (id) => next.questStates[id]?.status === 'active',
      );
      next = { ...next, trackedQuestId: nextActive ?? null };
    }
  }

  for (const quest of result.failedQuests) {
    const nextRespect = clampReputationStat(
      next.reputation - 4,
      REPUTATION_LIMITS.reputation.min,
      REPUTATION_LIMITS.reputation.max,
    );
    const nextGossip = clampReputationStat(
      next.gossip + 10,
      REPUTATION_LIMITS.gossip.min,
      REPUTATION_LIMITS.gossip.max,
    );
    next = withNotification(
      {
        ...next,
        reputation: nextRespect,
        gossip: nextGossip,
      },
      `Mission Failed: ${quest.title} — Restart anytime from Quests [Q].`,
      'comedy',
    );
  }

  const allCompleted = QUEST_CATALOG.every((q) => next.questStates[q.id]?.status === 'completed');
  if (allCompleted && !next.completionSeen) {
    next = withNotification(
      {
        ...next,
        isCompletionOpen: true,
        completionSeen: true,
      },
      '🏆 Legend of Kavala! All 11 town missions completed!',
      'success',
    );
  }

  return syncUnlockedTitles(next);
}

function computeEquippedCosmetics(ids: readonly InventoryItemId[]): EquippedCosmetics {
  return {
    munduColor: DEFAULT_EQUIPPED_COSMETICS.munduColor,
    kasavuColor: ids.includes('cosmetic_royal_kasavu')
      ? '#6d28d9'
      : DEFAULT_EQUIPPED_COSMETICS.kasavuColor,
    shirtColor: ids.includes('cosmetic_blue_shirt')
      ? '#28588f'
      : DEFAULT_EQUIPPED_COSMETICS.shirtColor,
    thorthuColor: ids.includes('cosmetic_crimson_thorthu')
      ? '#b82828'
      : DEFAULT_EQUIPPED_COSMETICS.thorthuColor,
    hasShades: ids.includes('cosmetic_aviators'),
  };
}

function applyMorningTransition(
  state: CentralGameState,
  nextTime: TimeOfDay,
): CentralGameState {
  const isNewMorning = state.timeOfDay === 'night' && nextTime === 'day';
  const nextDay = isNewMorning ? state.dayNumber + 1 : state.dayNumber;
  const nextHeadlines = isNewMorning
    ? computeHeadlinesForState({
        ...state,
        dayNumber: nextDay,
      })
    : state.morningHeadlines;

  // Switching to morning ends an evening power cut cleanly
  const eventManager =
    nextTime === 'day' && isEventActive(state.eventManager, 'power_cut')
      ? stopEventManually(state.eventManager, 'power_cut')
      : state.eventManager;

  const text = isNewMorning
    ? `Day ${nextDay} Morning — Chaya Kada Blackboard updated!`
    : TIME_LABELS[nextTime];

  let next = withNotification(
    {
      ...state,
      timeOfDay: nextTime,
      dayNumber: nextDay,
      morningHeadlines: nextHeadlines,
      eventManager,
    },
    text,
    'comedy',
  );

  if (isNewMorning && state.wallet.outstandingCredit > 0) {
    next = triggerReputationEvent(next, 'kadam_overdue');
  }

  return next;
}

function buildDialogueContext(state: CentralGameState, npcId?: string): DialogueContext {
  return {
    missionStage: state.missionStage,
    damageControlStage: state.damageControlStage,
    weather: state.weather,
    timeOfDay: state.timeOfDay,
    reputation: state.reputation,
    fame: state.fame,
    gossip: state.gossip,
    isPlayerWet: state.playerWetSeconds > 0,
    isPowerCutActive: isEventActive(state.eventManager, 'power_cut'),
    talkCount: npcId ? (state.npcTalkCounts[npcId] ?? 0) : 0,
    lastEntryId: npcId ? state.lastNpcEntryIds[npcId] : undefined,
    storyChapter: state.worldMemory.storyChapter,
    discoveredLoreIds: state.worldMemory.discoveredLoreIds,
    npcTrust: npcId ? (state.npcTrust[npcId] ?? 20) : 20,
    storyFlags: state.worldMemory.storyFlags,
    completedQuests: Object.keys(state.questStates).filter(
      (qid) => state.questStates[qid]?.status === 'completed',
    ),
    earnedEnding: state.worldMemory.earnedEnding ?? null,
  };
}

const SAFE_CHECKPOINT_ACTIONS = new Set<GameAction['type']>([
  'APPLY_DIALOGUE_ACTION',
  'PICKUP_PARCEL',
  'RECOVER_DROPPED_PARCEL',
  'WRONG_PARCEL_DELIVERY',
  'ORDER_TEA',
  'PAY_CREDIT_TAB',
  'COMPLETE_EAVESDROP',
  'COLLECT_WORLD_ITEM',
  'INSPECT_LOUDSPEAKER',
  'PLAY_CARROM_MATCH',
  'SCORE_FOOTBALL_GOAL',
  'COMPLETE_FESTIVAL_TASK',
  'COMPLETE_CARROM_MINIGAME',
  'COMPLETE_MIC_CHECK_MINIGAME',
  'BUY_SNACK_PARCEL',
  'RESOLVE_CROW_ATTACK',
  'RECOVER_DROPPED_SNACK',
  'BUY_SHOP_ITEM',
  'REPAY_CREDIT',
  'USE_INVENTORY_ITEM',
  'ACCEPT_QUEST',
  'ABANDON_QUEST',
  'RESTART_QUEST',
  'SET_TRACKED_QUEST',
  'CHECK_WEDDING_DELIVERY',
  'BUS_STOP_CHECKED',
  'SET_ACTIVE_TITLE',
  'SET_SHOW_TITLE_ABOVE_PLAYER',
  'SET_TIME_OF_DAY',
  'TOGGLE_TIME_OF_DAY',
  'SET_WEATHER',
  'CYCLE_WEATHER',
  'RESET_PLAYER_POSITION',
]);

function gameReducer(state: CentralGameState, action: GameAction): CentralGameState {
  const next = reduceGameAction(state, action);
  if (next === state) return state;
  if (SAFE_CHECKPOINT_ACTIONS.has(action.type)) {
    return {
      ...next,
      checkpointSeq: next.checkpointSeq + 1,
    };
  }
  return next;
}

function reduceGameAction(state: CentralGameState, action: GameAction): CentralGameState {
  switch (action.type) {
    case 'OPEN_DIALOGUE': {
      const npcId = action.npcId !== undefined ? action.npcId : state.activeNpcId;
      const nextTalkCounts =
        npcId && action.entryId
          ? { ...state.npcTalkCounts, [npcId]: (state.npcTalkCounts[npcId] ?? 0) + 1 }
          : state.npcTalkCounts;
      const nextLastEntries =
        npcId && action.entryId
          ? { ...state.lastNpcEntryIds, [npcId]: action.entryId }
          : state.lastNpcEntryIds;
      const nextNpcTrust =
        npcId && action.entryId
          ? { ...state.npcTrust, [npcId]: Math.min(100, (state.npcTrust[npcId] ?? 20) + 3) }
          : state.npcTrust;

      const openedState: CentralGameState = {
        ...state,
        activeDialogueNodeId: action.nodeId,
        activeNpcId: npcId,
        npcTalkCounts: nextTalkCounts,
        lastNpcEntryIds: nextLastEntries,
        npcTrust: nextNpcTrust,
        isRidingBicycle: false,
        isPaused: false,
      };
      return npcId
        ? processQuestEvent(openedState, { type: 'npc_talked', npcId })
        : openedState;
    }

    case 'CLOSE_DIALOGUE':
      return {
        ...state,
        activeDialogueNodeId: null,
        activeNpcId: null,
      };

    case 'APPLY_DIALOGUE_ACTION': {
      if (action.action === 'accept_parcel_mission') {
        if (state.missionStage !== 'not_started') return state;
        const accepted = withNotification(
          {
            ...state,
            missionStage: 'collect_parcel',
            trackedQuestId: 'tea_shop_parcel',
          },
          `Mission Started: ${FIRST_MISSION.title}`,
          'info',
        );
        return processQuestEvent(accepted, { type: 'main_parcel_accepted' });
      }

      if (action.action === 'complete_delivery') {
        if (state.missionStage !== 'deliver_parcel' || state.droppedParcelPosition !== null) {
          return state;
        }
        const nextWallet = recordEarnings(
          state.wallet,
          FIRST_MISSION.rewardMoney,
          'Menon House Parcel Delivery',
          state.dayNumber,
          state.timeOfDay,
        );
        const completed = withNotification(
          withWallet(
            {
              ...state,
              missionStage: 'completed',
              inventory: consumeItemFromInventory(state.inventory, 'tea_shop_parcel', 1),
              worldMemory: {
                ...state.worldMemory,
                storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'helped_kunjuettan_parcel'),
              },
            },
            nextWallet,
          ),
          `Delivered! +₹${FIRST_MISSION.rewardMoney} earned at Menon House!`,
          'success',
        );
        return processQuestEvent(
          triggerReputationEvent(completed, 'parcel_delivered_clean'),
          { type: 'main_parcel_delivered' },
        );
      }

      if (action.action === 'gift_bicycle_kunjuettan') {
        const mem = 'Received Kunjuettan’s vintage brass-bell Vellimala bicycle ([B] to ride).';
        const memories = state.worldMemory.memoriesRecorded.includes(mem)
          ? state.worldMemory.memoriesRecorded
          : [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24);
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          hasBicycle: true,
          memoriesRecorded: memories,
        };
        return withNotification(
          {
            ...state,
            worldMemory: nextWorldMemory,
            npcTrust: {
              ...state.npcTrust,
              kunjuettan: Math.min(100, (state.npcTrust.kunjuettan ?? 45) + 10),
            },
          },
          '🚲 Uncle Kunjuettan gifted his vintage cycle! Press [B] anytime on streets to ride!',
          'success',
        );
      }

      if (action.action === 'advance_chapter_2') {
        const mem = 'Chapter 1 Complete: Returned home & delivered Chaya Kada Express parcel.';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          hasBicycle: true,
          storyChapter: 2,
          completedChapters: state.worldMemory.completedChapters.includes(1)
            ? state.worldMemory.completedChapters
            : [...state.worldMemory.completedChapters, 1],
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        return {
          ...state,
          worldMemory: nextWorldMemory,
          morningHeadlines: computeHeadlinesForState({ ...state, worldMemory: nextWorldMemory }),
          activeCinematic: buildChapterCinematic(2),
        };
      }

      if (action.action === 'advance_chapter_3') {
        const mem = 'Found the 1988 Studio Photo & unlocked the upper Vayanashala Reading Archive.';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyChapter: 3,
          readingRoomUnlocked: true,
          completedChapters: state.worldMemory.completedChapters.includes(2)
            ? state.worldMemory.completedChapters
            : [...state.worldMemory.completedChapters, 2],
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        return {
          ...state,
          worldMemory: nextWorldMemory,
          morningHeadlines: computeHeadlinesForState({ ...state, worldMemory: nextWorldMemory }),
          activeCinematic: buildChapterCinematic(3),
        };
      }

      if (action.action === 'reconnect_roshith_ch3') {
        const mem = 'Reconnected with childhood friend Roshith at Parambu Football Ground!';
        const already = state.worldMemory.memoriesRecorded.includes(mem);
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          memoriesRecorded: already
            ? state.worldMemory.memoriesRecorded
            : [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        return withNotification(
          {
            ...state,
            reputation: already
              ? state.reputation
              : clampReputationStat(state.reputation + 6, 0, 100),
            worldMemory: nextWorldMemory,
            npcTrust: {
              ...state.npcTrust,
              npc_roshith: already
                ? (state.npcTrust.npc_roshith ?? 22)
                : Math.min(100, (state.npcTrust.npc_roshith ?? 22) + 18),
            },
          },
          '⚽ Reconciled with childhood friend Roshith! (+18 Trust, +6 Respect)',
          'success',
        );
      }

      if (action.action === 'advance_chapter_4') {
        const helpedPreviously =
          state.reputation >= 20 ||
          state.teaPurchasedCount >= 3 ||
          (state.npcTrust.npc_roshith ?? 22) >= 35;
        const mem = helpedPreviously
          ? 'Chapter 4 Storm Crisis: Heavy rain & blackout struck Utsava—past friendships rallied help!'
          : 'Chapter 4 Storm Crisis: Heavy rain & blackout hit Utsava with strained village trust.';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyChapter: 4,
          completedChapters: state.worldMemory.completedChapters.includes(3)
            ? state.worldMemory.completedChapters
            : [...state.worldMemory.completedChapters, 3],
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        return withNotification(
          {
            ...state,
            weather: 'heavy_rain',
            timeOfDay: state.timeOfDay === 'day' ? 'evening' : state.timeOfDay,
            eventManager: triggerEventManually(state.eventManager, 'power_cut'),
            worldMemory: nextWorldMemory,
            npcTrust: {
              ...state.npcTrust,
              npc_unniyettan: Math.min(100, (state.npcTrust.npc_unniyettan ?? 20) + 12),
            },
            morningHeadlines: computeHeadlinesForState({ ...state, worldMemory: nextWorldMemory }),
            activeCinematic: buildChapterCinematic(4),
          },
          '⛈ Chapter 4 Crisis: Heavy monsoon & KSEB power cut hit Kavala! Reach 50%+ Utsava Readiness!',
          'comedy',
        );
      }

      if (action.action === 'advance_chapter_5') {
        const readiness = computeFestivalReadiness({
          questStates: state.questStates,
          discoveredLoreCount: state.worldMemory.discoveredLoreIds.length,
          festivalTasksCompleted: state.festivalTasksCompleted,
          carromWins: state.carromWins,
          footballGoalsScored: state.footballGoalsScored,
        });
        if (readiness < 50) {
          return withNotification(
            state,
            `Festival Readiness is ${readiness}% — complete errands, Carrom, Football, Mic Check or lore items until 50%+!`,
            'comedy',
          );
        }
        const mem = `Vellimala reached ${readiness}% Festival Readiness! Confronted the 1998 secret.`;
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyChapter: 5,
          completedChapters: state.worldMemory.completedChapters.includes(4)
            ? state.worldMemory.completedChapters
            : [...state.worldMemory.completedChapters, 4],
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        return {
          ...state,
          worldMemory: nextWorldMemory,
          npcTrust: {
            ...state.npcTrust,
            npc_appu: Math.min(100, (state.npcTrust.npc_appu ?? 28) + 12),
          },
          morningHeadlines: computeHeadlinesForState({ ...state, worldMemory: nextWorldMemory }),
          activeCinematic: buildChapterCinematic(5),
        };
      }

      if (action.action === 'resolve_dispute_mediate' || action.action === 'resolve_dispute_expose') {
        const isMediate = action.action === 'resolve_dispute_mediate';
        const mem = isMediate
          ? 'Quiet Truce: Chandrettan, Unni & Teacher healed; bazaar gossips grumbled over secrecy.'
          : 'Open Truth: Chandran & Madhavan honored publicly; Saraswathi Teacher felt pained by gossip.';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyChapter: 6,
          disputeResolution: isMediate ? 'mediate_peace' : 'expose_publicly',
          completedChapters: state.worldMemory.completedChapters.includes(5)
            ? state.worldMemory.completedChapters
            : [...state.worldMemory.completedChapters, 5],
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        const respectBoost = isMediate ? 16 : 8;
        const fameBoost = isMediate ? 8 : 18;
        const gossipShift = isMediate ? -10 : 8;
        return {
          ...state,
          reputation: clampReputationStat(state.reputation + respectBoost, 0, 100),
          fame: clampReputationStat(state.fame + fameBoost, 0, 100),
          gossip: clampReputationStat(state.gossip + gossipShift, 0, 100),
          worldMemory: nextWorldMemory,
          npcTrust: isMediate
            ? {
                ...state.npcTrust,
                npc_chandran: Math.min(100, (state.npcTrust.npc_chandran ?? 35) + 18),
                npc_unniyettan: Math.min(100, (state.npcTrust.npc_unniyettan ?? 20) + 16),
                npc_saraswathi: Math.min(100, (state.npcTrust.npc_saraswathi ?? 40) + 12),
                npc_babu: Math.max(0, (state.npcTrust.npc_babu ?? 22) - 6),
                npc_saji: Math.max(0, (state.npcTrust.npc_saji ?? 26) - 5),
              }
            : {
                ...state.npcTrust,
                npc_chandran: Math.min(100, (state.npcTrust.npc_chandran ?? 35) + 10),
                npc_unniyettan: Math.min(100, (state.npcTrust.npc_unniyettan ?? 20) + 12),
                npc_appu: Math.min(100, (state.npcTrust.npc_appu ?? 28) + 14),
                npc_babu: Math.min(100, (state.npcTrust.npc_babu ?? 22) + 12),
                npc_roshith: Math.min(100, (state.npcTrust.npc_roshith ?? 22) + 10),
                npc_saraswathi: Math.max(0, (state.npcTrust.npc_saraswathi ?? 40) - 14),
                kunjuettan: Math.max(0, (state.npcTrust.kunjuettan ?? 45) - 6),
              },
          morningHeadlines: computeHeadlinesForState({ ...state, worldMemory: nextWorldMemory }),
          activeCinematic: buildChapterCinematic(6),
        };
      }

      if (
        action.action === 'choose_purpose_library' ||
        action.action === 'choose_purpose_youth_hub' ||
        action.action === 'choose_purpose_archive' ||
        action.action === 'choose_purpose_tea_coop'
      ) {
        const purpose =
          action.action === 'choose_purpose_library'
            ? 'heritage_library'
            : action.action === 'choose_purpose_youth_hub'
              ? 'youth_cultural_hub'
              : action.action === 'choose_purpose_tea_coop'
                ? 'village_tea_cooperative'
                : 'quiet_archive';
        const readiness = computeFestivalReadiness({
          questStates: state.questStates,
          discoveredLoreCount: state.worldMemory.discoveredLoreIds.length,
          festivalTasksCompleted: state.festivalTasksCompleted,
          carromWins: state.carromWins,
          footballGoalsScored: state.footballGoalsScored,
        });
        const completedQuestsCount = Object.values(state.questStates).filter(
          (q) => q.status === 'completed',
        ).length;
        const earnedEnding = evaluateEarnedEnding({
          reputation: clampReputationStat(state.reputation + 15, 0, 100),
          readiness,
          discoveredLoreCount: state.worldMemory.discoveredLoreIds.length,
          storyFlags: state.worldMemory.storyFlags,
          disputeResolution: state.worldMemory.disputeResolution,
          npcTrust: state.npcTrust,
          completedQuestsCount,
        });
        const mem = `Dedicated Vayanashala Reading Room (${purpose.replace('_', ' ')}) at Nammude Naadu Finale — Ending: ${earnedEnding}!`;
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          vayanashalaPurpose: purpose,
          endingUnlocked: purpose,
          earnedEnding,
          completedChapters: state.worldMemory.completedChapters.includes(6)
            ? state.worldMemory.completedChapters
            : [...state.worldMemory.completedChapters, 6],
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        const roshithReconnected =
          (state.npcTrust.npc_roshith ?? 22) >= 35 ||
          state.worldMemory.memoriesRecorded.some((m) => m.includes('Roshith'));
        const endingSeq = buildEndingCinematic(
          purpose,
          readiness,
          state.worldMemory.disputeResolution,
          {
            witnessCount: state.worldMemory.witnessIdsRecorded.length,
            teaRevived: state.teaPurchasedCount >= 3,
            roshithReconnected,
            storyFlags: state.worldMemory.storyFlags,
            earnedEnding,
          },
        );
        return syncUnlockedTitles({
          ...state,
          reputation: clampReputationStat(state.reputation + 15, 0, 100),
          fame: clampReputationStat(state.fame + 20, 0, 100),
          worldMemory: nextWorldMemory,
          morningHeadlines: computeHeadlinesForState({ ...state, worldMemory: nextWorldMemory }),
          activeCinematic: endingSeq,
          checkpointSeq: state.checkpointSeq + 1,
        });
      }

      if (action.action === 'complete_damage_control') {
        if (state.damageControlStage !== 'prove_innocence') return state;
        const cleared = withNotification(
          {
            ...state,
            damageControlStage: 'completed',
            inventory: consumeItemFromInventory(state.inventory, 'item_crow_evidence', 1),
          },
          'Name Cleared! Crow blamed officially — Respect restored & Gossip cooled!',
          'success',
        );
        return processQuestEvent(
          triggerReputationEvent(cleared, 'damage_control_cleared'),
          { type: 'damage_control_cleared' },
        );
      }

      const witnessActionMap: Partial<Record<DialogueAction, WitnessAccountId>> = {
        record_witness_unni: 'witness_unni',
        record_witness_chandran: 'witness_chandran',
        record_witness_babu: 'witness_babu',
        record_witness_saji: 'witness_saji',
        record_witness_kuttappan: 'witness_kuttappan',
        record_witness_saraswathi: 'witness_saraswathi',
      };
      const witnessId = witnessActionMap[action.action];
      if (witnessId) {
        const witness = WITNESS_ACCOUNT_MAP[witnessId];
        const alreadyRecorded = state.worldMemory.witnessIdsRecorded.includes(witnessId);
        const nextWitnessIds = alreadyRecorded
          ? state.worldMemory.witnessIdsRecorded
          : [...state.worldMemory.witnessIdsRecorded, witnessId];
        const mem = `${witness.speakerName}’s ’98 Account: ${witness.headlineClaim}.`;
        const nextMemories = state.worldMemory.memoriesRecorded.includes(mem)
          ? state.worldMemory.memoriesRecorded
          : [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24);
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          witnessIdsRecorded: nextWitnessIds,
          memoriesRecorded: nextMemories,
        };
        const updatedState: CentralGameState = {
          ...state,
          worldMemory: nextWorldMemory,
          npcTrust: {
            ...state.npcTrust,
            [witness.npcId]: alreadyRecorded
              ? (state.npcTrust[witness.npcId] ?? 25)
              : Math.min(100, (state.npcTrust[witness.npcId] ?? 25) + 6),
          },
          morningHeadlines: computeHeadlinesForState({ ...state, worldMemory: nextWorldMemory }),
        };
        return alreadyRecorded
          ? updatedState
          : withNotification(
              updatedState,
              `🗣 ${witness.speakerName}’s ’98 Version Recorded (${nextWitnessIds.length}/6) — Check Story Journal [P]!`,
              'info',
            );
      }

      if (
        action.action === 'promise_keep_secret' ||
        action.action === 'promise_tell_truth' ||
        action.action === 'promise_investigate_first'
      ) {
        const flag: StoryFlagId =
          action.action === 'promise_keep_secret'
            ? 'secret_promise_kept'
            : action.action === 'promise_tell_truth'
              ? 'secret_truth_told'
              : 'secret_investigated_first';
        const mem =
          action.action === 'promise_keep_secret'
            ? 'Kept your promise to Chandrettan—refused to spill his ’98 secret to Unniyettan.'
            : action.action === 'promise_tell_truth'
              ? 'Told Unniyettan the raw ’98 truth directly (Chandran felt caught off-guard).'
              : 'Held judgment with Unniyettan until comparing every ’98 document & account.';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyFlags: addStoryFlag(state.worldMemory.storyFlags, flag),
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        const nextNpcTrust =
          action.action === 'promise_keep_secret'
            ? {
                ...state.npcTrust,
                npc_chandran: Math.min(100, (state.npcTrust.npc_chandran ?? 35) + 12),
                npc_unniyettan: Math.max(0, (state.npcTrust.npc_unniyettan ?? 20) - 6),
              }
            : action.action === 'promise_tell_truth'
              ? {
                  ...state.npcTrust,
                  npc_unniyettan: Math.min(100, (state.npcTrust.npc_unniyettan ?? 20) + 12),
                  npc_chandran: Math.max(0, (state.npcTrust.npc_chandran ?? 35) - 10),
                }
              : {
                  ...state.npcTrust,
                  npc_unniyettan: Math.min(100, (state.npcTrust.npc_unniyettan ?? 20) + 6),
                  npc_chandran: Math.min(100, (state.npcTrust.npc_chandran ?? 35) + 5),
                };
        return withNotification(
          {
            ...state,
            reputation: clampReputationStat(
              state.reputation + (action.action === 'promise_investigate_first' ? 6 : 4),
              0,
              100,
            ),
            worldMemory: nextWorldMemory,
            npcTrust: nextNpcTrust,
          },
          action.action === 'promise_keep_secret'
            ? '🤝 Kept promise to Chandrettan! Unniyettan remains suspicious.'
            : action.action === 'promise_tell_truth'
              ? '🗣 Told Unniyettan the truth! Relationships shifted at Chaya Kada.'
              : '🔍 Chose to investigate conflicting evidence before answering!',
          'info',
        );
      }

      if (
        action.action === 'flashback_appan_ask_why' ||
        action.action === 'flashback_appan_vow_guard'
      ) {
        const mem =
          action.action === 'flashback_appan_ask_why'
            ? 'Flashback Memory: Appan taught you silent kindness preserves people’s dignity.'
            : 'Flashback Memory: Vowed to young Appan that you would reopen Vayanashala someday.';
        return withNotification(
          {
            ...state,
            reputation: clampReputationStat(state.reputation + 5, 0, 100),
            worldMemory: {
              ...state.worldMemory,
              storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'flashback_appan_complete'),
              memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
            },
            npcTrust: {
              ...state.npcTrust,
              kunjuettan: Math.min(100, (state.npcTrust.kunjuettan ?? 45) + 8),
            },
          },
          '📼 Appan’s 1998 Memory unlocked! Speak to Kunjuettan for his special trust.',
          'success',
        );
      }

      if (
        action.action === 'flashback_football_pass' ||
        action.action === 'flashback_football_shoot'
      ) {
        const isPass = action.action === 'flashback_football_pass';
        const mem = isPass
          ? 'Flashback Memory: Passed cleanly to young Roshith on Parambu turf in 2016.'
          : 'Flashback Memory: Buried a top-corner monsoon free kick beside young Roshith.';
        return withNotification(
          {
            ...state,
            fame: clampReputationStat(state.fame + 5, 0, 100),
            worldMemory: {
              ...state.worldMemory,
              storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'flashback_football_complete'),
              memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
            },
            npcTrust: {
              ...state.npcTrust,
              npc_roshith: Math.min(100, (state.npcTrust.npc_roshith ?? 22) + (isPass ? 12 : 8)),
            },
          },
          '📼 Parambu Turf Flashback complete! (+Roshith Trust & +5 Fame)',
          'success',
        );
      }

      if (
        action.action === 'flashback_chaya_share' ||
        action.action === 'flashback_chaya_run'
      ) {
        const isShare = action.action === 'flashback_chaya_share';
        const mem = isShare
          ? 'Flashback Memory: Split hot pazhampori with Unniyettan under ’98 monsoon eaves.'
          : 'Flashback Memory: Ran beside Appan through ’98 storm toward Menon Lane.';
        return withNotification(
          {
            ...state,
            reputation: clampReputationStat(state.reputation + 5, 0, 100),
            worldMemory: {
              ...state.worldMemory,
              storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'flashback_chaya_rain_complete'),
              memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
            },
            npcTrust: {
              ...state.npcTrust,
              npc_chandran: Math.min(100, (state.npcTrust.npc_chandran ?? 35) + 10),
              npc_unniyettan: Math.min(
                100,
                (state.npcTrust.npc_unniyettan ?? 20) + (isShare ? 8 : 2),
              ),
            },
          },
          '📼 Monsoon Chaya Kada Flashback complete! (+Trust & +5 Respect)',
          'success',
        );
      }

      if (
        action.action === 'flashback_festival_drum' ||
        action.action === 'flashback_festival_singer'
      ) {
        const isDrum = action.action === 'flashback_festival_drum';
        const mem = isDrum
          ? 'Flashback Memory: Carried brass festival lamps to the ’94 Utsava chenda stage with Appu.'
          : 'Flashback Memory: Caught Appan humming old festival verses behind the tea stall marquee.';
        return withNotification(
          {
            ...state,
            reputation: clampReputationStat(state.reputation + 5, 0, 100),
            fame: clampReputationStat(state.fame + 6, 0, 100),
            worldMemory: {
              ...state.worldMemory,
              storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'flashback_festival_complete'),
              memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
            },
            npcTrust: {
              ...state.npcTrust,
              npc_appu: Math.min(100, (state.npcTrust.npc_appu ?? 24) + (isDrum ? 10 : 5)),
              kunjuettan: Math.min(100, (state.npcTrust.kunjuettan ?? 45) + (isDrum ? 4 : 9)),
            },
          },
          '📼 1994 Utsava Festival Night Flashback complete! (+Trust, +5 Respect & +6 Fame)',
          'success',
        );
      }

      if (
        action.action === 'flashback_rainy_notebook' ||
        action.action === 'flashback_rainy_boats'
      ) {
        const isNotebook = action.action === 'flashback_rainy_notebook';
        const mem = isNotebook
          ? 'Flashback Memory: Remembered Rasiya catching wet library notebook pages at the ’08 canal culvert.'
          : 'Flashback Memory: Remembered racing folded paper boats with Shibu down the flooded culvert.';
        return withNotification(
          {
            ...state,
            reputation: clampReputationStat(state.reputation + 5, 0, 100),
            worldMemory: {
              ...state.worldMemory,
              storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'flashback_rainy_complete'),
              memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
            },
            npcTrust: {
              ...state.npcTrust,
              npc_rasiya: Math.min(100, (state.npcTrust.npc_rasiya ?? 26) + (isNotebook ? 10 : 4)),
              npc_shibu: Math.min(100, (state.npcTrust.npc_shibu ?? 25) + (isNotebook ? 3 : 10)),
            },
          },
          '📼 2008 Rainy Canal Memories Flashback complete! (+Trust & +5 Respect)',
          'success',
        );
      }

      if (action.action === 'claim_kunjuettan_special_errand') {
        if (state.worldMemory.storyFlags.includes('kunjuettan_special_trust')) return state;
        const nextWallet = recordEarnings(
          state.wallet,
          75,
          'Appan Brass-Box Blessing',
          state.dayNumber,
          state.timeOfDay,
        );
        const mem = 'Kunjuettan entrusted Appan’s hidden ₹75 brass snuffbox savings to you.';
        return withNotification(
          withWallet(
            {
              ...state,
              reputation: clampReputationStat(state.reputation + 10, 0, 100),
              worldMemory: {
                ...state.worldMemory,
                storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'kunjuettan_special_trust'),
                memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
              },
              npcTrust: {
                ...state.npcTrust,
                kunjuettan: Math.min(100, (state.npcTrust.kunjuettan ?? 45) + 12),
              },
            },
            nextWallet,
          ),
          '💛 Kunjuettan gifted Appan’s brass-box blessing (+₹75 & +10 Respect)!',
          'success',
        );
      }

      if (
        action.action === 'shibu_keep_promise' ||
        action.action === 'shibu_break_promise' ||
        action.action === 'complete_shibu_mission'
      ) {
        const kept = action.action !== 'shibu_break_promise';
        const flag: StoryFlagId = kept ? 'shibu_promise_kept' : 'shibu_promise_broken';
        const reward = kept ? 45 : 20;
        const nextWallet = recordEarnings(
          state.wallet,
          reward,
          kept ? "Shibu's Bridge Promise" : 'Panchayat Tip-Off',
          state.dayNumber,
          state.timeOfDay,
        );
        const mem = kept
          ? 'Kept Shibu’s private Panchayat contract secret from Raghavan.'
          : 'Spilled Shibu’s private Panchayat refusal to Raghavan—Shibu feels betrayed.';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyFlags: addStoryFlag(state.worldMemory.storyFlags, flag),
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        const nextQuestStates = {
          ...state.questStates,
          shibu_bridge_promise: {
            status: 'completed' as const,
            attempts: Math.max(1, state.questStates.shibu_bridge_promise?.attempts ?? 1),
            note: mem,
          },
        };
        return withNotification(
          withWallet(
            {
              ...state,
              reputation: clampReputationStat(state.reputation + (kept ? 10 : -4), 0, 100),
              fame: clampReputationStat(state.fame + 4, 0, 100),
              questStates: nextQuestStates,
              worldMemory: nextWorldMemory,
              npcTrust: {
                ...state.npcTrust,
                npc_shibu: kept
                  ? Math.min(100, (state.npcTrust.npc_shibu ?? 22) + 20)
                  : Math.max(0, (state.npcTrust.npc_shibu ?? 22) - 12),
                npc_panchayat_member: kept
                  ? (state.npcTrust.npc_panchayat_member ?? 20)
                  : Math.min(100, (state.npcTrust.npc_panchayat_member ?? 20) + 8),
              },
              morningHeadlines: computeHeadlinesForState({
                ...state,
                questStates: nextQuestStates,
                worldMemory: nextWorldMemory,
              }),
            },
            nextWallet,
          ),
          kept
            ? '🤝 Kept Shibu’s promise! (+₹45, +10 Respect & +20 Shibu Trust)'
            : '🗣 Told Raghavan about Shibu! Shibu won’t forget this breach of trust.',
          kept ? 'success' : 'comedy',
        );
      }

      if (action.action === 'complete_rasiya_mission') {
        const clueCount =
          state.worldMemory.discoveredLoreIds.length + state.worldMemory.witnessIdsRecorded.length;
        if (clueCount < 2) {
          return withNotification(
            state,
            `Find at least 2 Archive clues or ’98 villager versions first (${clueCount}/2) for Rasiya’s audit!`,
            'comedy',
          );
        }
        const nextWallet = recordEarnings(
          state.wallet,
          60,
          "Rasiya's Clue Cross-Check",
          state.dayNumber,
          state.timeOfDay,
        );
        const mem = 'Verified Rasiya’s shorthand ’98 archive audit—clippings & accounts align!';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'rasiya_clue_verified'),
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        const nextQuestStates = {
          ...state.questStates,
          rasiya_archive_audit: {
            status: 'completed' as const,
            attempts: Math.max(1, state.questStates.rasiya_archive_audit?.attempts ?? 1),
            note: mem,
          },
        };
        return withNotification(
          withWallet(
            {
              ...state,
              reputation: clampReputationStat(state.reputation + 12, 0, 100),
              fame: clampReputationStat(state.fame + 8, 0, 100),
              questStates: nextQuestStates,
              worldMemory: nextWorldMemory,
              npcTrust: {
                ...state.npcTrust,
                npc_rasiya: Math.min(100, (state.npcTrust.npc_rasiya ?? 32) + 16),
              },
              morningHeadlines: computeHeadlinesForState({
                ...state,
                questStates: nextQuestStates,
                worldMemory: nextWorldMemory,
              }),
            },
            nextWallet,
          ),
          '📓 Rasiya’s Shorthand Audit Verified! (+₹60, +12 Respect, Newspaper Updated!)',
          'success',
        );
      }

      if (action.action === 'relay_velayudhan_rumor') {
        const nextWallet = recordEarnings(
          state.wallet,
          35,
          "Velayudhan's Bazaar Relay",
          state.dayNumber,
          state.timeOfDay,
        );
        const mem = 'Relayed a ’98 bazaar rumour through Velayudhan—Rasiya & Raghavan heard it!';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'velayudhan_rumor_relayed'),
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        const nextQuestStates = {
          ...state.questStates,
          velayudhan_rumor_trail: {
            status: 'completed' as const,
            attempts: Math.max(1, state.questStates.velayudhan_rumor_trail?.attempts ?? 1),
            note: mem,
          },
        };
        return withNotification(
          withWallet(
            {
              ...state,
              reputation: clampReputationStat(state.reputation + 4, 0, 100),
              fame: clampReputationStat(state.fame + 10, 0, 100),
              gossip: clampReputationStat(state.gossip + 4, 0, 100),
              questStates: nextQuestStates,
              worldMemory: nextWorldMemory,
              npcTrust: {
                ...state.npcTrust,
                npc_velayudhan: Math.min(100, (state.npcTrust.npc_velayudhan ?? 28) + 14),
              },
              morningHeadlines: computeHeadlinesForState({
                ...state,
                questStates: nextQuestStates,
                worldMemory: nextWorldMemory,
              }),
            },
            nextWallet,
          ),
          '📢 Velayudhan spread the tip across Kavala! Check Rasiya & Blackboard (+₹35).',
          'info',
        );
      }

      if (action.action === 'complete_librarian_mission') {
        const nextWallet = recordEarnings(
          state.wallet,
          55,
          "Old Librarian's Secret Key",
          state.dayNumber,
          state.timeOfDay,
        );
        const mem =
          'Old Librarian Narayanan Nair confessed he gave Madhavan key #2 in ’98 to stop a Panchayat seizure.';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'librarian_memory_unlocked'),
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        const nextQuestStates = {
          ...state.questStates,
          librarian_silent_archive: {
            status: 'completed' as const,
            attempts: Math.max(1, state.questStates.librarian_silent_archive?.attempts ?? 1),
            note: mem,
          },
        };
        return withNotification(
          withWallet(
            {
              ...state,
              reputation: clampReputationStat(state.reputation + 14, 0, 100),
              fame: clampReputationStat(state.fame + 6, 0, 100),
              questStates: nextQuestStates,
              worldMemory: nextWorldMemory,
              npcTrust: {
                ...state.npcTrust,
                npc_librarian: Math.min(100, (state.npcTrust.npc_librarian ?? 24) + 18),
              },
              morningHeadlines: computeHeadlinesForState({
                ...state,
                questStates: nextQuestStates,
                worldMemory: nextWorldMemory,
              }),
            },
            nextWallet,
          ),
          '🗝 Unlocked Old Librarian’s 1998 Key Memory! (+₹55 & +14 Respect)',
          'success',
        );
      }

      if (action.action === 'complete_panchayat_mission') {
        const nextWallet = recordEarnings(
          state.wallet,
          65,
          "Panchayat Member's Hearing",
          state.dayNumber,
          state.timeOfDay,
        );
        const mem =
          'Panchayat Member Raghavan withdrew bypass pressure on Chaya Kada & Vayanashala.';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'panchayat_conflict_resolved'),
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        const nextQuestStates = {
          ...state.questStates,
          panchayat_bypass_hearing: {
            status: 'completed' as const,
            attempts: Math.max(1, state.questStates.panchayat_bypass_hearing?.attempts ?? 1),
            note: mem,
          },
        };
        return withNotification(
          withWallet(
            {
              ...state,
              reputation: clampReputationStat(state.reputation + 12, 0, 100),
              fame: clampReputationStat(state.fame + 10, 0, 100),
              questStates: nextQuestStates,
              worldMemory: nextWorldMemory,
              npcTrust: {
                ...state.npcTrust,
                npc_panchayat_member: Math.min(
                  100,
                  (state.npcTrust.npc_panchayat_member ?? 20) + 18,
                ),
              },
              morningHeadlines: computeHeadlinesForState({
                ...state,
                questStates: nextQuestStates,
                worldMemory: nextWorldMemory,
              }),
            },
            nextWallet,
          ),
          '🏛 Panchayat Member Raghavan eased bypass pressure! (+₹65 & +12 Respect)',
          'success',
        );
      }

      if (
        action.action === 'biriyani_cover_quietly' ||
        action.action === 'biriyani_expose_publicly'
      ) {
        const covered = action.action === 'biriyani_cover_quietly';
        const flag: StoryFlagId = covered ? 'biriyani_covered_quietly' : 'biriyani_exposed_publicly';
        const reward = covered ? 40 : 75;
        const nextWallet = recordEarnings(
          state.wallet,
          reward,
          covered ? 'Missing Biriyani Quiet Pact' : 'Missing Biriyani Expose Bounty',
          state.dayNumber,
          state.timeOfDay,
        );
        const mem = covered
          ? 'Covered quietly for hungry Turbo Saji in Missing Biriyani (unlocked night dispatch).'
          : 'Exposed Turbo Saji with the empty wedding biriyani pot (+Gossip; locked Saji favor).';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyFlags: addStoryFlag(state.worldMemory.storyFlags, flag),
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        const nextQuestStates = {
          ...state.questStates,
          missing_biriyani_case: {
            status: 'completed' as const,
            attempts: Math.max(1, state.questStates.missing_biriyani_case?.attempts ?? 1),
            note: mem,
          },
        };
        return withNotification(
          withWallet(
            {
              ...state,
              reputation: clampReputationStat(state.reputation + (covered ? 10 : -4), 0, 100),
              fame: clampReputationStat(state.fame + (covered ? 4 : 12), 0, 100),
              gossip: clampReputationStat(state.gossip + (covered ? -5 : 14), 0, 100),
              questStates: nextQuestStates,
              worldMemory: nextWorldMemory,
              npcTrust: {
                ...state.npcTrust,
                npc_saji: covered
                  ? Math.min(100, (state.npcTrust.npc_saji ?? 26) + 14)
                  : Math.max(0, (state.npcTrust.npc_saji ?? 26) - 14),
                npc_babu: covered
                  ? Math.max(0, (state.npcTrust.npc_babu ?? 22) - 4)
                  : Math.min(100, (state.npcTrust.npc_babu ?? 22) + 10),
              },
              morningHeadlines: computeHeadlinesForState({
                ...state,
                questStates: nextQuestStates,
                worldMemory: nextWorldMemory,
              }),
            },
            nextWallet,
          ),
          covered
            ? '🍲 Protected Turbo Saji quietly! (+₹40, +10 Respect — unlocked "Saji’s Quiet Night Feast"!)'
            : '📣 Roasted Turbo Saji before Chanthapadi! (+₹75, +12 Fame, +14 Gossip — Saji’s night favor locked)',
          covered ? 'success' : 'comedy',
        );
      }

      if (action.action === 'complete_biriyani_feast_followup') {
        if (state.worldMemory.storyFlags.includes('biriyani_exposed_publicly')) return state;
        const nextWallet = recordEarnings(
          state.wallet,
          80,
          "Saji's Quiet Night Feast",
          state.dayNumber,
          state.timeOfDay,
        );
        const mem = 'Completed Saji’s Quiet Night Feast for midnight canal workers.';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'biriyani_feast_delivered'),
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        const nextQuestStates = {
          ...state.questStates,
          biriyani_feast_followup: {
            status: 'completed' as const,
            attempts: Math.max(1, state.questStates.biriyani_feast_followup?.attempts ?? 1),
            note: mem,
          },
        };
        return withNotification(
          withWallet(
            {
              ...state,
              reputation: clampReputationStat(state.reputation + 12, 0, 100),
              fame: clampReputationStat(state.fame + 8, 0, 100),
              gossip: clampReputationStat(state.gossip - 5, 0, 100),
              questStates: nextQuestStates,
              worldMemory: nextWorldMemory,
              npcTrust: {
                ...state.npcTrust,
                npc_saji: Math.min(100, (state.npcTrust.npc_saji ?? 26) + 12),
              },
              morningHeadlines: computeHeadlinesForState({
                ...state,
                questStates: nextQuestStates,
                worldMemory: nextWorldMemory,
              }),
            },
            nextWallet,
          ),
          '🛺 Saji’s Quiet Night Feast complete! (+₹80 & +12 Respect)',
          'success',
        );
      }

      if (action.action === 'complete_1998_newspaper_mission') {
        const nextWallet = recordEarnings(
          state.wallet,
          65,
          'The 1998 Newspaper Investigation',
          state.dayNumber,
          state.timeOfDay,
        );
        const mem =
          '1998 Newspaper Footnote verified: Raghavan quietly vetoed Vayanashala’s repair grant.';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'newspaper_1998_veto_found'),
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        const nextQuestStates = {
          ...state.questStates,
          newspaper_1998_mystery: {
            status: 'completed' as const,
            attempts: Math.max(1, state.questStates.newspaper_1998_mystery?.attempts ?? 1),
            note: mem,
          },
        };
        return withNotification(
          withWallet(
            {
              ...state,
              reputation: clampReputationStat(state.reputation + 12, 0, 100),
              fame: clampReputationStat(state.fame + 8, 0, 100),
              gossip: clampReputationStat(state.gossip - 4, 0, 100),
              questStates: nextQuestStates,
              worldMemory: nextWorldMemory,
              npcTrust: {
                ...state.npcTrust,
                npc_rasiya: Math.min(100, (state.npcTrust.npc_rasiya ?? 32) + 14),
                npc_panchayat_member: Math.max(0, (state.npcTrust.npc_panchayat_member ?? 20) - 6),
              },
              morningHeadlines: computeHeadlinesForState({
                ...state,
                questStates: nextQuestStates,
                worldMemory: nextWorldMemory,
              }),
            },
            nextWallet,
          ),
          '📰 Uncovered the 1998 Newspaper Footnote! (+₹65 & +12 Respect)',
          'success',
        );
      }

      if (
        action.action === 'koottukaran_choose_confess' ||
        action.action === 'koottukaran_choose_defend'
      ) {
        const confess = action.action === 'koottukaran_choose_confess';
        const flag: StoryFlagId = confess ? 'koottukaran_confess_fear' : 'koottukaran_defend_dream';
        const nextWallet = recordEarnings(
          state.wallet,
          50,
          'Oru Pazhaya Koottukaran',
          state.dayNumber,
          state.timeOfDay,
        );
        const mem = confess
          ? 'Confessed past fears honestly to childhood friend Shibu by the Canal.'
          : 'Shared your city-job family sacrifice honestly with childhood friend Shibu.';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyFlags: addStoryFlag(state.worldMemory.storyFlags, flag),
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        const nextQuestStates = {
          ...state.questStates,
          oru_pazhaya_koottukaran: {
            status: 'completed' as const,
            attempts: Math.max(1, state.questStates.oru_pazhaya_koottukaran?.attempts ?? 1),
            note: mem,
          },
        };
        return withNotification(
          withWallet(
            {
              ...state,
              reputation: clampReputationStat(state.reputation + (confess ? 14 : 10), 0, 100),
              fame: clampReputationStat(state.fame + (confess ? 4 : 10), 0, 100),
              gossip: clampReputationStat(state.gossip - 4, 0, 100),
              questStates: nextQuestStates,
              worldMemory: nextWorldMemory,
              npcTrust: {
                ...state.npcTrust,
                npc_shibu: Math.min(100, (state.npcTrust.npc_shibu ?? 22) + (confess ? 18 : 10)),
                kunjuettan: Math.min(100, (state.npcTrust.kunjuettan ?? 45) + (confess ? 4 : 8)),
              },
              morningHeadlines: computeHeadlinesForState({
                ...state,
                questStates: nextQuestStates,
                worldMemory: nextWorldMemory,
              }),
            },
            nextWallet,
          ),
          confess
            ? '🤝 Oru Pazhaya Koottukaran complete! Shibu forgave you deeply (+₹50 & +18 Shibu Trust).'
            : '🌅 Oru Pazhaya Koottukaran complete! Shibu respects your Tharavadu sacrifice (+₹50 & +10 Fame).',
          'success',
        );
      }

      if (action.action === 'complete_powercut_rescue_mission') {
        const nextWallet = recordEarnings(
          state.wallet,
          70,
          'The Night of the Power Cut',
          state.dayNumber,
          state.timeOfDay,
        );
        const mem =
          'Rescued Old Librarian Narayanan Nair in the KSEB blackout & recovered Vayanashala’s fuse-box key tag.';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'powercut_night_rescued'),
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        const nextQuestStates = {
          ...state.questStates,
          night_of_power_cut: {
            status: 'completed' as const,
            attempts: Math.max(1, state.questStates.night_of_power_cut?.attempts ?? 1),
            note: mem,
          },
        };
        return withNotification(
          withWallet(
            {
              ...state,
              reputation: clampReputationStat(state.reputation + 14, 0, 100),
              fame: clampReputationStat(state.fame + 12, 0, 100),
              gossip: clampReputationStat(state.gossip - 6, 0, 100),
              questStates: nextQuestStates,
              worldMemory: nextWorldMemory,
              npcTrust: {
                ...state.npcTrust,
                npc_meera: Math.min(100, (state.npcTrust.npc_meera ?? 30) + 12),
                npc_librarian: Math.min(100, (state.npcTrust.npc_librarian ?? 24) + 16),
              },
              morningHeadlines: computeHeadlinesForState({
                ...state,
                questStates: nextQuestStates,
                worldMemory: nextWorldMemory,
              }),
            },
            nextWallet,
          ),
          '🔦 Blackout Rescue Complete! Found Narayanan Nair & fuse-box clue (+₹70 & +14 Respect)!',
          'success',
        );
      }

      if (action.action === 'complete_vaayanashala_community_mission') {
        const itemsGathered =
          state.worldMemory.discoveredLoreIds.length + state.collectedItemIds.length;
        if (itemsGathered < 2) {
          return withNotification(
            state,
            `Collect at least 2 books, lore pages, or relics across Vellimala first (${itemsGathered}/2)!`,
            'comedy',
          );
        }
        const nextWallet = recordEarnings(
          state.wallet,
          90,
          'Thirichu Varunna Vaayanashala',
          state.dayNumber,
          state.timeOfDay,
        );
        const mem =
          'Community Revival: Collected lost volumes & rallied Meera, Rasiya & Shibu to reopen Vayanashala!';
        const nextWorldMemory: WorldMemoryState = {
          ...state.worldMemory,
          readingRoomUnlocked: true,
          storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'vaayanashala_reborn_community'),
          memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
        };
        const nextQuestStates = {
          ...state.questStates,
          thirichu_varunna_vaayanashala: {
            status: 'completed' as const,
            attempts: Math.max(1, state.questStates.thirichu_varunna_vaayanashala?.attempts ?? 1),
            note: mem,
          },
        };
        return withNotification(
          withWallet(
            {
              ...state,
              reputation: clampReputationStat(state.reputation + 18, 0, 100),
              fame: clampReputationStat(state.fame + 16, 0, 100),
              gossip: clampReputationStat(state.gossip - 8, 0, 100),
              questStates: nextQuestStates,
              worldMemory: nextWorldMemory,
              npcTrust: {
                ...state.npcTrust,
                npc_librarian: Math.min(100, (state.npcTrust.npc_librarian ?? 24) + 18),
                npc_meera: Math.min(100, (state.npcTrust.npc_meera ?? 30) + 12),
                npc_rasiya: Math.min(100, (state.npcTrust.npc_rasiya ?? 32) + 10),
              },
              morningHeadlines: computeHeadlinesForState({
                ...state,
                questStates: nextQuestStates,
                worldMemory: nextWorldMemory,
              }),
            },
            nextWallet,
          ),
          '📚 Thirichu Varunna Vaayanashala Complete! Volunteers & books restored (+₹90 & +18 Respect)!',
          'success',
        );
      }
      return state;
    }

    case 'PICKUP_PARCEL': {
      if (state.missionStage !== 'collect_parcel') return state;
      const alreadyHasParcel = state.inventory.some((item) => item.id === 'tea_shop_parcel');
      const nextInventory = alreadyHasParcel
        ? state.inventory
        : [...state.inventory, PARCEL_ITEM];
      return withNotification(
        {
          ...state,
          missionStage: 'deliver_parcel',
          droppedParcelPosition: null,
          inventory: nextInventory,
        },
        'Picked up Mystery Parcel! Deliver it to Menon House (SE).',
        'info',
      );
    }

    case 'DROP_PARCEL': {
      if (state.missionStage !== 'deliver_parcel') return state;
      const hasParcel = state.inventory.some((item) => item.id === 'tea_shop_parcel');
      if (!hasParcel) return state;
      const dropped = withNotification(
        {
          ...state,
          droppedParcelPosition: action.position,
          hasDroppedParcelInRain: true,
          inventory: state.inventory.filter((item) => item.id !== 'tea_shop_parcel'),
        },
        'Ayyo! Slipped on wet laterite moss! Pick up your dropped parcel nearby [E].',
        'comedy',
      );
      return triggerReputationEvent(dropped, 'parcel_dropped_rain');
    }

    case 'RECOVER_DROPPED_PARCEL': {
      if (state.missionStage !== 'deliver_parcel' || !state.droppedParcelPosition) return state;
      const alreadyHasParcel = state.inventory.some((item) => item.id === 'tea_shop_parcel');
      const nextInventory = alreadyHasParcel
        ? state.inventory
        : [...state.inventory, PARCEL_ITEM];
      return withNotification(
        {
          ...state,
          droppedParcelPosition: null,
          inventory: nextInventory,
        },
        'Parcel recovered! Watch your madakki-kuthal sprint on wet moss!',
        'success',
      );
    }

    case 'WRONG_PARCEL_DELIVERY': {
      const warned = withNotification(
        state,
        `Wrong house! ${action.houseName} is NOT Menon House—neighbors noticed (+Gossip)!`,
        'comedy',
      );
      return triggerReputationEvent(warned, 'parcel_delivered_wrong');
    }

    case 'OPEN_BLACKBOARD':
      return {
        ...state,
        isBlackboardOpen: true,
        isPaused: false,
      };

    case 'CLOSE_BLACKBOARD':
      return {
        ...state,
        isBlackboardOpen: false,
      };

    case 'SET_SITTING_BENCH':
      return {
        ...state,
        isSittingAtBench: action.sitting,
        lastEavesdrop: action.sitting ? state.lastEavesdrop : null,
      };

    case 'ORDER_TEA': {
      const targetId: InventoryItemId =
        action.drink === 'chaya' ? 'item_chaya' : 'item_kattan';
      const catalogItem = SHOP_CATALOG.find((entry) => entry.id === targetId)!;
      const purchase = applyShopPurchase(
        state.wallet,
        catalogItem,
        action.onCredit,
        state.dayNumber,
        state.timeOfDay,
      );
      if (!purchase.ok) {
        return withNotification(
          state,
          purchase.reason ?? 'Could not complete order.',
          'comedy',
        );
      }

      const nextInventory = addItemToInventory(state.inventory, catalogItem.id, 1);
      if (action.onCredit) {
        const credited = withNotification(
          withWallet(
            {
              ...state,
              unpaidTeaCount: state.unpaidTeaCount + 1,
              inventory: nextInventory,
              teaSipTick: state.teaSipTick + 1,
            },
            purchase.wallet,
          ),
          `Ordered ${catalogItem.name} on Kadam credit (₹${catalogItem.price} added to tab)!`,
          'comedy',
        );
        return triggerReputationEvent(credited, 'tea_credit_borrowed');
      }

      const nextTeaCount = state.teaPurchasedCount + 1;
      const reachedRevival = nextTeaCount === 3;
      const revivalMem = 'Helped revive Chandran’s struggling Chaya Kada (3+ honest teas ordered)!';
      const nextWorldMemory: WorldMemoryState = reachedRevival
        ? {
            ...state.worldMemory,
            storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'tea_shop_revived'),
            memoriesRecorded: state.worldMemory.memoriesRecorded.includes(revivalMem)
              ? state.worldMemory.memoriesRecorded
              : [revivalMem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
          }
        : state.worldMemory;
      const nextNpcTrust = reachedRevival
        ? {
            ...state.npcTrust,
            npc_chandran: Math.min(100, (state.npcTrust.npc_chandran ?? 35) + 8),
          }
        : state.npcTrust;

      const paid = withNotification(
        withWallet(
          {
            ...state,
            teaPurchasedCount: nextTeaCount,
            inventory: nextInventory,
            teaSipTick: state.teaSipTick + 1,
            worldMemory: nextWorldMemory,
            npcTrust: nextNpcTrust,
            morningHeadlines: computeHeadlinesForState({
              ...state,
              teaPurchasedCount: nextTeaCount,
              worldMemory: nextWorldMemory,
            }),
          },
          purchase.wallet,
        ),
        reachedRevival
          ? `Bought ${catalogItem.name}! Regulars are returning to Chandran’s Chaya Kada!`
          : `Bought ${catalogItem.name} for ₹${catalogItem.price}! Enjoy your hot sip.`,
        'success',
      );
      return triggerReputationEvent(paid, 'tea_paid');
    }

    case 'PAY_CREDIT_TAB': {
      const repay = repayCreditAmount(
        state.wallet,
        'all',
        state.dayNumber,
        state.timeOfDay,
      );
      if (!repay.ok) {
        return withNotification(
          state,
          repay.reason ?? 'No Kadam balance due.',
          'info',
        );
      }
      const settled = withNotification(
        withWallet(
          {
            ...state,
            teaPurchasedCount: state.teaPurchasedCount + state.unpaidTeaCount,
            unpaidTeaCount: 0,
            creditAuditTimerSeconds: 0,
          },
          repay.wallet,
        ),
        `Settled full ₹${repay.paidAmount} Kadam balance! Chandrettan crossed your name off the debt list.`,
        'success',
      );
      return processQuestEvent(
        triggerReputationEvent(settled, 'tea_credit_settled'),
        { type: 'kadam_settled' },
      );
    }

    case 'COMPLETE_EAVESDROP': {
      const undiscovered = EAVESDROP_CONVERSATIONS.filter(
        (conv) => !state.discoveredClueIds.includes(conv.clueId),
      );
      const chosen =
        undiscovered.length > 0
          ? undiscovered[0]!
          : EAVESDROP_CONVERSATIONS[state.eavesdropCount % EAVESDROP_CONVERSATIONS.length]!;

      const isNewClue = !state.discoveredClueIds.includes(chosen.clueId);
      const nextClues = isNewClue
        ? [...state.discoveredClueIds, chosen.clueId]
        : state.discoveredClueIds;
      const powerCutStealth = isEventActive(state.eventManager, 'power_cut');

      const updated = withNotification(
        {
          ...state,
          discoveredClueIds: nextClues,
          eavesdropCount: state.eavesdropCount + 1,
          lastEavesdrop: chosen,
        },
        powerCutStealth
          ? `Stealth Power-Cut Clue: ${chosen.clueTitle} (+0 Gossip!)`
          : isNewClue
            ? `Clue Discovered: ${chosen.clueTitle}`
            : `Overheard again: ${chosen.speakers}`,
        isNewClue ? 'success' : 'info',
      );
      return powerCutStealth
        ? syncUnlockedTitles(updated)
        : triggerReputationEvent(updated, 'eavesdrop_clue');
    }

    case 'COLLECT_WORLD_ITEM': {
      if (state.collectedItemIds.includes(action.collectibleId)) return state;
      const def = WORLD_COLLECTIBLES.find((c) => c.id === action.collectibleId);
      if (!def) return state;

      const nextInventory = addItemToInventory(state.inventory, def.id, 1);
      const nextWallet = recordEarnings(
        state.wallet,
        def.rewardMoney,
        `Recovered ${def.name}`,
        state.dayNumber,
        state.timeOfDay,
      );

      const triggersFootballFlashback =
        def.id === 'collectible_football_card' &&
        !state.worldMemory.storyFlags.includes('flashback_football_complete');
      const triggersFestivalFlashback =
        def.id === 'festival_brass_badge' &&
        !state.worldMemory.storyFlags.includes('flashback_festival_complete');
      const triggersRainyFlashback =
        def.id === 'collectible_vintage_coin' &&
        !state.worldMemory.storyFlags.includes('flashback_rainy_complete');
      const triggeredCollectibleFlashback = triggersFootballFlashback
        ? FLASHBACK_SEQUENCES.flashback_football_turf
        : triggersFestivalFlashback
          ? FLASHBACK_SEQUENCES.flashback_festival_lights
          : triggersRainyFlashback
            ? FLASHBACK_SEQUENCES.flashback_rainy_canal
            : null;

      const collected = withNotification(
        withWallet(
          {
            ...state,
            collectedItemIds: [...state.collectedItemIds, def.id],
            inventory: nextInventory,
            activeCinematic: triggeredCollectibleFlashback ?? state.activeCinematic,
          },
          nextWallet,
        ),
        triggeredCollectibleFlashback
          ? `Found ${def.name}! Childhood flashback triggered...`
          : `Found ${def.name}! +₹${def.rewardMoney} reward!`,
        'success',
      );
      return processQuestEvent(
        triggerReputationEvent(collected, 'collectible_recovered'),
        { type: 'collectible_picked', collectibleId: def.id },
      );
    }

    case 'INSPECT_LOUDSPEAKER': {
      if (state.damageControlStage === 'investigate_speaker') {
        const nextClues = state.discoveredClueIds.includes('clue_loudspeaker_crow')
          ? state.discoveredClueIds
          : [...state.discoveredClueIds, 'clue_loudspeaker_crow'];
        return syncUnlockedTitles(
          withNotification(
            {
              ...state,
              damageControlStage: 'prove_innocence',
              discoveredClueIds: nextClues,
              inventory: addItemToInventory(state.inventory, 'item_crow_evidence', 1),
            },
            'Evidence collected: Crow feathers & snapped wire! Show Kuttappan or Kunjuettan [E].',
            'success',
          ),
        );
      }
      if (state.damageControlStage === 'prove_innocence') {
        return withNotification(
          state,
          'You already have the crow-feather evidence—talk to Kuttappan or Kunjuettan!',
          'info',
        );
      }
      if (state.damageControlStage === 'completed') {
        return withNotification(
          state,
          'Kavala Panchayat Loudspeaker is fixed and crow-proofed now.',
          'info',
        );
      }
      const mispronouncedNames = [
        'Panchayat PA Announcement: "Will Mr. Shakuntalan Poomaram-Kutty please collect his parcel... oh wait, it says Saraswathi Teacher!"',
        'Panchayat PA Announcement: "Attention Dr. Biju-Babu-Prakashan-Pillai... whoever owns the red scooter, KSRTC wants the lane!"',
        'Panchayat PA Announcement: "Calling Master Parameshwaran-Junior-Third... uh, Unniyettan says bring the carrom striker!"',
      ] as const;
      return withNotification(
        state,
        mispronouncedNames[state.nextNotificationId % mispronouncedNames.length]!,
        'comedy',
      );
    }

    case 'PLAY_CARROM_MATCH': {
      const nextWallet = recordEarnings(
        state.wallet,
        25,
        'Vayanashala Carrom Practice',
        state.dayNumber,
        state.timeOfDay,
      );
      const won = withNotification(
        withWallet(
          {
            ...state,
            carromWins: state.carromWins + 1,
          },
          nextWallet,
        ),
        'Pocketed the Red Queen in Vayanashala Carrom! (+₹25 & +18 Fame)',
        'success',
      );
      return triggerReputationEvent(won, 'carrom_match_won');
    }

    case 'SCORE_FOOTBALL_GOAL': {
      const scored = withNotification(
        {
          ...state,
          footballGoalsScored: state.footballGoalsScored + 1,
        },
        'GOOOAL! Curled it past the Panchayat Sevens post! (+16 Fame)',
        'success',
      );
      return processQuestEvent(
        triggerReputationEvent(scored, 'football_goal_scored'),
        { type: 'football_goal_scored' },
      );
    }

    case 'COMPLETE_FESTIVAL_TASK': {
      const duringPowerCut = isEventActive(state.eventManager, 'power_cut');
      const bonusCash = duringPowerCut ? 40 : 0;
      const nextWallet =
        bonusCash > 0
          ? recordEarnings(
              state.wallet,
              bonusCash,
              'Power-Cut Nilavilakku Bonus',
              state.dayNumber,
              state.timeOfDay,
            )
          : state.wallet;
      const lit = withNotification(
        withWallet(
          {
            ...state,
            festivalTasksCompleted: state.festivalTasksCompleted + 1,
          },
          nextWallet,
        ),
        duringPowerCut
          ? 'Power-Cut Hero! Lit the Utsava Nilavilakku in the blackout (+₹40 club bonus & +18 Fame)!'
          : 'Lit the Utsava Ground Nilavilakku & tuned the Chenda drums! (+18 Fame)',
        'success',
      );
      return processQuestEvent(
        triggerReputationEvent(lit, 'festival_task_completed'),
        { type: 'festival_lamp_lit' },
      );
    }

    case 'OPEN_MINI_GAME':
      return {
        ...state,
        activeMiniGame: action.game,
        isPaused: false,
        isSittingAtBench: false,
        isBlackboardOpen: false,
        isPhoneOpen: false,
        isMissionModalOpen: false,
        activeShopId: null,
      };

    case 'CLOSE_MINI_GAME':
      return {
        ...state,
        activeMiniGame: null,
      };

    case 'COMPLETE_CARROM_MINIGAME': {
      const nextWallet = recordEarnings(
        state.wallet,
        40,
        'Vayanashala Carrom Victory',
        state.dayNumber,
        state.timeOfDay,
      );
      const won = withNotification(
        withWallet(
          {
            ...state,
            activeMiniGame: null,
            carromWins: state.carromWins + 1,
          },
          nextWallet,
        ),
        'Won Vayanashala Carrom! Unniyettan tips his cap (+₹40 & +18 Fame).',
        'success',
      );
      return triggerReputationEvent(won, 'carrom_match_won');
    }

    case 'COMPLETE_MIC_CHECK_MINIGAME': {
      const duringPowerCut = isEventActive(state.eventManager, 'power_cut');
      const totalPay = 35 + (duringPowerCut ? 25 : 0);
      const nextWallet = recordEarnings(
        state.wallet,
        totalPay,
        'Festival Mic Check Honorarium',
        state.dayNumber,
        state.timeOfDay,
      );
      const passed = withNotification(
        withWallet(
          {
            ...state,
            activeMiniGame: null,
            festivalTasksCompleted: state.festivalTasksCompleted + 1,
          },
          nextWallet,
        ),
        duringPowerCut
          ? `Generator Mic Check Hero! Crisp Kavala audio (+₹${totalPay}, +16 Fame & +8 Respect)!`
          : `Loudspeaker Mic Check passed! Vasu is thrilled (+₹${totalPay}, +16 Fame & +8 Respect)!`,
        'success',
      );
      return processQuestEvent(
        triggerReputationEvent(passed, 'mic_check_passed'),
        { type: 'mic_check_won' },
      );
    }

    case 'COMPLETE_FOOTBALL_MINIGAME': {
      const cashReward = 20 + action.goalsScored * 15;
      const nextWallet = recordEarnings(
        state.wallet,
        cashReward,
        `Panchayat Penalty Shootout (${action.goalsScored}/${action.shotsTaken})`,
        state.dayNumber,
        state.timeOfDay,
      );
      const baseState = withWallet(
        {
          ...state,
          activeMiniGame: null,
          footballGoalsScored: state.footballGoalsScored + action.goalsScored,
        },
        nextWallet,
      );
      if (action.goalsScored > 0) {
        const noted = withNotification(
          baseState,
          `⚽ Scored ${action.goalsScored}/${action.shotsTaken} penalties! Kavala crowd goes wild (+₹${cashReward} & +16 Fame)!`,
          'success',
        );
        return processQuestEvent(
          triggerReputationEvent(noted, 'football_goal_scored'),
          { type: 'football_goal_scored' },
        );
      }
      return withNotification(
        baseState,
        `Keeper saved your kicks (${action.goalsScored}/${action.shotsTaken}) — still earned ₹${cashReward} club appearance stipend!`,
        'info',
      );
    }

    case 'RIDE_KSRTC_BUS': {
      const hasTicketSouvenir = state.collectedItemIds.includes('collectible_bus_ticket');
      const actualFare = hasTicketSouvenir ? 0 : action.fare;
      const debit = spendCash(
        state.wallet,
        actualFare,
        `KSRTC Bus Ride → ${action.stopName}`,
        state.dayNumber,
        state.timeOfDay,
      );
      if (!debit.ok) {
        return withNotification(
          state,
          debit.reason ?? `Need ₹${actualFare} cash for the KSRTC ticket!`,
          'comedy',
        );
      }
      const nextTransform: SavePlayerTransform = clampTransformSafely({
        x: action.targetPos[0],
        y: action.targetPos[1],
        z: action.targetPos[2],
        yaw: action.targetYaw,
      });
      const rode = withNotification(
        withWallet(
          {
            ...state,
            activeMiniGame: null,
            loadedPlayerTransform: nextTransform,
            playerLoadTick: state.playerLoadTick + 1,
          },
          debit.wallet,
        ),
        `🚌 Pee-pee! Arrived at ${action.stopName} via KSRTC Fast Shuttle (${actualFare === 0 ? 'Free Retro Ticket Pass!' : `₹${actualFare}`}).`,
        'success',
      );
      return processQuestEvent(rode, { type: 'bus_stop_checked' });
    }

    case 'BUY_HOME_DECOR': {
      const def = HOME_DECOR_MAP[action.decorId];
      if (!def) return state;
      if (state.ownedDecorIds.includes(action.decorId)) {
        return withNotification(state, `You already own ${def.name}!`, 'info');
      }
      const purchase = spendCash(
        state.wallet,
        def.price,
        `Tharavadu Decor: ${def.name}`,
        state.dayNumber,
        state.timeOfDay,
      );
      if (!purchase.ok) {
        return withNotification(
          state,
          purchase.reason ?? `Need ₹${def.price} for ${def.name}.`,
          'comedy',
        );
      }
      const nextOwned = [...state.ownedDecorIds, action.decorId];
      const nextEquipped = state.equippedDecorIds.includes(action.decorId)
        ? state.equippedDecorIds
        : [...state.equippedDecorIds, action.decorId];
      return withNotification(
        withWallet(
          {
            ...state,
            ownedDecorIds: nextOwned,
            equippedDecorIds: nextEquipped,
          },
          purchase.wallet,
        ),
        `🏡 Installed ${def.name} (${def.malayalamName}) on your Kavala Tharavadu porch!`,
        'success',
      );
    }

    case 'TOGGLE_EQUIP_DECOR': {
      if (!state.ownedDecorIds.includes(action.decorId)) return state;
      const isEquipped = state.equippedDecorIds.includes(action.decorId);
      const nextEquipped = isEquipped
        ? state.equippedDecorIds.filter((id) => id !== action.decorId)
        : [...state.equippedDecorIds, action.decorId];
      return {
        ...state,
        equippedDecorIds: nextEquipped,
      };
    }

    case 'OPEN_PHOTO_MODE':
      return {
        ...state,
        isPhotoModeOpen: true,
        isPaused: false,
        isPhoneOpen: false,
        activeShopId: null,
        isMissionModalOpen: false,
        isBlackboardOpen: false,
        activeDialogueNodeId: null,
        activeMiniGame: null,
      };

    case 'CLOSE_PHOTO_MODE':
      return {
        ...state,
        isPhotoModeOpen: false,
      };

    case 'SAVE_PHOTO': {
      const newPhoto: SavedPhoto = {
        id: `photo_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        dataUrl: action.dataUrl,
        filter: action.filter,
        caption: action.caption.trim() || `${state.currentZoneName} Memories`,
        zoneName: state.currentZoneName,
        dayNumber: state.dayNumber,
        takenAt: new Date().toISOString(),
      };
      const nextPhotos = [newPhoto, ...state.photos].slice(0, MAX_SAVED_PHOTOS);
      return withNotification(
        {
          ...state,
          photos: nextPhotos,
          checkpointSeq: state.checkpointSeq + 1,
        },
        `📷 Snapshot saved to Kavala 3310 Photo Album (${nextPhotos.length}/${MAX_SAVED_PHOTOS})!`,
        'success',
      );
    }

    case 'DELETE_PHOTO':
      return {
        ...state,
        photos: state.photos.filter((p) => p.id !== action.photoId),
        checkpointSeq: state.checkpointSeq + 1,
      };

    case 'OPEN_TUTORIAL':
      return {
        ...state,
        isTutorialOpen: true,
        isPaused: false,
      };

    case 'CLOSE_TUTORIAL':
      return {
        ...state,
        isTutorialOpen: false,
        tutorialSeen: true,
      };

    case 'OPEN_COMPLETION':
      return {
        ...state,
        isCompletionOpen: true,
        isPaused: false,
      };

    case 'CLOSE_COMPLETION':
      return {
        ...state,
        isCompletionOpen: false,
        completionSeen: true,
      };

    case 'COLLECT_STORY_LORE': {
      const lore = STORY_LORE_MAP[action.loreId];
      if (!lore || state.worldMemory.discoveredLoreIds.includes(action.loreId)) {
        return state;
      }
      const nextWallet = recordEarnings(
        state.wallet,
        30,
        `Recovered Lore: ${lore.title}`,
        state.dayNumber,
        state.timeOfDay,
      );
      const mem = `Found "${lore.title}": ${lore.summary}`;
      const nextWorldMemory: WorldMemoryState = {
        ...state.worldMemory,
        discoveredLoreIds: [...state.worldMemory.discoveredLoreIds, action.loreId],
        memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
      };
      const triggeredFlashback =
        action.loreId === 'lore_studio_photo_1988'
          ? FLASHBACK_SEQUENCES.flashback_appan_photo
          : action.loreId === 'lore_vayanashala_letter'
            ? FLASHBACK_SEQUENCES.flashback_chaya_rain
            : state.activeCinematic;
      return withNotification(
        withWallet(
          {
            ...state,
            reputation: clampReputationStat(state.reputation + 8, 0, 100),
            fame: clampReputationStat(state.fame + 6, 0, 100),
            worldMemory: nextWorldMemory,
            activeCinematic: triggeredFlashback,
            checkpointSeq: state.checkpointSeq + 1,
          },
          nextWallet,
        ),
        `📜 Archive Clue Found: ${lore.title} (+₹30 & +8 Respect)! Check Phone Journal [P].`,
        'success',
      );
    }

    case 'INSPECT_VAYANASHALA_ARCHIVE': {
      if (!state.worldMemory.readingRoomUnlocked && state.worldMemory.storyChapter < 3) {
        return withNotification(
          state,
          '🔒 Upper Vayanashala Archive is padlocked since ’98! Advance Kunjuettan’s story first.',
          'comedy',
        );
      }
      const enterTransform: SavePlayerTransform = {
        x: 0,
        y: ARCHIVE_INTERIOR_Y,
        z: 2.0,
        yaw: Math.PI,
      };
      return withNotification(
        {
          ...state,
          isInsideArchive: true,
          isRidingBicycle: false,
          loadedPlayerTransform: enterTransform,
          playerLoadTick: state.playerLoadTick + 1,
          worldMemory: { ...state.worldMemory, readingRoomUnlocked: true },
        },
        '📖 Entered Upper Vayanashala Archive Reading Room! Inspect the shelf, table register, or Exit Door [E].',
        'info',
      );
    }

    case 'EXIT_ARCHIVE': {
      const outsideTransform: SavePlayerTransform = clampTransformSafely({
        x: -14.2,
        y: 0,
        z: -29.0,
        yaw: 0,
      });
      return withNotification(
        {
          ...state,
          isInsideArchive: false,
          loadedPlayerTransform: outsideTransform,
          playerLoadTick: state.playerLoadTick + 1,
        },
        '🚪 Stepped back down to Vayanashala courtyard.',
        'info',
      );
    }

    case 'READ_ARCHIVE_REGISTER': {
      const count = state.worldMemory.discoveredLoreIds.length;
      const tamperMem =
        'Found razor-cut missing pages (#47–48) inside the 1998 Register—someone deliberately hid the receipt behind Utsava Ground!';
      const alreadyFound = state.worldMemory.memoriesRecorded.includes(tamperMem);
      const nextWorldMemory: WorldMemoryState = {
        ...state.worldMemory,
        memoriesRecorded: alreadyFound
          ? state.worldMemory.memoriesRecorded
          : [tamperMem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
      };
      return withNotification(
        {
          ...state,
          reputation: alreadyFound
            ? state.reputation
            : clampReputationStat(state.reputation + 4, 0, 100),
          worldMemory: nextWorldMemory,
          npcTrust: {
            ...state.npcTrust,
            npc_unniyettan: Math.min(100, (state.npcTrust.npc_unniyettan ?? 20) + 5),
          },
        },
        `🔎 Razor-Cut Register Clue! Pages #47–48 were deliberately sliced out—check behind Utsava Ground pillars! (${count}/4 lore mounted).`,
        'info',
      );
    }

    case 'CELEBRATE_FESTIVAL_CROWD': {
      return withNotification(
        {
          ...state,
          fame: clampReputationStat(state.fame + 2, 0, 100),
          reputation: clampReputationStat(state.reputation + 1, 0, 100),
        },
        '🥁 Chenda thunder & crowd applause roar across Utsava Ground! (+2 Fame, +1 Respect)',
        'success',
      );
    }

    case 'TOGGLE_BICYCLE': {
      if (!state.worldMemory.hasBicycle) {
        return withNotification(
          state,
          '🚲 Uncle Kunjuettan is still tuning his Atlas cycle — complete Chapter 1 & speak with him!',
          'comedy',
        );
      }
      const nextRiding = !state.isRidingBicycle;
      return withNotification(
        {
          ...state,
          isRidingBicycle: nextRiding,
        },
        nextRiding ? '🚲 Hopped onto Kunjuettan’s Vellimala cycle! ([B] dismount)' : '🚶 Dismounted cycle cleanly.',
        'info',
      );
    }

    case 'DISMISS_CINEMATIC':
      return {
        ...state,
        activeCinematic: null,
      };

    case 'TRIGGER_OPENING_CINEMATIC':
      return {
        ...state,
        activeCinematic: OPENING_CINEMATIC,
        isPaused: false,
      };

    case 'PLAY_CHAPTER_INTRO':
      return {
        ...state,
        activeCinematic: buildChapterCinematic(action.chapter),
        isPhoneOpen: false,
        isPaused: false,
      };

    case 'PLAY_FLASHBACK':
      return {
        ...state,
        activeCinematic: FLASHBACK_SEQUENCES[action.flashbackId],
        isPhoneOpen: false,
        isPaused: false,
      };

    case 'SOLVE_EVIDENCE_COMPARISON': {
      if (state.worldMemory.storyFlags.includes('deduced_evidence_comparison')) {
        return state;
      }
      const mem =
        'Evidence Cross-Check Solved: Conflicting ’98 accounts prove Madhavan & Chandran spent ₹4,200 to rescue Menon House’s collapsed roof.';
      return withNotification(
        {
          ...state,
          reputation: clampReputationStat(state.reputation + 10, 0, 100),
          fame: clampReputationStat(state.fame + 8, 0, 100),
          worldMemory: {
            ...state.worldMemory,
            storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'deduced_evidence_comparison'),
            memoriesRecorded: [mem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
          },
          npcTrust: {
            ...state.npcTrust,
            npc_unniyettan: Math.min(100, (state.npcTrust.npc_unniyettan ?? 20) + 10),
          },
          checkpointSeq: state.checkpointSeq + 1,
        },
        '🧠 Evidence Deduction Verified! (+10 Respect, +10 Unniyettan Trust)',
        'success',
      );
    }

    case 'BUY_SNACK_PARCEL': {
      const alreadyCarrying = state.inventory.some((item) => item.id === 'snack_parcel');
      if (alreadyCarrying) {
        return withNotification(
          state,
          'You are already carrying a fresh Pazhampori & Fish Parcel!',
          'info',
        );
      }
      const snackDef = SHOP_CATALOG.find((entry) => entry.id === 'snack_parcel')!;
      const purchase = applyShopPurchase(
        state.wallet,
        snackDef,
        false,
        state.dayNumber,
        state.timeOfDay,
      );
      if (!purchase.ok) {
        return withNotification(
          state,
          purchase.reason ?? `Need ₹${SNACK_PARCEL_PRICE} for Pazhampori & Fish Parcel.`,
          'comedy',
        );
      }
      return withNotification(
        withWallet(
          {
            ...state,
            droppedSnackPosition: null,
            inventory: addItemToInventory(state.inventory, 'snack_parcel', 1),
          },
          purchase.wallet,
        ),
        `Bought Pazhampori & Fish Parcel (-₹${SNACK_PARCEL_PRICE})! Guard it from Kavala crows outside!`,
        'success',
      );
    }

    case 'TRIGGER_CROW_ATTACK': {
      if (state.crowAttackActive) return state;
      const hasSnack = state.inventory.some((item) => item.id === 'snack_parcel');
      const hasParcel = state.inventory.some((item) => item.id === 'tea_shop_parcel');
      if (!hasSnack && !hasParcel) {
        if (!action.isDebug) return state;
        return withNotification(
          {
            ...state,
            isPaused: false,
            crowAttackActive: true,
            inventory: [...state.inventory, SNACK_PARCEL_ITEM],
          },
          'Kaa! A greedy crow spotted your sample Pazhampori Parcel — press [F] to shoo it!',
          'comedy',
        );
      }
      return withNotification(
        {
          ...state,
          isPaused: false,
          crowAttackActive: true,
        },
        'Kaa-Kaa! A Kavala crow is diving for your parcel — press [F] in the green zone!',
        'comedy',
      );
    }

    case 'RESOLVE_CROW_ATTACK': {
      if (!state.crowAttackActive) return state;
      if (action.defended) {
        const defendedState = withNotification(
          {
            ...state,
            crowAttackActive: false,
          },
          'Shooed Kaka away cleanly! Parcel & snacks safe (+3 Respect, +2 Fame)!',
          'success',
        );
        return processQuestEvent(
          triggerReputationEvent(defendedState, 'crow_defended'),
          { type: 'crow_defended' },
        );
      }

      const safeDrop = resolvePlayerMovement(
        LIVE_PLAYER_POS.x + 1.25,
        LIVE_PLAYER_POS.z + 1.05,
        0.42,
        BOX_COLLIDERS,
        CYLINDER_COLLIDERS,
        VILLAGE_HALF_SIZE,
      );
      const dropPos: Vec3Tuple = [
        safeDrop.x,
        getGroundHeight(safeDrop.x, safeDrop.z) + 0.14,
        safeDrop.z,
      ];

      const hasSnack = state.inventory.some((item) => item.id === 'snack_parcel');
      if (hasSnack) {
        return withNotification(
          {
            ...state,
            crowAttackActive: false,
            droppedSnackPosition: dropPos,
            inventory: state.inventory.filter((item) => item.id !== 'snack_parcel'),
          },
          'Kaka knocked your Pazhampori & Fish Parcel loose! Pick it up nearby [E].',
          'comedy',
        );
      }

      const hasParcel =
        state.missionStage === 'deliver_parcel' &&
        state.inventory.some((item) => item.id === 'tea_shop_parcel');
      if (hasParcel) {
        return withNotification(
          {
            ...state,
            crowAttackActive: false,
            droppedParcelPosition: dropPos,
            inventory: state.inventory.filter((item) => item.id !== 'tea_shop_parcel'),
          },
          'Ayyo! Crow startled you and the Mystery Parcel tumbled nearby! Recover it [E].',
          'comedy',
        );
      }

      return {
        ...state,
        crowAttackActive: false,
      };
    }

    case 'RECOVER_DROPPED_SNACK': {
      if (!state.droppedSnackPosition) return state;
      const alreadyHas = state.inventory.some((item) => item.id === 'snack_parcel');
      return withNotification(
        {
          ...state,
          droppedSnackPosition: null,
          inventory: alreadyHas ? state.inventory : [...state.inventory, SNACK_PARCEL_ITEM],
        },
        'Recovered your Pazhampori & Fish Parcel! Keep an eye on the sky.',
        'success',
      );
    }

    case 'OPEN_PHONE':
      return {
        ...state,
        isPhoneOpen: true,
        activePhoneTab: action.tab ?? state.activePhoneTab,
        isPaused: false,
        isBlackboardOpen: false,
        activeShopId: null,
      };

    case 'CLOSE_PHONE':
      return {
        ...state,
        isPhoneOpen: false,
      };

    case 'SET_PHONE_TAB':
      return {
        ...state,
        activePhoneTab: action.tab,
      };

    case 'OPEN_SHOP':
      return {
        ...state,
        activeShopId: action.shopId,
        isPaused: false,
        isPhoneOpen: false,
        isBlackboardOpen: false,
      };

    case 'CLOSE_SHOP':
      return {
        ...state,
        activeShopId: null,
      };

    case 'BUY_SHOP_ITEM': {
      const catalogItem = SHOP_CATALOG.find((entry) => entry.id === action.itemId);
      if (!catalogItem) return state;

      if (!isShopOpenNow(catalogItem.shopId, state.timeOfDay)) {
        return withNotification(
          state,
          'Shop is currently closed at night! Wait until Morning [T] or visit Chaya Kada.',
          'comedy',
        );
      }

      if (catalogItem.category === 'cosmetic' && state.ownedCosmeticIds.includes(catalogItem.id)) {
        return withNotification(
          state,
          `You already own ${catalogItem.name}! Equip or toggle it inside Phone Inventory [P].`,
          'info',
        );
      }

      const purchase = applyShopPurchase(
        state.wallet,
        catalogItem,
        action.useCredit,
        state.dayNumber,
        state.timeOfDay,
      );
      if (!purchase.ok) {
        return withNotification(
          state,
          purchase.reason ?? 'Insufficient balance.',
          'comedy',
        );
      }

      let nextInventory = addItemToInventory(state.inventory, catalogItem.id, 1);
      let nextOwnedCosmetics = state.ownedCosmeticIds;
      let nextEquippedCosmetics = state.equippedCosmeticIds;
      if (catalogItem.category === 'cosmetic') {
        nextOwnedCosmetics = [...state.ownedCosmeticIds, catalogItem.id];
        if (!nextEquippedCosmetics.includes(catalogItem.id)) {
          nextEquippedCosmetics = [...nextEquippedCosmetics, catalogItem.id];
        }
      }

      const nextState = withWallet(
        {
          ...state,
          inventory: nextInventory,
          ownedCosmeticIds: nextOwnedCosmetics,
          equippedCosmeticIds: nextEquippedCosmetics,
          equippedCosmetics: computeEquippedCosmetics(nextEquippedCosmetics),
          droppedSnackPosition:
            catalogItem.id === 'snack_parcel' ? null : state.droppedSnackPosition,
          unpaidTeaCount: action.useCredit ? state.unpaidTeaCount + 1 : state.unpaidTeaCount,
          teaPurchasedCount:
            !action.useCredit && (catalogItem.id === 'item_chaya' || catalogItem.id === 'item_kattan')
              ? state.teaPurchasedCount + 1
              : state.teaPurchasedCount,
        },
        purchase.wallet,
      );

      if (action.useCredit) {
        const credited = withNotification(
          nextState,
          `Added ${catalogItem.name} to Kadam tab (₹${catalogItem.price} owed).`,
          'comedy',
        );
        return triggerReputationEvent(credited, 'tea_credit_borrowed');
      }

      const purchased = withNotification(
        nextState,
        catalogItem.category === 'cosmetic'
          ? `Purchased & equipped ${catalogItem.name} (-₹${catalogItem.price})!`
          : `Purchased ${catalogItem.name} (-₹${catalogItem.price})! Added to Inventory.`,
        'success',
      );
      return catalogItem.shopId === 'chaya_kada'
        ? triggerReputationEvent(purchased, 'tea_paid')
        : purchased;
    }

    case 'REPAY_CREDIT': {
      const repay = repayCreditAmount(
        state.wallet,
        action.amount,
        state.dayNumber,
        state.timeOfDay,
      );
      if (!repay.ok) {
        return withNotification(
          state,
          repay.reason ?? 'Could not process credit repayment.',
          'comedy',
        );
      }

      const updated = withNotification(
        withWallet(
          {
            ...state,
            unpaidTeaCount: repay.clearedAll ? 0 : state.unpaidTeaCount,
            creditAuditTimerSeconds: repay.clearedAll ? 0 : state.creditAuditTimerSeconds,
          },
          repay.wallet,
        ),
        repay.clearedAll
          ? `Cleared entire ₹${repay.paidAmount} Kadam credit tab! Town trust restored!`
          : `Paid ₹${repay.paidAmount} toward Kadam tab (₹${repay.wallet.outstandingCredit} remaining).`,
        'success',
      );
      return repay.clearedAll
        ? processQuestEvent(
            triggerReputationEvent(updated, 'tea_credit_settled'),
            { type: 'kadam_settled' },
          )
        : updated;
    }

    case 'USE_INVENTORY_ITEM': {
      const item = state.inventory.find((entry) => entry.id === action.itemId);
      if (!item) return state;

      if (item.category === 'cosmetic') {
        const isEquipped = state.equippedCosmeticIds.includes(item.id);
        const nextEquipped = isEquipped
          ? state.equippedCosmeticIds.filter((id) => id !== item.id)
          : [...state.equippedCosmeticIds, item.id];
        return withNotification(
          {
            ...state,
            equippedCosmeticIds: nextEquipped,
            equippedCosmetics: computeEquippedCosmetics(nextEquipped),
          },
          isEquipped ? `Unequipped ${item.name}.` : `Equipped ${item.name} on character!`,
          'info',
        );
      }

      if (item.category === 'snack') {
        const nextInv = consumeItemFromInventory(state.inventory, item.id, 1);
        const warmsUp = item.id === 'item_chaya' || item.id === 'item_kattan';
        return withNotification(
          {
            ...state,
            inventory: nextInv,
            playerWetSeconds: warmsUp ? 0 : state.playerWetSeconds,
            teaSipTick: warmsUp ? state.teaSipTick + 1 : state.teaSipTick,
          },
          warmsUp
            ? `Sipped ${item.name}! Warmed right up (monsoon chill cleared).`
            : `Enjoyed ${item.name}! Tasty Kavala fuel.`,
          'success',
        );
      }

      if (item.category === 'parcel') {
        return withNotification(
          state,
          `${item.name}: Deliver safely to Saraswathi Teacher at Menon House (SE Residential Lane).`,
          'info',
        );
      }

      if (item.category === 'mission') {
        return withNotification(
          state,
          `${item.name}: Show this proof to Kuttappan or Kunjuettan [E] to clear your name!`,
          'info',
        );
      }

      if (item.category === 'festival') {
        return withNotification(
          state,
          `${item.name}: Ready for Utsava Festival Ground ceremonies!`,
          'info',
        );
      }

      return withNotification(state, `${item.name}: ${item.description}`, 'info');
    }

    case 'OPEN_MISSIONS_MODAL':
      return {
        ...state,
        isMissionModalOpen: true,
        isPaused: false,
        isPhoneOpen: false,
        isBlackboardOpen: false,
        activeShopId: null,
      };

    case 'CLOSE_MISSIONS_MODAL':
      return {
        ...state,
        isMissionModalOpen: false,
      };

    case 'ACCEPT_QUEST': {
      const def = QUEST_MAP[action.questId];
      if (!def) return state;
      const flags = state.worldMemory.storyFlags;
      const isLocked =
        Boolean(def.lockedIfFlags?.some((f) => flags.includes(f))) ||
        Boolean(
          def.unlockedByFlags &&
            def.unlockedByFlags.length > 0 &&
            !def.unlockedByFlags.every((f) => flags.includes(f)),
        );
      if (isLocked) {
        return withNotification(
          state,
          def.lockReason ?? `Mission locked by earlier story decisions.`,
          'comedy',
        );
      }
      const nextStates = acceptQuest(state.questStates, action.questId);
      const nextDamageStage =
        action.questId === 'panchayat_loudspeaker_mystery' && state.damageControlStage === 'inactive'
          ? ('investigate_speaker' as const)
          : state.damageControlStage;
      const nextMissionStage =
        action.questId === 'tea_shop_parcel' && state.missionStage === 'not_started'
          ? ('collect_parcel' as const)
          : state.missionStage;
      return withNotification(
        {
          ...state,
          questStates: nextStates,
          trackedQuestId: action.questId,
          damageControlStage: nextDamageStage,
          missionStage: nextMissionStage,
        },
        `Mission Accepted: ${def.title}!`,
        'info',
      );
    }

    case 'ABANDON_QUEST': {
      const def = QUEST_MAP[action.questId];
      if (!def || !def.canAbandon) return state;
      const nextStates = abandonQuest(state.questStates, action.questId);
      const nextTracked =
        state.trackedQuestId === action.questId ? null : state.trackedQuestId;
      const abandonMem = `Walked away from "${def.title}" — villagers remember broken commitments.`;
      return withNotification(
        {
          ...state,
          questStates: nextStates,
          trackedQuestId: nextTracked,
          worldMemory: {
            ...state.worldMemory,
            storyFlags: addStoryFlag(state.worldMemory.storyFlags, 'abandoned_an_errand'),
            memoriesRecorded: state.worldMemory.memoriesRecorded.includes(abandonMem)
              ? state.worldMemory.memoriesRecorded
              : [abandonMem, ...state.worldMemory.memoriesRecorded].slice(0, 24),
          },
          npcTrust: {
            ...state.npcTrust,
            npc_babu: Math.max(0, (state.npcTrust.npc_babu ?? 22) - 5),
            npc_appu: Math.max(0, (state.npcTrust.npc_appu ?? 28) - 4),
          },
        },
        `Abandoned "${def.title}". Townspeople noticed you walked away from the task.`,
        'comedy',
      );
    }

    case 'RESTART_QUEST': {
      const def = QUEST_MAP[action.questId];
      if (!def || !def.canAbandon) return state;
      const nextStates = restartQuest(state.questStates, action.questId);
      const nextDamageStage =
        action.questId === 'panchayat_loudspeaker_mystery' && state.damageControlStage === 'inactive'
          ? ('investigate_speaker' as const)
          : state.damageControlStage;
      return withNotification(
        {
          ...state,
          questStates: nextStates,
          trackedQuestId: action.questId,
          damageControlStage: nextDamageStage,
        },
        `Restarted Mission: ${def.title}!`,
        'info',
      );
    }

    case 'SET_TRACKED_QUEST':
      return {
        ...state,
        trackedQuestId: action.questId,
      };

    case 'CHECK_WEDDING_DELIVERY': {
      if (state.questStates.wrong_wedding_parcel?.status === 'active') {
        return processQuestEvent(state, {
          type: 'house_door_interacted',
          houseId: action.houseId,
        });
      }
      const warned = withNotification(
        state,
        `Wrong house! ${action.houseName} is NOT Menon House—neighbors noticed (+Gossip)!`,
        'comedy',
      );
      return triggerReputationEvent(warned, 'parcel_delivered_wrong');
    }

    case 'BUS_STOP_CHECKED':
      return processQuestEvent(state, { type: 'bus_stop_checked' });

    case 'NUDGE_COMEDY_CHAIR':
      return withNotification(
        {
          ...state,
          chairNudgeCount: state.chairNudgeCount + 1,
        },
        'KRRREEEK-BOING! The white plastic chair screeched across the veranda!',
        'comedy',
      );

    case 'PET_STRAY_DOG':
      return withNotification(
        {
          ...state,
          reputation: clampReputationStat(
            state.reputation + 1,
            REPUTATION_LIMITS.reputation.min,
            REPUTATION_LIMITS.reputation.max,
          ),
        },
        'Woof! Pappu wagged his tail and trotted along behind your mundu! (+1 Respect)',
        'success',
      );

    case 'TRIGGER_INCONVENIENT_CALL': {
      const callId = state.nextNotificationId;
      const lines =
        action.reason === 'slip'
          ? {
              caller: 'Kunjuettan',
              message:
                '"Monu! Did you just slip in wet moss? Quick—can you check if my newspaper blew away?!"',
            }
          : {
              caller: 'Appu (Club)',
              message:
                '"Hello?! Why are you sprinting madakki-kuthal right now—bring safety pins for the stage banner!"',
            };
      return {
        ...state,
        nextNotificationId: callId + 1,
        incomingComedyCall: { id: callId, caller: lines.caller, message: lines.message },
      };
    }

    case 'DISMISS_COMEDY_CALL':
      return {
        ...state,
        incomingComedyCall: null,
      };

    case 'TICK_EVENTS': {
      const { nextState: nextEvents, startedEvents, endedEvents } = advanceEventManager(
        state.eventManager,
        action.dt,
        { timeOfDay: state.timeOfDay, weather: state.weather },
      );

      const nextAuditTimer =
        state.wallet.outstandingCredit > 0 ? state.creditAuditTimerSeconds + action.dt : 0;
      const shouldAuditCredit =
        state.wallet.outstandingCredit > 0 && nextAuditTimer >= CREDIT_AUDIT_INTERVAL_SECONDS;

      let working: CentralGameState = {
        ...state,
        eventManager: nextEvents,
        playerWetSeconds: Math.max(0, state.playerWetSeconds - action.dt),
        creditAuditTimerSeconds: shouldAuditCredit ? 0 : nextAuditTimer,
      };

      if (shouldAuditCredit) {
        working = triggerReputationEvent(
          withNotification(
            working,
            `Chaya Kada Whisper: Your unpaid ₹${state.wallet.outstandingCredit} Kadam balance got noticed (+Gossip)!`,
            'comedy',
          ),
          'kadam_overdue',
        );
      }

      for (const id of startedEvents) {
        if (id === 'ksrtc_bus') {
          playBusHornSound();
          working = withNotification(
            working,
            '🚌 KSRTC Fast Passenger approaching Kavala Bus Stop!',
            'info',
          );
        } else if (id === 'power_cut') {
          playPowerCutSound(true);
          working = withNotification(
            working,
            '⚡ KSEB Power Cut! Streetlights off — Tea Shop switched to emergency lamp!',
            'comedy',
          );
        }
      }

      for (const id of endedEvents) {
        if (id === 'power_cut') {
          playPowerCutSound(false);
          working = withNotification(
            working,
            '💡 Electricity restored by KSEB! Streetlights & shops back online.',
            'success',
          );
        }
      }

      return working;
    }

    case 'TRIGGER_EVENT_DEBUG': {
      const eventId = action.eventId;
      let nextTime = state.timeOfDay;
      if (eventId === 'power_cut' && state.timeOfDay === 'day') {
        nextTime = 'evening';
      }
      const updatedMgr = triggerEventManually(state.eventManager, eventId);
      const cfg = ENVIRONMENTAL_EVENTS[eventId];
      if (eventId === 'ksrtc_bus') {
        playBusHornSound();
      } else {
        playPowerCutSound(true);
      }

      return withNotification(
        {
          ...state,
          timeOfDay: nextTime,
          eventManager: updatedMgr,
          isPaused: false,
        },
        eventId === 'power_cut'
          ? `⚡ ${cfg.title} active! Streetlights off, emergency lamp & phone flashlights on!`
          : `🚌 ${cfg.title} rolling down Kavala road!`,
        eventId === 'power_cut' ? 'comedy' : 'info',
      );
    }

    case 'STOP_EVENT_DEBUG': {
      const updatedMgr = stopEventManually(state.eventManager, action.eventId);
      if (action.eventId === 'power_cut') {
        playPowerCutSound(false);
      }
      return withNotification(
        {
          ...state,
          eventManager: updatedMgr,
          isPaused: false,
        },
        action.eventId === 'power_cut'
          ? '💡 Electricity restored manually!'
          : '🚌 KSRTC Bus route cleared.',
        'info',
      );
    }

    case 'TOGGLE_AUTO_EVENTS':
      return withNotification(
        {
          ...state,
          eventManager: {
            ...state.eventManager,
            autoEventsEnabled: !state.eventManager.autoEventsEnabled,
          },
        },
        `Automatic Environmental Events: ${!state.eventManager.autoEventsEnabled ? 'ON' : 'OFF'}`,
        'info',
      );

    case 'SPLASH_PLAYER_FROM_BUS':
      return withNotification(
        {
          ...state,
          playerWetSeconds: 35,
        },
        '💦 SPLASH! The KSRTC bus soaked your mundu from a puddle! Talk to an NPC for reactions!',
        'comedy',
      );

    case 'SET_ACTIVE_TITLE':
      return {
        ...state,
        activeTitleId: action.titleId,
      };

    case 'SET_SHOW_TITLE_ABOVE_PLAYER':
      return {
        ...state,
        showTitleAbovePlayer: action.show,
      };

    case 'DISMISS_REPUTATION_POPUP':
      return {
        ...state,
        reputationPopups: state.reputationPopups.filter((p) => p.id !== action.id),
      };

    case 'SET_PAUSED':
      return {
        ...state,
        isPaused: action.paused,
      };

    case 'TOGGLE_PAUSED':
      return {
        ...state,
        isPaused: !state.isPaused,
      };

    case 'SET_POINTER_LOCKED':
      return {
        ...state,
        isPointerLocked: action.locked,
      };

    case 'SET_TIME_OF_DAY':
      if (state.timeOfDay === action.timeOfDay) return state;
      return applyMorningTransition(state, action.timeOfDay);

    case 'TOGGLE_TIME_OF_DAY': {
      const idx = TIME_ORDER.indexOf(state.timeOfDay);
      const nextMode = TIME_ORDER[(idx + 1) % TIME_ORDER.length] ?? 'day';
      return applyMorningTransition(state, nextMode);
    }

    case 'SET_WEATHER':
      if (state.weather === action.weather) return state;
      return withNotification(
        {
          ...state,
          weather: action.weather,
        },
        WEATHER_LABELS[action.weather],
        'info',
      );

    case 'CYCLE_WEATHER': {
      const currentIdx = WEATHER_ORDER.indexOf(state.weather);
      const nextWeather = WEATHER_ORDER[(currentIdx + 1) % WEATHER_ORDER.length] ?? 'clear';
      return withNotification(
        {
          ...state,
          weather: nextWeather,
        },
        WEATHER_LABELS[nextWeather],
        'info',
      );
    }

    case 'SET_CURRENT_ZONE':
      if (state.currentZoneName === action.zoneName) return state;
      return {
        ...state,
        currentZoneName: action.zoneName,
      };

    case 'SET_MOUSE_SENSITIVITY': {
      const nextSettings = sanitizeSettings({
        ...state.settings,
        cameraSensitivity: action.sensitivity,
      });
      return {
        ...state,
        mouseSensitivity: nextSettings.cameraSensitivity,
        settings: nextSettings,
      };
    }

    case 'UPDATE_SETTINGS': {
      const nextSettings = sanitizeSettings({
        ...state.settings,
        ...action.partial,
      });
      return {
        ...state,
        settings: nextSettings,
        mouseSensitivity: nextSettings.cameraSensitivity,
      };
    }

    case 'MARK_SAVED': {
      const nextBase: CentralGameState = {
        ...state,
        lastSavedAt: action.savedAt,
        lastSaveReason: action.reason,
        savedGameSummary: action.snapshot,
      };
      return action.reason === 'manual'
        ? withNotification(nextBase, '💾 Saved progress to local browser storage!', 'success')
        : nextBase;
    }

    case 'DISMISS_CONTINUE_PROMPT':
      return {
        ...state,
        isContinuePromptOpen: false,
      };

    case 'OPEN_MAIN_MENU':
      return {
        ...state,
        isMainMenuOpen: true,
        isPaused: false,
        isPhoneOpen: false,
        activeShopId: null,
        isMissionModalOpen: false,
        isBlackboardOpen: false,
        activeDialogueNodeId: null,
        activeMiniGame: null,
        isPhotoModeOpen: false,
        isTutorialOpen: false,
        isCompletionOpen: false,
        activeCinematic: null,
        isRidingBicycle: false,
        isInsideArchive: false,
      };

    case 'RESUME_FROM_MAIN_MENU':
      return {
        ...state,
        isMainMenuOpen: false,
        hasEnteredWorld: true,
        isPaused: false,
      };

    case 'TRIGGER_INTERACT_ANIM':
      return {
        ...state,
        interactAnimTick: state.interactAnimTick + 1,
      };

    case 'GRANT_MULTIPLAYER_REWARD': {
      if (state.claimedServerRewardIds.includes(action.rewardId)) {
        return state;
      }
      const nextWallet = recordEarnings(
        state.wallet,
        action.money,
        action.source === 'coop_parcel' ? 'Co-op Crate Delivery' : 'Shared Carrom Win',
        state.dayNumber,
        state.timeOfDay,
      );
      const nextRespect = clampReputationStat(
        state.reputation + action.respect,
        REPUTATION_LIMITS.reputation.min,
        REPUTATION_LIMITS.reputation.max,
      );
      const nextFame = clampReputationStat(
        state.fame + action.fame,
        REPUTATION_LIMITS.fame.min,
        REPUTATION_LIMITS.fame.max,
      );
      const popupId = state.nextPopupId;
      const rewarded = withNotification(
        withWallet(
          {
            ...state,
            reputation: nextRespect,
            fame: nextFame,
            carromWins:
              action.source === 'carrom_match' ? state.carromWins + 1 : state.carromWins,
            claimedServerRewardIds: [...state.claimedServerRewardIds, action.rewardId],
            reputationPopups: [
              ...state.reputationPopups.slice(-2),
              {
                id: popupId,
                respectDelta: nextRespect - state.reputation,
                fameDelta: nextFame - state.fame,
                gossipDelta: 0,
                label: action.source === 'coop_parcel' ? 'Co-op Delivery' : 'Shared Carrom',
              },
            ],
            nextPopupId: popupId + 1,
          },
          nextWallet,
        ),
        action.message,
        'success',
      );
      return syncUnlockedTitles(rewarded);
    }

    case 'LOAD_SAVED_GAME': {
      const data = action.data;
      const safeTransform = clampTransformSafely(data.playerTransform);
      const nextHeadlines = computeHeadlinesForState({
        dayNumber: data.dayNumber,
        missionStage: data.missionStage,
        hasDroppedParcelInRain: data.hasDroppedParcelInRain,
        unpaidTeaCount: data.unpaidTeaCount,
        teaPurchasedCount: data.teaPurchasedCount,
        damageControlStage: data.damageControlStage,
        discoveredClueIds: data.discoveredClueIds,
        collectedItemIds: data.collectedItemIds,
      });

      const restored: CentralGameState = syncUnlockedTitles({
        ...state,
        money: data.wallet.currentMoney,
        wallet: data.wallet,
        inventory: data.inventory,
        ownedCosmeticIds: data.ownedCosmeticIds,
        equippedCosmeticIds: data.equippedCosmeticIds,
        equippedCosmetics: computeEquippedCosmetics(data.equippedCosmeticIds),
        reputation: data.reputation,
        fame: data.fame,
        gossip: data.gossip,
        activeTitleId: data.activeTitleId,
        unlockedTitleIds: data.unlockedTitleIds,
        showTitleAbovePlayer: data.showTitleAbovePlayer,
        missionStage: data.missionStage,
        damageControlStage: data.damageControlStage,
        questStates: data.questStates,
        trackedQuestId: data.trackedQuestId,
        droppedParcelPosition: data.droppedParcelPosition,
        hasDroppedParcelInRain: data.hasDroppedParcelInRain,
        droppedSnackPosition: data.droppedSnackPosition,
        discoveredClueIds: data.discoveredClueIds,
        collectedItemIds: data.collectedItemIds,
        eavesdropCount: data.eavesdropCount,
        carromWins: data.carromWins,
        footballGoalsScored: data.footballGoalsScored,
        festivalTasksCompleted: data.festivalTasksCompleted,
        chairNudgeCount: data.chairNudgeCount,
        teaPurchasedCount: data.teaPurchasedCount,
        unpaidTeaCount: data.unpaidTeaCount,
        dayNumber: data.dayNumber,
        timeOfDay: data.timeOfDay,
        weather: data.weather,
        morningHeadlines: nextHeadlines,
        settings: data.settings,
        mouseSensitivity: data.settings.cameraSensitivity,
        isContinuePromptOpen: false,
        isMainMenuOpen: false,
        hasEnteredWorld: true,
        savedGameSummary: data,
        loadedPlayerTransform: safeTransform,
        playerLoadTick: state.playerLoadTick + 1,
        isPaused: false,
        isPhoneOpen: false,
        activeShopId: null,
        isMissionModalOpen: false,
        isBlackboardOpen: false,
        isSittingAtBench: false,
        activeDialogueNodeId: null,
        activeNpcId: null,
        activeMiniGame: null,
        crowAttackActive: false,
        lastSavedAt: data.savedAt,
        lastSaveReason: data.reason,
        ownedDecorIds: data.ownedDecorIds ?? [],
        equippedDecorIds: data.equippedDecorIds ?? [],
        photos: data.photos ?? [],
        tutorialSeen: data.tutorialSeen ?? true,
        completionSeen: data.completionSeen ?? false,
        isPhotoModeOpen: false,
        isTutorialOpen: false,
        isCompletionOpen: false,
        activeCinematic: null,
        isRidingBicycle: false,
        isInsideArchive: false,
        worldMemory: data.worldMemory ?? createInitialWorldMemory(),
        npcTrust: data.npcTrust ?? createInitialNpcTrustMap(),
      });

      return withNotification(
        restored,
        `Loaded Day ${data.dayNumber} save (${data.reason === 'manual' ? 'Manual' : 'Checkpoint'})!`,
        'success',
      );
    }

    case 'START_NEW_GAME': {
      const freshTransform: SavePlayerTransform = {
        x: 0,
        y: 0,
        z: 12,
        yaw: Math.PI,
      };
      return withNotification(
        {
          ...initialState,
          settings: state.settings,
          mouseSensitivity: state.settings.cameraSensitivity,
          loadedPlayerTransform: freshTransform,
          playerLoadTick: state.playerLoadTick + 1,
          playerResetTick: state.playerResetTick + 1,
          savedGameSummary: null,
          isContinuePromptOpen: false,
          isMainMenuOpen: false,
          hasEnteredWorld: true,
          lastSavedAt: null,
          lastSaveReason: null,
          nextNotificationId: state.nextNotificationId,
          notifications: state.notifications.slice(-1),
          activeCinematic: OPENING_CINEMATIC,
          worldMemory: createInitialWorldMemory(),
          npcTrust: createInitialNpcTrustMap(),
          isRidingBicycle: false,
          isInsideArchive: false,
        },
        'Started a fresh Day 1 game in Vellimala (Kavala Junction)!',
        'info',
      );
    }

    case 'SET_NEARBY_INTERACTABLE': {
      const prev = state.nearbyInteractable;
      const next = action.target;
      if (
        prev?.id === next?.id &&
        prev?.kind === next?.kind &&
        prev?.label === next?.label
      ) {
        return state;
      }
      return {
        ...state,
        nearbyInteractable: next,
      };
    }

    case 'PUSH_NOTIFICATION':
      return withNotification(state, action.text, action.tone);

    case 'DISMISS_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== action.id),
      };

    case 'RESET_PLAYER_POSITION':
      return withNotification(
        {
          ...state,
          isSittingAtBench: false,
          playerResetTick: state.playerResetTick + 1,
          isPaused: false,
        },
        'Returned to Kavala Junction road.',
        'info',
      );

    case 'RESET_MISSION': {
      const baseReset = {
        money: INITIAL_MONEY,
        reputation: INITIAL_REPUTATION,
        fame: 0,
        gossip: 0,
        unlockedTitleIds: [],
        activeTitleId: null,
        reputationPopups: [],
        dayNumber: 1,
        inventory: [],
        missionStage: 'not_started' as const,
        damageControlStage: 'inactive' as const,
        droppedParcelPosition: null,
        hasDroppedParcelInRain: false,
        unpaidTeaCount: 0,
        teaPurchasedCount: 0,
        footballGoalsScored: 0,
        carromWins: 0,
        festivalTasksCompleted: 0,
        discoveredClueIds: [],
        collectedItemIds: [],
        eavesdropCount: 0,
        lastEavesdrop: null,
        isBlackboardOpen: false,
        isSittingAtBench: false,
        eventManager: createInitialEventManagerState(),
        playerWetSeconds: 0,
        activeDialogueNodeId: null,
        activeNpcId: null,
        isPaused: false,
        playerResetTick: state.playerResetTick + 1,
        activeMiniGame: null,
        crowAttackActive: false,
        droppedSnackPosition: null,
        wallet: createInitialWallet(INITIAL_MONEY),
        creditAuditTimerSeconds: 0,
        ownedCosmeticIds: [],
        equippedCosmeticIds: [],
        equippedCosmetics: DEFAULT_EQUIPPED_COSMETICS,
        isPhoneOpen: false,
        activePhoneTab: 'menu' as const,
        activeShopId: null,
        questStates: createInitialQuestStates(),
        trackedQuestId: 'tea_shop_parcel',
        isMissionModalOpen: false,
      };
      return withNotification(
        {
          ...state,
          ...baseReset,
          morningHeadlines: computeHeadlinesForState(baseReset),
        },
        "Mission & town events reset. Talk to Kunjuettan at Chandran's Tea Shop!",
        'info',
      );
    }

    default:
      return state;
  }
}

export interface GameStoreContextValue {
  readonly state: CentralGameState;
  readonly interactWith: (target: InteractableInfo) => void;
  readonly selectDialogueChoice: (choiceIndex: number) => void;
  readonly closeDialogue: () => void;
  readonly closeBlackboard: () => void;
  readonly standUpFromBench: () => void;
  readonly orderTea: (drink: 'chaya' | 'kattan', onCredit: boolean) => void;
  readonly payCreditTab: () => void;
  readonly completeEavesdrop: () => void;
  readonly dropParcelAt: (position: Vec3Tuple) => void;
  readonly notifySlipWithoutParcel: () => void;
  readonly tickEvents: (dt: number) => void;
  readonly triggerEventDebug: (eventId: EnvironmentalEventId) => void;
  readonly stopEventDebug: (eventId: EnvironmentalEventId) => void;
  readonly toggleAutoEvents: () => void;
  readonly splashPlayerFromBus: () => void;
  readonly setActiveTitle: (titleId: KavalaTitleId | null) => void;
  readonly setShowTitleAbovePlayer: (show: boolean) => void;
  readonly dismissReputationPopup: (id: number) => void;
  readonly setPaused: (paused: boolean) => void;
  readonly togglePaused: () => void;
  readonly setPointerLocked: (locked: boolean) => void;
  readonly setTimeOfDay: (mode: TimeOfDay) => void;
  readonly toggleTimeOfDay: () => void;
  readonly setWeather: (weather: WeatherMode) => void;
  readonly cycleWeather: () => void;
  readonly setCurrentZoneName: (zoneName: string) => void;
  readonly setMouseSensitivity: (value: number) => void;
  readonly setNearbyInteractable: (target: InteractableInfo | null) => void;
  readonly dismissNotification: (id: number) => void;
  readonly resetPlayerPosition: () => void;
  readonly resetMission: () => void;
  readonly closeMiniGame: () => void;
  readonly completeCarromMiniGame: () => void;
  readonly completeMicCheckMiniGame: () => void;
  readonly completeFootballMiniGame: (goalsScored: number, shotsTaken: number) => void;
  readonly rideKsrtcBus: (payload: {
    stopId: string;
    fare: number;
    targetPos: Vec3Tuple;
    targetYaw: number;
    stopName: string;
    isHomeRoute?: boolean;
  }) => void;
  readonly buyHomeDecor: (decorId: HomeDecorId) => void;
  readonly toggleEquipDecor: (decorId: HomeDecorId) => void;
  readonly openPhotoMode: () => void;
  readonly closePhotoMode: () => void;
  readonly savePhoto: (dataUrl: string, filter: PhotoFilter, caption: string) => void;
  readonly deletePhoto: (photoId: string) => void;
  readonly openTutorial: () => void;
  readonly closeTutorial: () => void;
  readonly openCompletion: () => void;
  readonly closeCompletion: () => void;
  readonly openBusTravel: () => void;
  readonly openHomeDecor: () => void;
  readonly importSaveJson: (rawJson: string) => void;
  readonly toggleBicycle: () => void;
  readonly dismissCinematic: () => void;
  readonly triggerOpeningCinematic: () => void;
  readonly replayChapterIntro: (chapter: StoryChapterNumber) => void;
  readonly replayFlashback: (flashbackId: keyof typeof FLASHBACK_SEQUENCES) => void;
  readonly solveEvidenceComparison: () => void;
  readonly applyDialogueAction: (action: DialogueAction) => void;
  readonly buySnackParcel: () => void;
  readonly triggerCrowAttack: (isDebug?: boolean) => void;
  readonly resolveCrowAttack: (defended: boolean) => void;
  readonly openPhone: (tab?: PhoneAppId) => void;
  readonly closePhone: () => void;
  readonly setPhoneTab: (tab: PhoneAppId) => void;
  readonly openShop: (shopId: ShopId) => void;
  readonly closeShop: () => void;
  readonly buyShopItem: (itemId: InventoryItemId, useCredit: boolean) => void;
  readonly repayCredit: (amount: number | 'all') => void;
  readonly useInventoryItem: (itemId: InventoryItemId) => void;
  readonly openMissionsModal: () => void;
  readonly closeMissionsModal: () => void;
  readonly acceptOptionalQuest: (questId: string) => void;
  readonly abandonOptionalQuest: (questId: string) => void;
  readonly restartOptionalQuest: (questId: string) => void;
  readonly setTrackedQuest: (questId: string | null) => void;
  readonly triggerInconvenientCall: (reason: 'slip' | 'sprint') => void;
  readonly dismissComedyCall: () => void;
  readonly saveGameNow: () => void;
  readonly continueSavedGame: () => void;
  readonly startNewGame: () => void;
  readonly dismissContinuePrompt: () => void;
  readonly openMainMenu: () => void;
  readonly resumeFromMainMenu: () => void;
  readonly updateSettings: (partial: Partial<GameSettings>) => void;
  readonly grantServerReward: (payload: {
    rewardId: string;
    source: 'coop_parcel' | 'carrom_match';
    money: number;
    respect: number;
    fame: number;
    message: string;
  }) => void;
  readonly pushNotification: (text: string, tone?: GameNotification['tone']) => void;
}

const GameStoreContext = createContext<GameStoreContextValue | null>(null);

export function GameStoreProvider({ children }: { readonly children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialStoreState);
  const stateRef = useRef(state);
  stateRef.current = state;
  const lastPersistedCheckpointRef = useRef(state.checkpointSeq);

  useEffect(() => {
    writeSettingsToStorage(state.settings);
    setSfxMasterVolume(state.settings.soundVolume);
    setAmbientMusicVolume(state.settings.musicVolume);
  }, [state.settings]);

  useEffect(() => {
    if (
      state.checkpointSeq > 0 &&
      state.checkpointSeq !== lastPersistedCheckpointRef.current
    ) {
      lastPersistedCheckpointRef.current = state.checkpointSeq;
      const snapshot = buildSaveSnapshot(state, 'checkpoint');
      if (writeSaveToStorage(snapshot)) {
        dispatch({
          type: 'MARK_SAVED',
          savedAt: snapshot.savedAt,
          reason: 'checkpoint',
          snapshot,
        });
      }
    }
  }, [state]);

  const interactWith = useCallback(
    (target: InteractableInfo) => {
      if (
        state.isPaused ||
        state.isMainMenuOpen ||
        state.isContinuePromptOpen ||
        state.activeDialogueNodeId !== null ||
        state.isBlackboardOpen ||
        state.activeMiniGame !== null ||
        state.isPhoneOpen ||
        state.isMissionModalOpen ||
        state.activeShopId !== null
      ) {
        return;
      }

      dispatch({ type: 'TRIGGER_INTERACT_ANIM' });
      playUiSound('click');

      if (target.kind === 'shop' && target.shopId) {
        dispatch({ type: 'OPEN_SHOP', shopId: target.shopId });
        return;
      }

      if (target.kind === 'blackboard') {
        dispatch({ type: 'OPEN_BLACKBOARD' });
        return;
      }

      if (target.kind === 'tea_bench') {
        dispatch({ type: 'SET_SITTING_BENCH', sitting: true });
        return;
      }

      if (target.kind === 'loudspeaker') {
        if (
          state.damageControlStage !== 'investigate_speaker' &&
          state.damageControlStage !== 'prove_innocence' &&
          state.damageControlStage !== 'completed'
        ) {
          playPaChimeSound();
        }
        dispatch({ type: 'INSPECT_LOUDSPEAKER' });
        return;
      }

      if (target.kind === 'comedy_chair') {
        playChairScrapeSound();
        dispatch({ type: 'NUDGE_COMEDY_CHAIR' });
        return;
      }

      if (target.kind === 'stray_dog') {
        playDogBarkSound();
        dispatch({ type: 'PET_STRAY_DOG' });
        return;
      }

      if (target.kind === 'carrom_board') {
        playParcelSound('pickup');
        dispatch({ type: 'OPEN_MINI_GAME', game: 'carrom' });
        return;
      }

      if (target.kind === 'mic_check') {
        playParcelSound('pickup');
        dispatch({ type: 'OPEN_MINI_GAME', game: 'mic_check' });
        return;
      }

      if (target.kind === 'football_pitch') {
        playParcelSound('pickup');
        dispatch({ type: 'OPEN_MINI_GAME', game: 'football' });
        return;
      }

      if (target.kind === 'bus_stop_board') {
        playBusHornSound();
        dispatch({ type: 'OPEN_MINI_GAME', game: 'bus_travel' });
        return;
      }

      if (target.kind === 'home_decor') {
        playParcelSound('pickup');
        dispatch({ type: 'OPEN_MINI_GAME', game: 'home_decor' });
        return;
      }

      if (target.kind === 'festival_lamp') {
        playParcelSound('pickup');
        dispatch({ type: 'COMPLETE_FESTIVAL_TASK' });
        return;
      }

      if (target.kind === 'wrong_delivery_door') {
        dispatch({
          type: 'CHECK_WEDDING_DELIVERY',
          houseId: target.id,
          houseName: target.inspectionMessage ?? 'This house',
        });
        return;
      }

      if (target.kind === 'collectible' && target.collectibleId) {
        playParcelSound('pickup');
        dispatch({ type: 'COLLECT_WORLD_ITEM', collectibleId: target.collectibleId });
        return;
      }

      if (target.kind === 'story_lore' && target.loreId) {
        playPaChimeSound();
        dispatch({ type: 'COLLECT_STORY_LORE', loreId: target.loreId });
        return;
      }

      if (target.kind === 'vayanashala_archive') {
        playParcelSound('pickup');
        dispatch({ type: 'INSPECT_VAYANASHALA_ARCHIVE' });
        return;
      }

      if (target.kind === 'exit_archive') {
        playUiSound('click');
        dispatch({ type: 'EXIT_ARCHIVE' });
        return;
      }

      if (target.kind === 'archive_register') {
        playPaChimeSound();
        dispatch({ type: 'READ_ARCHIVE_REGISTER' });
        return;
      }

      if (target.kind === 'festival_applause') {
        playPaChimeSound();
        dispatch({ type: 'CELEBRATE_FESTIVAL_CROWD' });
        return;
      }

      if (target.kind === 'village_bicycle') {
        playUiSound('confirm');
        dispatch({ type: 'TOGGLE_BICYCLE' });
        return;
      }

      if (target.kind === 'npc') {
        const npcId = target.npcId ?? target.id;
        const npc = NPC_MAP[npcId];
        if (!npc) return;

        if (
          npc.id === 'npc_saraswathi' &&
          state.missionStage === 'deliver_parcel' &&
          state.droppedParcelPosition !== null
        ) {
          dispatch({
            type: 'PUSH_NOTIFICATION',
            text: 'You dropped the Mystery Parcel! Pick it up first before handing it to Teacher!',
            tone: 'comedy',
          });
          return;
        }

        const ctx = buildDialogueContext(state, npc.id);
        const rule = selectConversationEntry(npc, ctx);
        if (!rule) return;

        dispatch({
          type: 'OPEN_DIALOGUE',
          nodeId: rule.entryNodeId,
          npcId: npc.id,
          entryId: rule.id,
        });
        return;
      }

      if (target.kind === 'parcel') {
        if (target.id === 'dropped_snack') {
          playParcelSound('pickup');
          dispatch({ type: 'RECOVER_DROPPED_SNACK' });
          return;
        }
        if (target.id === 'dropped_parcel') {
          playParcelSound('pickup');
          dispatch({ type: 'RECOVER_DROPPED_PARCEL' });
          return;
        }
        if (state.missionStage === 'collect_parcel') {
          playParcelSound('pickup');
          dispatch({ type: 'PICKUP_PARCEL' });
        } else if (state.missionStage === 'not_started') {
          dispatch({
            type: 'PUSH_NOTIFICATION',
            text: 'Talk to Kunjuettan first before taking parcels off the counter!',
            tone: 'comedy',
          });
        }
        return;
      }

      if (target.kind === 'delivery_door') {
        if (state.missionStage === 'deliver_parcel') {
          if (state.droppedParcelPosition !== null) {
            dispatch({
              type: 'PUSH_NOTIFICATION',
              text: 'You dropped the Mystery Parcel! Pick it up first before knocking!',
              tone: 'comedy',
            });
            return;
          }
          dispatch({
            type: 'OPEN_DIALOGUE',
            nodeId: 'delivery_house_complete_1',
            npcId: 'npc_saraswathi',
          });
        } else if (state.missionStage === 'completed') {
          dispatch({
            type: 'PUSH_NOTIFICATION',
            text: 'Saraswathi Teacher already received the parcel!',
            tone: 'info',
          });
        } else {
          dispatch({
            type: 'PUSH_NOTIFICATION',
            text: 'Menon House — nothing to deliver here yet.',
            tone: 'info',
          });
        }
        return;
      }

      if (target.kind === 'landmark' && target.inspectionMessage) {
        dispatch({
          type: 'PUSH_NOTIFICATION',
          text: target.inspectionMessage,
          tone: 'comedy',
        });
        if (target.id === 'landmark_bus_stop') {
          dispatch({ type: 'BUS_STOP_CHECKED' });
        }
      }
    },
    [state],
  );

  const selectDialogueChoice = useCallback(
    (choiceIndex: number) => {
      if (!state.activeDialogueNodeId) return;
      const node = DIALOGUE_NODES[state.activeDialogueNodeId];
      if (!node) {
        dispatch({ type: 'CLOSE_DIALOGUE' });
        return;
      }
      const ctx = buildDialogueContext(state, state.activeNpcId ?? undefined);
      const visibleChoices = getVisibleChoices(node, ctx);
      const choice = visibleChoices[choiceIndex];
      if (!choice) return;

      if (choice.action) {
        dispatch({ type: 'APPLY_DIALOGUE_ACTION', action: choice.action });
      }
      if (choice.nextNodeId) {
        dispatch({ type: 'OPEN_DIALOGUE', nodeId: choice.nextNodeId });
      } else {
        dispatch({ type: 'CLOSE_DIALOGUE' });
      }
    },
    [state],
  );

  const dropParcelAt = useCallback((position: Vec3Tuple) => {
    playParcelSound('drop');
    dispatch({ type: 'DROP_PARCEL', position });
  }, []);

  const notifySlipWithoutParcel = useCallback(() => {
    dispatch({
      type: 'PUSH_NOTIFICATION',
      text: 'Whoa! Wet laterite moss is slippery—slow down from madakki-kuthal!',
      tone: 'comedy',
    });
  }, []);

  const tickEvents = useCallback((dt: number) => dispatch({ type: 'TICK_EVENTS', dt }), []);
  const triggerEventDebug = useCallback(
    (eventId: EnvironmentalEventId) => dispatch({ type: 'TRIGGER_EVENT_DEBUG', eventId }),
    [],
  );
  const stopEventDebug = useCallback(
    (eventId: EnvironmentalEventId) => dispatch({ type: 'STOP_EVENT_DEBUG', eventId }),
    [],
  );
  const toggleAutoEvents = useCallback(() => dispatch({ type: 'TOGGLE_AUTO_EVENTS' }), []);
  const splashPlayerFromBus = useCallback(() => {
    playPuddleSplashSound();
    dispatch({ type: 'SPLASH_PLAYER_FROM_BUS' });
  }, []);

  const closeDialogue = useCallback(() => dispatch({ type: 'CLOSE_DIALOGUE' }), []);
  const closeBlackboard = useCallback(() => dispatch({ type: 'CLOSE_BLACKBOARD' }), []);
  const standUpFromBench = useCallback(
    () => dispatch({ type: 'SET_SITTING_BENCH', sitting: false }),
    [],
  );
  const orderTea = useCallback((drink: 'chaya' | 'kattan', onCredit: boolean) => {
    playTeaShopClinkSound();
    playTeaSipSound();
    dispatch({ type: 'ORDER_TEA', drink, onCredit });
  }, []);
  const payCreditTab = useCallback(() => dispatch({ type: 'PAY_CREDIT_TAB' }), []);
  const completeEavesdrop = useCallback(() => dispatch({ type: 'COMPLETE_EAVESDROP' }), []);
  const setActiveTitle = useCallback(
    (titleId: KavalaTitleId | null) => dispatch({ type: 'SET_ACTIVE_TITLE', titleId }),
    [],
  );
  const setShowTitleAbovePlayer = useCallback(
    (show: boolean) => dispatch({ type: 'SET_SHOW_TITLE_ABOVE_PLAYER', show }),
    [],
  );
  const dismissReputationPopup = useCallback(
    (id: number) => dispatch({ type: 'DISMISS_REPUTATION_POPUP', id }),
    [],
  );
  const setPaused = useCallback((paused: boolean) => dispatch({ type: 'SET_PAUSED', paused }), []);
  const togglePaused = useCallback(() => dispatch({ type: 'TOGGLE_PAUSED' }), []);
  const setPointerLocked = useCallback(
    (locked: boolean) => dispatch({ type: 'SET_POINTER_LOCKED', locked }),
    [],
  );
  const setTimeOfDay = useCallback(
    (timeOfDay: TimeOfDay) => dispatch({ type: 'SET_TIME_OF_DAY', timeOfDay }),
    [],
  );
  const toggleTimeOfDay = useCallback(() => dispatch({ type: 'TOGGLE_TIME_OF_DAY' }), []);
  const setWeather = useCallback(
    (weather: WeatherMode) => dispatch({ type: 'SET_WEATHER', weather }),
    [],
  );
  const cycleWeather = useCallback(() => dispatch({ type: 'CYCLE_WEATHER' }), []);
  const setCurrentZoneName = useCallback(
    (zoneName: string) => dispatch({ type: 'SET_CURRENT_ZONE', zoneName }),
    [],
  );
  const setMouseSensitivity = useCallback(
    (sensitivity: number) => dispatch({ type: 'SET_MOUSE_SENSITIVITY', sensitivity }),
    [],
  );
  const setNearbyInteractable = useCallback(
    (target: InteractableInfo | null) => dispatch({ type: 'SET_NEARBY_INTERACTABLE', target }),
    [],
  );
  const dismissNotification = useCallback(
    (id: number) => dispatch({ type: 'DISMISS_NOTIFICATION', id }),
    [],
  );
  const resetPlayerPosition = useCallback(() => dispatch({ type: 'RESET_PLAYER_POSITION' }), []);
  const resetMission = useCallback(() => dispatch({ type: 'RESET_MISSION' }), []);
  const closeMiniGame = useCallback(() => dispatch({ type: 'CLOSE_MINI_GAME' }), []);
  const completeCarromMiniGame = useCallback(
    () => dispatch({ type: 'COMPLETE_CARROM_MINIGAME' }),
    [],
  );
  const completeMicCheckMiniGame = useCallback(
    () => dispatch({ type: 'COMPLETE_MIC_CHECK_MINIGAME' }),
    [],
  );
  const completeFootballMiniGame = useCallback(
    (goalsScored: number, shotsTaken: number) =>
      dispatch({ type: 'COMPLETE_FOOTBALL_MINIGAME', goalsScored, shotsTaken }),
    [],
  );
  const rideKsrtcBus = useCallback(
    (payload: {
      stopId: string;
      fare: number;
      targetPos: Vec3Tuple;
      targetYaw: number;
      stopName: string;
      isHomeRoute?: boolean;
    }) => {
      playBusHornSound();
      dispatch({ type: 'RIDE_KSRTC_BUS', ...payload });
    },
    [],
  );
  const buyHomeDecor = useCallback((decorId: HomeDecorId) => {
    playParcelSound('pickup');
    dispatch({ type: 'BUY_HOME_DECOR', decorId });
  }, []);
  const toggleEquipDecor = useCallback((decorId: HomeDecorId) => {
    playUiSound('click');
    dispatch({ type: 'TOGGLE_EQUIP_DECOR', decorId });
  }, []);
  const openPhotoMode = useCallback(() => {
    playUiSound('open');
    dispatch({ type: 'OPEN_PHOTO_MODE' });
  }, []);
  const closePhotoMode = useCallback(() => {
    playUiSound('close');
    dispatch({ type: 'CLOSE_PHOTO_MODE' });
  }, []);
  const savePhoto = useCallback((dataUrl: string, filter: PhotoFilter, caption: string) => {
    playPaChimeSound();
    dispatch({ type: 'SAVE_PHOTO', dataUrl, filter, caption });
  }, []);
  const deletePhoto = useCallback((photoId: string) => {
    playUiSound('click');
    dispatch({ type: 'DELETE_PHOTO', photoId });
  }, []);
  const openTutorial = useCallback(() => {
    playUiSound('open');
    dispatch({ type: 'OPEN_TUTORIAL' });
  }, []);
  const closeTutorial = useCallback(() => {
    playUiSound('close');
    dispatch({ type: 'CLOSE_TUTORIAL' });
  }, []);
  const openCompletion = useCallback(() => {
    playPaChimeSound();
    dispatch({ type: 'OPEN_COMPLETION' });
  }, []);
  const closeCompletion = useCallback(() => {
    playUiSound('close');
    dispatch({ type: 'CLOSE_COMPLETION' });
  }, []);
  const openBusTravel = useCallback(() => {
    playBusHornSound();
    dispatch({ type: 'OPEN_MINI_GAME', game: 'bus_travel' });
  }, []);
  const openHomeDecor = useCallback(() => {
    playUiSound('open');
    dispatch({ type: 'OPEN_MINI_GAME', game: 'home_decor' });
  }, []);
  const importSaveJson = useCallback((rawJson: string) => {
    const parsed = parseAndMigrateSave(rawJson);
    if (parsed.status === 'ok') {
      writeSaveToStorage(parsed.data);
      playParcelSound('pickup');
      dispatch({ type: 'LOAD_SAVED_GAME', data: parsed.data });
    } else {
      dispatch({
        type: 'PUSH_NOTIFICATION',
        text:
          parsed.status === 'corrupted'
            ? `Import rejected: ${parsed.error}`
            : 'Selected save file was empty.',
        tone: 'comedy',
      });
    }
  }, []);
  const toggleBicycle = useCallback(() => {
    playUiSound('click');
    dispatch({ type: 'TOGGLE_BICYCLE' });
  }, []);
  const dismissCinematic = useCallback(() => {
    playUiSound('confirm');
    dispatch({ type: 'DISMISS_CINEMATIC' });
  }, []);
  const triggerOpeningCinematic = useCallback(() => {
    playUiSound('open');
    dispatch({ type: 'TRIGGER_OPENING_CINEMATIC' });
  }, []);
  const buySnackParcel = useCallback(() => {
    playParcelSound('pickup');
    dispatch({ type: 'BUY_SNACK_PARCEL' });
  }, []);
  const triggerCrowAttack = useCallback((isDebug = false) => {
    playCrowSound(false);
    dispatch({ type: 'TRIGGER_CROW_ATTACK', isDebug });
  }, []);
  const resolveCrowAttack = useCallback((defended: boolean) => {
    playCrowSound(true);
    dispatch({ type: 'RESOLVE_CROW_ATTACK', defended });
  }, []);
  const openPhone = useCallback(
    (tab?: PhoneAppId) => dispatch({ type: 'OPEN_PHONE', tab }),
    [],
  );
  const closePhone = useCallback(() => dispatch({ type: 'CLOSE_PHONE' }), []);
  const setPhoneTab = useCallback(
    (tab: PhoneAppId) => dispatch({ type: 'SET_PHONE_TAB', tab }),
    [],
  );
  const openShop = useCallback((shopId: ShopId) => dispatch({ type: 'OPEN_SHOP', shopId }), []);
  const closeShop = useCallback(() => dispatch({ type: 'CLOSE_SHOP' }), []);
  const buyShopItem = useCallback((itemId: InventoryItemId, useCredit: boolean) => {
    playParcelSound('pickup');
    dispatch({ type: 'BUY_SHOP_ITEM', itemId, useCredit });
  }, []);
  const repayCredit = useCallback((amount: number | 'all') => {
    playParcelSound('pickup');
    dispatch({ type: 'REPAY_CREDIT', amount });
  }, []);
  const useInventoryItem = useCallback((itemId: InventoryItemId) => {
    if (itemId === 'item_chaya' || itemId === 'item_kattan') {
      playTeaSipSound();
    } else {
      playParcelSound('pickup');
    }
    dispatch({ type: 'USE_INVENTORY_ITEM', itemId });
  }, []);
  const openMissionsModal = useCallback(() => dispatch({ type: 'OPEN_MISSIONS_MODAL' }), []);
  const closeMissionsModal = useCallback(() => dispatch({ type: 'CLOSE_MISSIONS_MODAL' }), []);
  const acceptOptionalQuest = useCallback(
    (questId: string) => dispatch({ type: 'ACCEPT_QUEST', questId }),
    [],
  );
  const abandonOptionalQuest = useCallback(
    (questId: string) => dispatch({ type: 'ABANDON_QUEST', questId }),
    [],
  );
  const restartOptionalQuest = useCallback(
    (questId: string) => dispatch({ type: 'RESTART_QUEST', questId }),
    [],
  );
  const setTrackedQuest = useCallback(
    (questId: string | null) => dispatch({ type: 'SET_TRACKED_QUEST', questId }),
    [],
  );
  const triggerInconvenientCall = useCallback(
    (reason: 'slip' | 'sprint') => dispatch({ type: 'TRIGGER_INCONVENIENT_CALL', reason }),
    [],
  );
  const dismissComedyCall = useCallback(() => dispatch({ type: 'DISMISS_COMEDY_CALL' }), []);

  const saveGameNow = useCallback(() => {
    const snapshot = buildSaveSnapshot(stateRef.current, 'manual');
    if (writeSaveToStorage(snapshot)) {
      playParcelSound('pickup');
      dispatch({
        type: 'MARK_SAVED',
        savedAt: snapshot.savedAt,
        reason: 'manual',
        snapshot,
      });
    } else {
      dispatch({
        type: 'PUSH_NOTIFICATION',
        text: 'Could not write save to local browser storage.',
        tone: 'comedy',
      });
    }
  }, []);

  const continueSavedGame = useCallback(() => {
    const candidate = stateRef.current.savedGameSummary;
    if (candidate) {
      playParcelSound('pickup');
      dispatch({ type: 'LOAD_SAVED_GAME', data: candidate });
      return;
    }
    const freshRead = readSaveFromStorage();
    if (freshRead.status === 'ok') {
      playParcelSound('pickup');
      dispatch({ type: 'LOAD_SAVED_GAME', data: freshRead.data });
    } else {
      dispatch({ type: 'DISMISS_CONTINUE_PROMPT' });
      dispatch({
        type: 'PUSH_NOTIFICATION',
        text: 'No valid local save found — continuing current town walk.',
        tone: 'comedy',
      });
    }
  }, []);

  const startNewGame = useCallback(() => {
    clearSaveFromStorage();
    dispatch({ type: 'START_NEW_GAME' });
  }, []);

  const dismissContinuePrompt = useCallback(
    () => dispatch({ type: 'DISMISS_CONTINUE_PROMPT' }),
    [],
  );

  const openMainMenu = useCallback(() => {
    playUiSound('open');
    dispatch({ type: 'OPEN_MAIN_MENU' });
  }, []);

  const resumeFromMainMenu = useCallback(() => {
    playUiSound('confirm');
    dispatch({ type: 'RESUME_FROM_MAIN_MENU' });
  }, []);

  const updateSettings = useCallback(
    (partial: Partial<GameSettings>) => {
      playUiSound('click');
      dispatch({ type: 'UPDATE_SETTINGS', partial });
    },
    [],
  );

  const grantServerReward = useCallback(
    (payload: {
      rewardId: string;
      source: 'coop_parcel' | 'carrom_match';
      money: number;
      respect: number;
      fame: number;
      message: string;
    }) => {
      playParcelSound('pickup');
      dispatch({ type: 'GRANT_MULTIPLAYER_REWARD', ...payload });
    },
    [],
  );

  const pushNotification = useCallback(
    (text: string, tone: GameNotification['tone'] = 'info') => {
      dispatch({ type: 'PUSH_NOTIFICATION', text, tone });
    },
    [],
  );

  const replayFlashback = useCallback((flashbackId: keyof typeof FLASHBACK_SEQUENCES) => {
    playPaChimeSound();
    dispatch({ type: 'PLAY_FLASHBACK', flashbackId });
  }, []);

  const replayChapterIntro = useCallback((chapter: StoryChapterNumber) => {
    playPaChimeSound();
    dispatch({ type: 'PLAY_CHAPTER_INTRO', chapter });
  }, []);

  const solveEvidenceComparison = useCallback(() => {
    playPaChimeSound();
    dispatch({ type: 'SOLVE_EVIDENCE_COMPARISON' });
  }, []);

  const applyDialogueAction = useCallback((action: DialogueAction) => {
    playUiSound('confirm');
    dispatch({ type: 'APPLY_DIALOGUE_ACTION', action });
  }, []);

  const value = useMemo<GameStoreContextValue>(
    () => ({
      state,
      interactWith,
      selectDialogueChoice,
      closeDialogue,
      closeBlackboard,
      standUpFromBench,
      orderTea,
      payCreditTab,
      completeEavesdrop,
      dropParcelAt,
      notifySlipWithoutParcel,
      tickEvents,
      triggerEventDebug,
      stopEventDebug,
      toggleAutoEvents,
      splashPlayerFromBus,
      setActiveTitle,
      setShowTitleAbovePlayer,
      dismissReputationPopup,
      setPaused,
      togglePaused,
      setPointerLocked,
      setTimeOfDay,
      toggleTimeOfDay,
      setWeather,
      cycleWeather,
      setCurrentZoneName,
      setMouseSensitivity,
      setNearbyInteractable,
      dismissNotification,
      resetPlayerPosition,
      resetMission,
      closeMiniGame,
      completeCarromMiniGame,
      completeMicCheckMiniGame,
      completeFootballMiniGame,
      rideKsrtcBus,
      buyHomeDecor,
      toggleEquipDecor,
      openPhotoMode,
      closePhotoMode,
      savePhoto,
      deletePhoto,
      openTutorial,
      closeTutorial,
      openCompletion,
      closeCompletion,
      openBusTravel,
      openHomeDecor,
      importSaveJson,
      toggleBicycle,
      dismissCinematic,
      triggerOpeningCinematic,
      buySnackParcel,
      triggerCrowAttack,
      resolveCrowAttack,
      openPhone,
      closePhone,
      setPhoneTab,
      openShop,
      closeShop,
      buyShopItem,
      repayCredit,
      useInventoryItem,
      openMissionsModal,
      closeMissionsModal,
      acceptOptionalQuest,
      abandonOptionalQuest,
      restartOptionalQuest,
      setTrackedQuest,
      triggerInconvenientCall,
      dismissComedyCall,
      saveGameNow,
      continueSavedGame,
      startNewGame,
      dismissContinuePrompt,
      openMainMenu,
      resumeFromMainMenu,
      updateSettings,
      grantServerReward,
      pushNotification,
      replayChapterIntro,
      replayFlashback,
      solveEvidenceComparison,
      applyDialogueAction,
    }),
    [
      state,
      interactWith,
      selectDialogueChoice,
      closeDialogue,
      closeBlackboard,
      standUpFromBench,
      orderTea,
      payCreditTab,
      completeEavesdrop,
      dropParcelAt,
      notifySlipWithoutParcel,
      tickEvents,
      triggerEventDebug,
      stopEventDebug,
      toggleAutoEvents,
      splashPlayerFromBus,
      setActiveTitle,
      setShowTitleAbovePlayer,
      dismissReputationPopup,
      setPaused,
      togglePaused,
      setPointerLocked,
      setTimeOfDay,
      toggleTimeOfDay,
      setWeather,
      cycleWeather,
      setCurrentZoneName,
      setMouseSensitivity,
      setNearbyInteractable,
      dismissNotification,
      resetPlayerPosition,
      resetMission,
      closeMiniGame,
      completeCarromMiniGame,
      completeMicCheckMiniGame,
      completeFootballMiniGame,
      rideKsrtcBus,
      buyHomeDecor,
      toggleEquipDecor,
      openPhotoMode,
      closePhotoMode,
      savePhoto,
      deletePhoto,
      openTutorial,
      closeTutorial,
      openCompletion,
      closeCompletion,
      openBusTravel,
      openHomeDecor,
      importSaveJson,
      toggleBicycle,
      dismissCinematic,
      triggerOpeningCinematic,
      buySnackParcel,
      triggerCrowAttack,
      resolveCrowAttack,
      openPhone,
      closePhone,
      setPhoneTab,
      openShop,
      closeShop,
      buyShopItem,
      repayCredit,
      useInventoryItem,
      openMissionsModal,
      closeMissionsModal,
      acceptOptionalQuest,
      abandonOptionalQuest,
      restartOptionalQuest,
      setTrackedQuest,
      triggerInconvenientCall,
      dismissComedyCall,
      saveGameNow,
      continueSavedGame,
      startNewGame,
      dismissContinuePrompt,
      openMainMenu,
      resumeFromMainMenu,
      updateSettings,
      grantServerReward,
      pushNotification,
      replayChapterIntro,
      replayFlashback,
      solveEvidenceComparison,
      applyDialogueAction,
    ],
  );

  return <GameStoreContext.Provider value={value}>{children}</GameStoreContext.Provider>;
}

export function useGameStore(): GameStoreContextValue {
  const ctx = useContext(GameStoreContext);
  if (!ctx) {
    throw new Error('useGameStore must be used inside GameStoreProvider');
  }
  return ctx;
}
