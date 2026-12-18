import type {
  CinematicSequence,
  NpcFriendshipTier,
  NpcRelationshipProfile,
  StoryChapterDef,
  StoryChapterNumber,
  StoryLoreId,
  StoryLoreItem,
  VayanashalaPurposeChoice,
  WorldMemoryState,
} from '../types/game';

export const VELLIMALA_STORY_CHAPTERS: readonly StoryChapterDef[] = [
  {
    id: 1,
    title: 'Chapter 1 — The Return',
    malayalamTitle: 'അദ്ധ്യായം 1 — തിരിച്ചുവരവ്',
    subtitle: 'Homecoming to Vellimala & the Chaya Kada Express',
    objectiveSummary:
      'Reconnect with Kunjuettan at Chandran’s Chaya Kada, deliver Saraswathi Teacher’s parcel to Menon House, and ask Kunjuettan about the brass reading-room key.',
    keyLocation: "Chandran's Tea Shop & Menon House",
  },
  {
    id: 2,
    title: 'Chapter 2 — The Gossip Network',
    malayalamTitle: 'അദ്ധ്യായം 2 — കവല വർത്തമാനങ്ങൾ',
    subtitle: 'Letters, whispers & an 1988 photograph',
    objectiveSummary:
      'Read the Tea Shop Blackboard, eavesdrop on a bench conversation [H], find the 1988 Studio Photograph along Kuttan Tharavadu lane, and speak with Kunjuettan.',
    keyLocation: 'Chaya Kada Bench & Kuttan Tharavadu Lane',
  },
  {
    id: 3,
    title: 'Chapter 3 — The Forgotten Story',
    malayalamTitle: 'അദ്ധ്യായം 3 — മറന്ന കഥ',
    subtitle: 'Conflicting memories inside Vayanashala',
    objectiveSummary:
      'Recover the Dusty Letter, 1998 Newspaper Clipping & Archive Ledger near Vayanashala and the Canal, inspect the Vayanashala Archive Door [E], and question Unniyettan.',
    keyLocation: 'Vayanashala Reading Room & Canal Crossing',
  },
  {
    id: 4,
    title: 'Chapter 4 — The Village in Chaos',
    malayalamTitle: 'അദ്ധ്യായം 4 — ഉത്സവത്തിരക്ക്',
    subtitle: 'Monsoon storms, power cuts, football & festival chaos',
    objectiveSummary:
      'Boost Vellimala Festival Readiness to 50%+ by helping villagers with errands, Mic Check, Carrom, Football or Nilavilakku lighting, then check in with Appu at Utsava Ground.',
    keyLocation: 'Utsava Festival Ground, Football Turf & Town',
  },
  {
    id: 5,
    title: 'Chapter 5 — The Truth',
    malayalamTitle: 'അദ്ധ്യായം 5 — സത്യം',
    subtitle: 'What really happened to the 1998 flood fund',
    objectiveSummary:
      'Connect all four historical clues and speak with Chandrettan at the Tea Shop to mediate or expose the 1998 Vayanashala truth between him and Unniyettan.',
    keyLocation: "Chandran's Tea Shop & Vayanashala",
  },
  {
    id: 6,
    title: 'Chapter 6 — The Last Local',
    malayalamTitle: 'അദ്ധ്യായം 6 — അവസാന നാട്ടുകാരൻ',
    subtitle: 'A new purpose for Vayanashala & the Vellimala Finale',
    objectiveSummary:
      'Speak with Kunjuettan at Kavala during Utsava celebrations to dedicate Vayanashala Reading Room’s future and experience your personal Vellimala ending.',
    keyLocation: 'Kavala Junction & Utsava Festival Ground',
  },
];

export const CHAPTER_MAP: Readonly<Record<StoryChapterNumber, StoryChapterDef>> = Object.fromEntries(
  VELLIMALA_STORY_CHAPTERS.map((c) => [c.id, c]),
) as Readonly<Record<StoryChapterNumber, StoryChapterDef>>;

