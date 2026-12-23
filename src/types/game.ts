export type Vec3Tuple = readonly [number, number, number];

export type TimeOfDay = 'day' | 'evening' | 'night';

export type WeatherMode = 'clear' | 'light_rain' | 'heavy_rain';

export type MissionStage =
  | 'not_started'
  | 'collect_parcel'
  | 'deliver_parcel'
  | 'completed';

export type DamageControlStage =
  | 'inactive'
  | 'investigate_speaker'
  | 'prove_innocence'
  | 'completed';

export type InventoryCategory =
  | 'parcel'
  | 'snack'
  | 'collectible'
  | 'mission'
  | 'festival'
  | 'cosmetic';

export type InventoryItemId =
  | 'tea_shop_parcel'
  | 'snack_parcel'
  | 'item_chaya'
  | 'item_kattan'
  | 'item_parippu_vada'
  | 'item_banana_chips'
  | 'carrom_striker'
  | 'festival_brass_badge'
  | 'collectible_bus_ticket'
  | 'collectible_vintage_coin'
  | 'collectible_football_card'
  | 'collectible_phone_charm'
  | 'item_vintage_cassette'
  | 'item_crow_evidence'
  | 'item_chenda_sticks'
  | 'item_vilakku_oil'
  | 'cosmetic_royal_kasavu'
  | 'cosmetic_blue_shirt'
  | 'cosmetic_crimson_thorthu'
  | 'cosmetic_aviators';

export type PhotoFilter = 'classic' | 'monsoon' | 'sepia' | 'festival';

export interface SavedPhoto {
  readonly id: string;
  readonly dataUrl: string;
  readonly filter: PhotoFilter;
  readonly caption: string;
  readonly zoneName: string;
  readonly dayNumber: number;
  readonly takenAt: string;
}

export type HomeDecorId =
  | 'decor_nilavilakku'
  | 'decor_pookkalam'
  | 'decor_toranam'
  | 'decor_wall_art'
  | 'decor_teak_swing';

export interface HomeDecorItemDef {
  readonly id: HomeDecorId;
  readonly name: string;
  readonly malayalamName: string;
  readonly price: number;
  readonly description: string;
  readonly accentColor: string;
}

export type StoryChapterNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface StoryChapterDef {
  readonly id: StoryChapterNumber;
  readonly title: string;
  readonly malayalamTitle: string;
  readonly subtitle: string;
  readonly objectiveSummary: string;
  readonly keyLocation: string;
}

export type NpcFriendshipTier = 'Stranger' | 'Acquaintance' | 'Friend' | 'Confidant';

export interface NpcWatchedFlagDef {
  readonly flag: StoryFlagId;
  readonly reactionNote: string;
}

export interface NpcRelationshipProfile {
  readonly npcId: string;
  readonly storyRole: string;
  readonly favoriteTopic: string;
  readonly memoryNote: string;
  readonly dailyRoutineSummary: string;
  readonly personalHistory: string;
  readonly hiddenSecret: string;
  readonly secretRequiresTrust?: number;
  readonly watchedFlags?: readonly NpcWatchedFlagDef[];
  readonly sideQuestId?: string;
  readonly initialTrust: number;
}

export type StoryLoreId =
  | 'lore_studio_photo_1988'
  | 'lore_vayanashala_letter'
  | 'lore_newspaper_1998'
  | 'lore_archive_ledger';

export interface StoryLoreItem {
  readonly id: StoryLoreId;
  readonly title: string;
  readonly malayalamTitle: string;
  readonly category: 'photograph' | 'letter' | 'clipping' | 'ledger';
  readonly chapterHint: StoryChapterNumber;
  readonly position: Vec3Tuple;
  readonly summary: string;
  readonly fullText: string;
}

export type DisputeResolutionChoice = 'mediate_peace' | 'expose_publicly';
export type VayanashalaPurposeChoice =
  | 'heritage_library'
  | 'youth_cultural_hub'
  | 'quiet_archive'
  | 'village_tea_cooperative';
export type EarnedEndingId = 'homecoming' | 'truth' | 'forgotten' | 'village_legend';

export type WitnessAccountId =
  | 'witness_unni'
  | 'witness_chandran'
  | 'witness_babu'
  | 'witness_saji'
  | 'witness_kuttappan'
  | 'witness_saraswathi';

export type StoryFlagId =
  | 'helped_kunjuettan_parcel'
  | 'abandoned_an_errand'
  | 'spread_gossip_about_player'
  | 'secret_promise_kept'
  | 'secret_truth_told'
  | 'secret_investigated_first'
  | 'deduced_evidence_comparison'
  | 'flashback_appan_complete'
  | 'flashback_football_complete'
  | 'flashback_chaya_rain_complete'
  | 'kunjuettan_special_trust'
  | 'tea_shop_revived'
  | 'shibu_promise_kept'
  | 'shibu_promise_broken'
  | 'rasiya_clue_verified'
  | 'velayudhan_rumor_relayed'
  | 'librarian_memory_unlocked'
  | 'panchayat_conflict_resolved'
  | 'biriyani_covered_quietly'
  | 'biriyani_exposed_publicly'
  | 'biriyani_feast_delivered'
  | 'newspaper_1998_veto_found'
  | 'koottukaran_confess_fear'
  | 'koottukaran_defend_dream'
  | 'powercut_night_rescued'
  | 'vaayanashala_reborn_community'
  | 'flashback_festival_complete'
  | 'flashback_rainy_complete';

export interface WorldMemoryState {
  readonly storyChapter: StoryChapterNumber;
  readonly completedChapters: readonly StoryChapterNumber[];
  readonly discoveredLoreIds: readonly StoryLoreId[];
  readonly witnessIdsRecorded: readonly WitnessAccountId[];
  readonly storyFlags: readonly StoryFlagId[];
  readonly memoriesRecorded: readonly string[];
  readonly disputeResolution: DisputeResolutionChoice | null;
  readonly vayanashalaPurpose: VayanashalaPurposeChoice | null;
  readonly endingUnlocked: VayanashalaPurposeChoice | null;
  readonly earnedEnding?: EarnedEndingId | null;
  readonly readingRoomUnlocked: boolean;
  readonly hasBicycle: boolean;
}

export interface FlashbackChoice {
  readonly label: string;
  readonly action: DialogueAction;
}

export interface CinematicSlide {
  readonly id: string;
  readonly title: string;
  readonly malayalamLine: string;
  readonly englishLine: string;
  readonly speakerLabel?: string;
  readonly cameraPos: Vec3Tuple;
  readonly cameraLookAt: Vec3Tuple;
  readonly cameraDrift?: Vec3Tuple;
  readonly choices?: readonly FlashbackChoice[];
}

export interface CinematicSequence {
  readonly id: string;
  readonly heading: string;
  readonly chapterTag: string;
  readonly isFlashback?: boolean;
  readonly memoryYear?: string;
  readonly slides: readonly CinematicSlide[];
}

export type CosmeticSlot = 'mundu' | 'shirt' | 'thorthu' | 'shades';

export interface EquippedCosmetics {
  readonly munduColor: string;
  readonly kasavuColor: string;
  readonly shirtColor: string;
  readonly thorthuColor: string;
  readonly hasShades: boolean;
}

export interface InventoryItem {
  readonly id: InventoryItemId;
  readonly name: string;
  readonly category: InventoryCategory;
  readonly description: string;
  readonly quantity: number;
  readonly actionLabel?: string;
}

export interface WalletTransaction {
  readonly id: number;
  readonly kind: 'earned' | 'spent' | 'credit_taken' | 'credit_repaid';
  readonly amount: number;
  readonly label: string;
  readonly timeLabel: string;
}

export interface PattupettiWallet {
  readonly currentMoney: number;
  readonly moneyEarned: number;
  readonly moneySpent: number;
  readonly outstandingCredit: number;
  readonly history: readonly WalletTransaction[];
  readonly nextTxId: number;
}

export type ShopId = 'chaya_kada' | 'market_stall';

export type PhoneAppId =
  | 'menu'
  | 'map'
  | 'messages'
  | 'contacts'
  | 'gossip'
  | 'wallet'
  | 'reputation'
  | 'events'
  | 'inventory'
  | 'album';

export interface PhoneMessage {
  readonly id: string;
  readonly senderName: string;
  readonly senderRole: string;
  readonly categoryLabel: 'MISSION' | 'KADAM' | 'CLUB' | 'RUMOR' | 'EVENT';
  readonly subject: string;
  readonly body: string;
  readonly hint: string;
  readonly timeLabel: string;
}