export const STORY_LORE_ITEMS: readonly StoryLoreItem[] = [
  {
    id: 'lore_studio_photo_1988',
    title: '1988 Kavala Studio Photograph',
    malayalamTitle: '1988 കവല സ്റ്റുഡിയോ ഫോട്ടോ',
    category: 'photograph',
    chapterHint: 2,
    position: [-15.2, 0, 15.8],
    summary:
      'Faded black-and-white group portrait outside Vayanashala: young Kunjuettan, Chandrettan, and Unniyettan laughing beneath a hand-painted festival banner.',
    fullText:
      'On the back in fountain pen: "Vellimala Yuva Vayanashala Sports & Reading Committee, Onam 1988 — Friends Before Everything."',
  },
  {
    id: 'lore_vayanashala_letter',
    title: 'Unsent 1998 Monsoon Letter',
    malayalamTitle: '1998 മഴക്കാലത്തെ അയക്കാത്ത കത്ത്',
    category: 'letter',
    chapterHint: 3,
    position: [-18.4, 0, -28.0],
    summary:
      'Folded inland letter tucked beside the Vayanashala porch post, signed "Your lifelong friend, Chandran."',
    fullText:
      '"Unniya, let the town gossip blame my bookkeeping if they must—I could never tell Saraswathi or her pupils that we spent the library roof money on her emergency monsoon clinic bills."',
  },
  {
    id: 'lore_newspaper_1998',
    title: '1998 Vellimala Express Clipping',
    malayalamTitle: '1998 വെള്ളിമല എക്സ്പ്രസ് പത്രക്കഷ്ണം',
    category: 'clipping',
    chapterHint: 3,
    position: [-29.2, 0, -2.8],
    summary:
      'Laminated newspaper page rescued near the Canal Bridge railing: "Severe July Floods Halt Vayanashala Renovation After Fund Dispute."',
    fullText:
      'Article note: "Though Panchayat elders recorded missing ₹4,200 from the Reading Room tin, an anonymous donor settled Menon House’s collapsed roof timber the very same night."',
  },
  {
    id: 'lore_archive_ledger',
    title: 'Torn Brass-Clasped Archive Ledger',
    malayalamTitle: 'പഴയ വായനശാല കണക്ക് പുസ്തകം',
    category: 'ledger',
    chapterHint: 3,
    position: [21.5, 0.5, -36.0],
    summary:
      'Water-stained ledger hidden behind the Utsava ground committee pillar with matching carbon receipts.',
    fullText:
      'Entry #47: "Paid ₹4,200 directly for Menon roof rafters & kerosene lamps — Co-signed secretly by Kunjuettan & Chandran. Receipt held back from Unni to protect his strict audit pride."',
  },
];

export const STORY_LORE_MAP: Readonly<Record<StoryLoreId, StoryLoreItem>> = Object.fromEntries(
  STORY_LORE_ITEMS.map((item) => [item.id, item]),
) as Readonly<Record<StoryLoreId, StoryLoreItem>>;

export const VAYANASHALA_ARCHIVE_POS = [-14.2, 0, -31.0] as const;
export const ARCHIVE_INTERIOR_Y = 40;
export const ARCHIVE_EXIT_POS = [0, 40, 3.25] as const;
export const ARCHIVE_TABLE_POS = [0, 40, -1.1] as const;
export const VILLAGE_BICYCLE_PARK_POS = [-9.6, 0, 10.6] as const;

export const NPC_PROFILES: readonly NpcRelationshipProfile[] = [
  {
    npcId: 'kunjuettan',
    storyRole: 'Your hometown uncle, Kavala chronicle-keeper, and quiet mentor.',
    favoriteTopic: '1988 festival trophies, tea-shop politics, and your years away in the city.',
    memoryNote: 'Taught you how to balance a parcel on an Atlas cycle before you left Vellimala.',
    sideQuestId: 'tea_shop_parcel',
    initialTrust: 45,
  },
  {
    npcId: 'npc_chandran',
    storyRole: "Selfless chaya-master of Vellimala who kept a 28-year secret out of pride.",
    favoriteTopic: 'Cardamom kattan ratios, honest Kadam slates, and old monsoon floods.',
    memoryNote: 'Used to pour half-glasses on credit whenever students waited for exam results.',
    sideQuestId: 'tea_shop_kadam_crisis',
    initialTrust: 35,
  },
  {
    npcId: 'npc_unniyettan',
    storyRole: 'Vayanashala Carrom champion and keeper of the locked upper reading archive.',
    favoriteTopic: 'Boric-powder striker spin and defending his strict library register.',
    memoryNote: 'Locked the upper archive in 1998 believing someone betrayed the club ledger.',
    sideQuestId: 'missing_carrom_striker',
    initialTrust: 20,
  },
  {
    npcId: 'npc_saraswathi',
    storyRole: 'Beloved retired schoolteacher at Menon House & pillar of Vellimala literacy.',
    favoriteTopic: 'Students’ handwritten letters and preserving Vayanashala books.',
    memoryNote: 'Never knew Chandran and Kunjuettan paid for her flooded roof rafters in 1998.',
    sideQuestId: 'tea_shop_parcel',
    initialTrust: 40,
  },
  {
    npcId: 'npc_kuttappan',
    storyRole: 'Philosophical Panchayat inspector who notices every broken wire and stone.',
    favoriteTopic: 'Moss prevention, bridge masonry, and clearing innocent locals of gossip.',
    memoryNote: 'Kept the flood-year bridge repair sketch folded in his Panchayat clipboard.',
    sideQuestId: 'panchayat_loudspeaker_mystery',
    initialTrust: 25,
  },
  {
    npcId: 'npc_meera',
    storyRole: 'Literature undergraduate cataloging ruined reading-room poetry between buses.',
    favoriteTopic: 'Malayalam short stories, KSRTC delays, and reopening the library.',
    memoryNote: 'Dreamt of turning Vayanashala into an evening student study room.',
    sideQuestId: 'last_bus_home',
    initialTrust: 30,
  },
  {
    npcId: 'npc_appu',
    storyRole: 'Energetic Navodaya Club festival organizer racing against monsoon clouds.',
    favoriteTopic: 'Chenda acoustics, stage lights, and turning Kavala into a cultural beacon.',
    memoryNote: 'Borrowed an old brass club crest as a kid to win local support for Utsava.',
    sideQuestId: 'festival_mic_disaster',
    initialTrust: 28,
  },
  {
    npcId: 'npc_roshith',
    storyRole: 'Panchayat Sevens striker determined to keep young players off their phones.',
    favoriteTopic: 'Banana-curve free kicks and floodlit mud-pitch glory.',
    memoryNote: 'Still keeps the torn poster from the last full Vellimala Sevens cup.',
    sideQuestId: 'parambu_messi_final',
    initialTrust: 22,
  },
  {
    npcId: 'npc_babu',
    storyRole: 'Chanthapadi provisions merchant juggling wedding orders and local jokes.',
    favoriteTopic: 'Nendran plantain grades, heirloom spices, and festival feast budgets.',
    memoryNote: 'Supplied free jaggery for Chandran’s late-night festival tea every year.',
    sideQuestId: 'wrong_wedding_parcel',
    initialTrust: 22,
  },
  {
    npcId: 'npc_saji',
    storyRole: 'Turbo auto pilot who knows every pothole, rumor, and shortcut in Vellimala.',
    favoriteTopic: 'Auto rallies, mistaken football celebrities, and snack-diving crows.',
    memoryNote: 'Drove you to the railway station the rainy morning you left town years ago.',
    sideQuestId: 'crow_ate_my_parcel',
    initialTrust: 26,
  },
];

export const NPC_PROFILE_MAP: Readonly<Record<string, NpcRelationshipProfile>> = Object.fromEntries(
  NPC_PROFILES.map((p) => [p.npcId, p]),
) as Readonly<Record<string, NpcRelationshipProfile>>;

export function createInitialNpcTrustMap(): Readonly<Record<string, number>> {
  const map: Record<string, number> = {};
  for (const profile of NPC_PROFILES) {
    map[profile.npcId] = profile.initialTrust;
  }
  return map;
}

export function getNpcFriendshipTier(trust: number): NpcFriendshipTier {
  if (trust >= 75) return 'Confidant';
  if (trust >= 50) return 'Friend';
  if (trust >= 25) return 'Acquaintance';
  return 'Stranger';
}

export function createInitialWorldMemory(): WorldMemoryState {
  return {
    storyChapter: 1,
    completedChapters: [],
    discoveredLoreIds: [],
    memoriesRecorded: ['Returned home to Vellimala after years away in the city.'],
    disputeResolution: null,
    vayanashalaPurpose: null,
    endingUnlocked: null,
    readingRoomUnlocked: false,
    hasBicycle: false,
  };
}