export interface ShopItemDef {
  readonly id: InventoryItemId;
  readonly shopId: ShopId;
  readonly name: string;
  readonly malayalamName: string;
  readonly category: InventoryCategory;
  readonly price: number;
  readonly supportsCredit: boolean;
  readonly description: string;
  readonly cosmeticSlot?: CosmeticSlot;
  readonly cosmeticValue?: string;
}

export type QuestCategory =
  | 'main_story'
  | 'daily_errands'
  | 'gossip_investigation'
  | 'tea_shop_tasks'
  | 'festival_missions'
  | 'mini_game_challenges'
  | 'hidden_discoveries';

export type QuestStatus = 'available' | 'active' | 'completed' | 'failed';

export interface QuestDefinition {
  readonly id: string;
  readonly title: string;
  readonly category: QuestCategory;
  readonly isMainStory?: boolean;
  readonly canAbandon: boolean;
  readonly description: string;
  readonly startingNpcId: string;
  readonly startingNpcName: string;
  readonly objective: string;
  readonly completionConditionText: string;
  readonly rewardMoney: number;
  readonly reputationEffects: {
    readonly respectDelta: number;
    readonly fameDelta: number;
    readonly gossipDelta: number;
  };
  readonly optionalDialogue: {
    readonly ml: string;
    readonly en: string;
  };
  readonly failureConditionText?: string;
  readonly unlockedByFlags?: readonly StoryFlagId[];
  readonly lockedIfFlags?: readonly StoryFlagId[];
  readonly lockReason?: string;
}

export interface QuestProgress {
  readonly status: QuestStatus;
  readonly attempts: number;
  readonly note?: string;
}

export type GraphicsQuality = 'low' | 'medium' | 'high';
export type TouchControlsMode = 'auto' | 'on' | 'off';

export interface GameSettings {
  readonly graphicsQuality: GraphicsQuality;
  readonly soundVolume: number;
  readonly musicVolume: number;
  readonly cameraSensitivity: number;
  readonly rainEffectsEnabled: boolean;
  readonly invertCameraY: boolean;
  readonly sprintToggle: boolean;
  readonly touchControls?: TouchControlsMode;
}

export interface SavePlayerTransform {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
}

export interface SavedGameDataV2 {
  readonly version: 2;
  readonly savedAt: string;
  readonly reason: 'checkpoint' | 'manual';
  readonly playerTransform: SavePlayerTransform;
  readonly wallet: PattupettiWallet;
  readonly inventory: readonly InventoryItem[];
  readonly ownedCosmeticIds: readonly InventoryItemId[];
  readonly equippedCosmeticIds: readonly InventoryItemId[];
  readonly reputation: number;
  readonly fame: number;
  readonly gossip: number;
  readonly activeTitleId: KavalaTitleId | null;
  readonly unlockedTitleIds: readonly KavalaTitleId[];
  readonly showTitleAbovePlayer: boolean;
  readonly missionStage: MissionStage;
  readonly damageControlStage: DamageControlStage;
  readonly questStates: Readonly<Record<string, QuestProgress>>;
  readonly trackedQuestId: string | null;
  readonly droppedParcelPosition: Vec3Tuple | null;
  readonly hasDroppedParcelInRain: boolean;
  readonly droppedSnackPosition: Vec3Tuple | null;
  readonly discoveredClueIds: readonly string[];
  readonly collectedItemIds: readonly string[];
  readonly eavesdropCount: number;
  readonly carromWins: number;
  readonly footballGoalsScored: number;
  readonly festivalTasksCompleted: number;
  readonly chairNudgeCount: number;
  readonly teaPurchasedCount: number;
  readonly unpaidTeaCount: number;
  readonly dayNumber: number;
  readonly timeOfDay: TimeOfDay;
  readonly weather: WeatherMode;
  readonly settings: GameSettings;
  readonly ownedDecorIds?: readonly HomeDecorId[];
  readonly equippedDecorIds?: readonly HomeDecorId[];
  readonly photos?: readonly SavedPhoto[];
  readonly tutorialSeen?: boolean;
  readonly completionSeen?: boolean;
  readonly worldMemory?: WorldMemoryState;
  readonly npcTrust?: Readonly<Record<string, number>>;
}