export function computeFestivalReadiness(input: {
  readonly questStates: Readonly<Record<string, { readonly status: string }>>;
  readonly discoveredLoreCount: number;
  readonly festivalTasksCompleted: number;
  readonly carromWins: number;
  readonly footballGoalsScored: number;
}): number {
  const sideQuestIds = [
    'missing_carrom_striker',
    'wrong_wedding_parcel',
    'current_poyee_kavala',
    'panchayat_loudspeaker_mystery',
    'parambu_messi_final',
    'great_pazhampori_delivery',
    'last_bus_home',
    'tea_shop_kadam_crisis',
    'crow_ate_my_parcel',
    'festival_mic_disaster',
  ];
  let score = 15;
  for (const qid of sideQuestIds) {
    if (input.questStates[qid]?.status === 'completed') {
      score += 12;
    }
  }
  score += Math.min(20, input.discoveredLoreCount * 5);
  score += Math.min(10, input.festivalTasksCompleted * 5);
  score += Math.min(10, (input.carromWins + input.footballGoalsScored) * 5);
  return Math.min(100, score);
}

export const OPENING_CINEMATIC: CinematicSequence = {
  id: 'opening_return',
  heading: 'CHAPTER 1 · THE RETURN TO VELLIMALA',
  chapterTag: 'വെള്ളിമല — കവല ജംഗ്ഷൻ',
  slides: [
    {
      id: 'intro_1',
      title: 'Back After Four Monsoon Seasons',
      speakerLabel: 'Nostalgia on Laterite Dust',
      malayalamLine: 'വർഷങ്ങൾക്ക് ശേഷം വീണ്ടും വെള്ളിമലയിലെ മണ്ണിലേക്ക്. കവലയുടെ മണം പോലും മാറിയിട്ടില്ല.',
      englishLine:
        'After four years in distant city traffic, your muddy shoes touch Vellimala’s red laterite lane once more.',
      cameraPos: [0, 8.5, 22],
      cameraLookAt: [0, 1.5, 0],
    },
    {
      id: 'intro_2',
      title: "Chandran's Steam & Kunjuettan's Voice",
      speakerLabel: 'Chandran’s Chaya Kada',
      malayalamLine: 'ചായക്കടയിലെ തിളയ്ക്കുന്ന വെള്ളവും കുഞ്ഞുവേട്ടന്റെ ഒച്ചയും—നാട് ഇപ്പോഴും ജീവിക്കുന്നു.',
      englishLine:
        'Across the junction, Chandrettan pulls meter-chai in golden arcs while Kunjuettan waves you over with breaking news—and a suspicious parcel.',
      cameraPos: [14.5, 4.2, -0.5],
      cameraLookAt: [8.8, 1.5, -7.2],
    },
    {
      id: 'intro_3',
      title: 'A Closed Door Up The Wooden Stairs',
      speakerLabel: 'Vayanashala Reading Room',
      malayalamLine: 'പക്ഷേ മുകളിലെ പഴയ വായനശാലയുടെ വാതിൽ ഇന്നും പൂട്ടിക്കിടക്കുകയാണ്...',
      englishLine:
        'Yet on the north lane, the upper reading archive of Vayanashala remains padlocked since the monsoon of ’98. Some stories waited for you to come home.',
      cameraPos: [-11.0, 5.8, -22.5],
      cameraLookAt: [-14.5, 3.2, -33.5],
    },
  ],
};

export function buildChapterCinematic(chapter: StoryChapterNumber): CinematicSequence {
  const def = CHAPTER_MAP[chapter];
  const cameraMap: Readonly<Record<StoryChapterNumber, { pos: [number, number, number]; look: [number, number, number] }>> = {
    1: { pos: [0, 7, 18], look: [0, 1.5, 0] },
    2: { pos: [12.5, 3.6, -1.5], look: [9.0, 1.5, -7.0] },
    3: { pos: [-11.5, 4.8, -24.0], look: [-14.5, 2.2, -33.0] },
    4: { pos: [21.5, 6.2, -29.0], look: [18.0, 1.8, -39.5] },
    5: { pos: [8.0, 4.0, -3.5], look: [9.5, 1.6, -9.0] },
    6: { pos: [14.0, 5.6, -26.0], look: [18.0, 1.6, -39.5] },
  };
  const cam = cameraMap[chapter];
  return {
    id: `chapter_${chapter}_beat`,
    heading: def.title.toUpperCase(),
    chapterTag: def.malayalamTitle,
    slides: [
      {
        id: `ch_${chapter}_slide`,
        title: def.subtitle,
        malayalamLine: def.malayalamTitle,
        englishLine: def.objectiveSummary,
        speakerLabel: def.keyLocation,
        cameraPos: cam.pos,
        cameraLookAt: cam.look,
      },
    ],
  };
}

export function buildEndingCinematic(
  purpose: VayanashalaPurposeChoice,
  readiness: number,
  disputeMode: string | null,
): CinematicSequence {
  const endingTitles: Readonly<Record<VayanashalaPurposeChoice, { h: string; ml: string; body: string }>> = {
    heritage_library: {
      h: 'ENDING: THE VELLIMALA HERITAGE ARCHIVE',
      ml: 'പഴയ കത്തുകളും പുസ്തകങ്ങളും വീണ്ടും വെളിച്ചം കണ്ടു.',
      body:
        'Under warm brass Nilavilakku lamps, Saraswathi Teacher and Meera reopened Vayanashala’s upstairs shelves as a living Vellimala archive—preserving every letter, photo, and story for the next generation.',
    },
    youth_cultural_hub: {
      h: 'ENDING: KAVALA CULTURAL & CARROM CLUB',
      ml: 'വായനശാല ഇനി നാടിന്റെ ചിരിയും പാട്ടും നിറഞ്ഞ കേന്ദ്രം!',
      body:
        'Unniyettan dusted off the tournament carrom board while Appu and Roshith hung stage banners above the wooden steps. Vellimala’s youth finally had a vibrant heart of their own.',
    },
    quiet_archive: {
      h: 'ENDING: KEEPER OF QUIET MONSOONS',
      ml: 'മഴയും ചായയും മാറാത്ത ഓർമ്മകളുമായി വെള്ളിമല.',
      body:
        'Some memories shine brightest without loudspeaker speeches. Chandrettan and Unniyettan shared one quiet glass of black tea on the porch as rain drummed softly on the clay tiles.',
    },
  };
  const chosen = endingTitles[purpose];
  const festivalNote =
    readiness >= 75
      ? `Vellimala’s Utsava festival roared with ${readiness}% community spirit because you stood up for nearly everyone in town!`
      : `Vellimala celebrated Utsava together at ${readiness}% readiness, grateful you bridged the past and present.`;
  const reconciliationLine =
    disputeMode === 'mediate_peace'
      ? 'Because you reconciled Chandrettan and Unniyettan gently, neither friend had to swallow shame at the microphone.'
      : 'Because you shared the full 1998 truth openly, the whole village raised money to honor Chandrettan’s quiet kindness.';

  return {
    id: `ending_${purpose}`,
    heading: 'CHAPTER 6 FINALE · THE LAST LOCAL',
    chapterTag: 'അവസാന നാട്ടുകാരൻ — വെള്ളിമല',
    slides: [
      {
        id: 'end_1',
        title: chosen.h,
        malayalamLine: chosen.ml,
        englishLine: `${chosen.body} ${reconciliationLine}`,
        speakerLabel: 'Vayanashala Reading Room',
        cameraPos: [-10.0, 5.2, -23.0],
        cameraLookAt: [-14.5, 3.0, -34.0],
      },
      {
        id: 'end_2',
        title: 'Utsava Under Warm Floodlights',
        malayalamLine: 'ചായക്കടയിലെ ചൂടും വെള്ളിമലയുടെ സ്നേഹവും എന്നും കൂടെയുണ്ടാകും.',
        englishLine: `${festivalNote} Kunjuettan raises a steaming tumbler at Kavala: "Leave anytime you must, monu—this village always keeps one bench warm for The Last Local."`,
        speakerLabel: 'Kavala & Utsava Ground',
        cameraPos: [13.5, 6.0, -25.0],
        cameraLookAt: [18.0, 1.8, -39.5],
      },
    ],
  };
}