export interface MissionDefinition {
  readonly id: string;
  readonly title: string;
  readonly giverName: string;
  readonly rewardMoney: number;
  readonly rewardReputation: number;
  readonly stageObjectives: Readonly<Record<MissionStage, string>>;
}

export type DialogueAction =
  | 'accept_parcel_mission'
  | 'complete_delivery'
  | 'complete_damage_control'
  | 'advance_chapter_2'
  | 'advance_chapter_3'
  | 'advance_chapter_4'
  | 'advance_chapter_5'
  | 'resolve_dispute_mediate'
  | 'resolve_dispute_expose'
  | 'choose_purpose_library'
  | 'choose_purpose_youth_hub'
  | 'choose_purpose_archive'
  | 'choose_purpose_tea_coop'
  | 'gift_bicycle_kunjuettan'
  | 'reconnect_roshith_ch3'
  | 'record_witness_unni'
  | 'record_witness_chandran'
  | 'record_witness_babu'
  | 'record_witness_saji'
  | 'record_witness_kuttappan'
  | 'record_witness_saraswathi'
  | 'promise_keep_secret'
  | 'promise_tell_truth'
  | 'promise_investigate_first'
  | 'flashback_appan_ask_why'
  | 'flashback_appan_vow_guard'
  | 'flashback_football_pass'
  | 'flashback_football_shoot'
  | 'flashback_chaya_share'
  | 'flashback_chaya_run'
  | 'claim_kunjuettan_special_errand'
  | 'shibu_keep_promise'
  | 'shibu_break_promise'
  | 'complete_shibu_mission'
  | 'complete_rasiya_mission'
  | 'relay_velayudhan_rumor'
  | 'complete_librarian_mission'
  | 'complete_panchayat_mission'
  | 'biriyani_cover_quietly'
  | 'biriyani_expose_publicly'
  | 'complete_biriyani_feast_followup'
  | 'complete_1998_newspaper_mission'
  | 'koottukaran_choose_confess'
  | 'koottukaran_choose_defend'
  | 'complete_powercut_rescue_mission'
  | 'complete_vaayanashala_community_mission'
  | 'flashback_festival_drum'
  | 'flashback_festival_singer'
  | 'flashback_rainy_notebook'
  | 'flashback_rainy_boats';

export interface DialogueCondition {
  readonly missionStages?: readonly MissionStage[];
  readonly damageControlStages?: readonly DamageControlStage[];
  readonly weathers?: readonly WeatherMode[];
  readonly timesOfDay?: readonly TimeOfDay[];
  readonly minReputation?: number;
  readonly maxReputation?: number;
  readonly minFame?: number;
  readonly minGossip?: number;
  readonly requiresWetPlayer?: boolean;
  readonly requiresPowerCut?: boolean;
  readonly minChapter?: StoryChapterNumber;
  readonly maxChapter?: StoryChapterNumber;
  readonly requiresLoreIds?: readonly StoryLoreId[];
  readonly minNpcTrust?: number;
  readonly maxNpcTrust?: number;
  readonly requiresFlags?: readonly StoryFlagId[];
  readonly forbidsFlags?: readonly StoryFlagId[];
  readonly requiresCompletedQuests?: readonly string[];
  readonly requiresEarnedEndings?: readonly EarnedEndingId[];
}

export interface DialogueChoice {
  readonly label: string;
  readonly nextNodeId: string | null;
  readonly action?: DialogueAction;
  readonly condition?: DialogueCondition;
}

export type DialogueCameraFraming = 'over_shoulder' | 'dramatic_closeup' | 'two_shot';

export interface DialogueNode {
  readonly id: string;
  readonly speaker: string;
  readonly speakerRole: string;
  readonly malayalamText: string;
  readonly englishSubtitle: string;
  readonly cameraFraming?: DialogueCameraFraming;
  readonly sceneMood?: string;
  readonly choices: readonly DialogueChoice[];
}

export interface ConversationRule {
  readonly id: string;
  readonly entryNodeId: string;
  readonly priority: number;
  readonly condition?: DialogueCondition;
}

export type NpcRoleType =
  | 'tea_shop_owner'
  | 'local_gossip_uncle'
  | 'auto_driver'
  | 'football_player'
  | 'carrom_champion'
  | 'panchayat_worker'
  | 'neighbour'
  | 'shopkeeper'
  | 'college_student'
  | 'club_member'
  | 'childhood_friend'
  | 'investigator'
  | 'librarian'
  | 'panchayat_member';

export interface NpcAppearance {
  readonly skinColor: string;
  readonly shirtColor: string;
  readonly lowerColor: string;
  readonly lowerStyle: 'mundu' | 'pants' | 'sari';
  readonly kasavuColor?: string;
  readonly thorthuColor?: string;
  readonly hairColor: string;
  readonly hasMustache?: boolean;
  readonly prop?: 'clipboard' | 'book' | 'carrom_powder' | 'football' | 'tea_glass';
}

export interface NpcDefinition {
  readonly id: string;
  readonly name: string;
  readonly roleType: NpcRoleType;
  readonly roleTitle: string;
  readonly homeLocationName: string;
  readonly personality: string;
  readonly interactionRange: number;
  readonly walkSpeed: number;
  readonly missionConnection?: string;
  readonly appearance: NpcAppearance;
  readonly dayRoute: readonly Vec3Tuple[];
  readonly eveningSpot: Vec3Tuple;
  readonly nightSpot: Vec3Tuple;
  readonly conversations: readonly ConversationRule[];
}

export interface BoxCollider {
  readonly id: string;
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
  readonly maxY?: number;
}

export interface CylinderCollider {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly radius: number;
}

export type InteractableKind =
  | 'npc'
  | 'parcel'
  | 'delivery_door'
  | 'wrong_delivery_door'
  | 'landmark'
  | 'blackboard'
  | 'tea_bench'
  | 'loudspeaker'
  | 'collectible'
  | 'carrom_board'
  | 'football_pitch'
  | 'festival_lamp'
  | 'mic_check'
  | 'shop'
  | 'comedy_chair'
  | 'stray_dog'
  | 'bus_stop_board'
  | 'home_decor'
  | 'story_lore'
  | 'vayanashala_archive'
  | 'exit_archive'
  | 'archive_register'
  | 'festival_applause'
  | 'village_bicycle'
  | 'coop_parcel'
  | 'coop_delivery';

export interface InteractableInfo {
  readonly id: string;
  readonly kind: InteractableKind;
  readonly label: string;
  readonly position: Vec3Tuple;
  readonly radius: number;
  readonly npcId?: string;
  readonly collectibleId?: string;
  readonly loreId?: StoryLoreId;
  readonly shopId?: ShopId;
  readonly inspectionMessage?: string;
}

export type KavalaTitleId =
  | 'parambu_messi'
  | 'kavala_detective'
  | 'current_kambi'
  | 'parcel_king'
  | 'chaya_champion'
  | 'panchayat_problem_solver';

export interface KavalaTitleDef {
  readonly id: KavalaTitleId;
  readonly label: string;
  readonly malayalamSubtitle: string;
  readonly requirementText: string;
}

export interface ReputationChangePopup {
  readonly id: number;
  readonly respectDelta: number;
  readonly fameDelta: number;
  readonly gossipDelta: number;
  readonly label: string;
}

export interface TownZone {
  readonly id: string;
  readonly name: string;
  readonly malayalamName: string;
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export interface SlipperyMossZone {
  readonly id: string;
  readonly position: Vec3Tuple;
  readonly radius: number;
}

export interface RumorHeadline {
  readonly id: string;
  readonly malayalamHeadline: string;
  readonly englishHeadline: string;
  readonly sourceEvent: string;
}

export type ClueCategory = 'shortcut' | 'collectible' | 'mission' | 'lost_item' | 'event';

export interface EavesdropConversation {
  readonly id: string;
  readonly speakers: string;
  readonly malayalamText: string;
  readonly englishSubtitle: string;
  readonly clueId: string;
  readonly clueTitle: string;
  readonly clueDetail: string;
  readonly clueCategory: ClueCategory;
}

export interface WorldCollectibleDef {
  readonly id: InventoryItemId;
  readonly name: string;
  readonly description: string;
  readonly position: Vec3Tuple;
  readonly rewardMoney: number;
  readonly rewardReputation: number;
  readonly requiredClueId: string;
}

export interface GameNotification {
  readonly id: number;
  readonly text: string;
  readonly tone: 'info' | 'success' | 'comedy';
}
