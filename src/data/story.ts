import type {
  CinematicSequence,
  DisputeResolutionChoice,
  EarnedEndingId,
  NpcFriendshipTier,
  NpcRelationshipProfile,
  StoryChapterDef,
  StoryChapterNumber,
  StoryFlagId,
  StoryLoreId,
  StoryLoreItem,
  VayanashalaPurposeChoice,
  WitnessAccountId,
  WorldMemoryState,
} from '../types/game';

export const VELLIMALA_STORY_CHAPTERS: readonly StoryChapterDef[] = [
  {
    id: 1,
    title: 'Chapter 1 — Thirichuvaravu (The Return)',
    malayalamTitle: 'അദ്ധ്യായം 1 — തിരിച്ചുവരവ്',
    subtitle: 'Return to Vellimala, Chaya Kada help & the 1988 photograph',
    objectiveSummary:
      'Meet Kunjuettan & neighbours, help Chandran’s struggling Chaya Kada (deliver Menon House’s parcel / share tea), discover the 1988 Studio Photo along Kuttan Tharavadu lane, and speak with Kunjuettan.',
    keyLocation: "Chandran's Tea Shop, Tharavadu Lane & Menon House",
  },
  {
    id: 2,
    title: 'Chapter 2 — Naattile Varthakal (Village Gossip)',
    malayalamTitle: 'അദ്ധ്യായം 2 — നാട്ടിലെ വർത്തകൾ',
    subtitle: 'Bazaar rumours, an estranged childhood friend & tea-bench clues',
    objectiveSummary:
      'Face rising gossip about your return, talk to estranged friend Roshith on Parambu turf, investigate at Chandran’s Tea Bench [H], gather conflicting accounts, and bring the 1988 Studio Photo to Kunjuettan.',
    keyLocation: 'Chaya Kada Bench & Panchayat Football Ground',
  },
  {
    id: 3,
    title: 'Chapter 3 — Marannupoya Ormakal (Forgotten Memories)',
    malayalamTitle: 'അദ്ധ്യായം 3 — മറന്നുപോയ ഓർമ്മകൾ',
    subtitle: 'Abandoned reading room, conflicting memories & torn ledger pages',
    objectiveSummary:
      'Unlock and explore the upstairs Vayanashala Archive [E], inspect the razor-cut 1998 Register, recover letters/newspaper cuttings, reconnect with Roshith, record villager versions, and question Unniyettan.',
    keyLocation: 'Vayanashala Archive, Canal Crossing & Turf',
  },
  {
    id: 4,
    title: 'Chapter 4 — Oru Naadu, Oru Prashnam (A Village in Chaos)',
    malayalamTitle: 'അദ്ധ്യായം 4 — ഒരു നാട്, ഒരു പ്രശ്നം',
    subtitle: 'Monsoon deluge, power-cut crisis & Utsava rescue',
    objectiveSummary:
      'Heavy rain and a Kavala power cut threaten Utsava! Your past friendships & tea-shop help shape who steps up—reach 50%+ Festival Readiness via errands, Mic Check, Carrom, Football or Nilavilakku, then meet Appu.',
    keyLocation: 'Utsava Festival Ground, Football Turf & Town',
  },
  {
    id: 5,
    title: 'Chapter 5 — Sathyam (The Truth)',
    malayalamTitle: 'അദ്ധ്യായം 5 — സത്യം',
    subtitle: 'Confronting the secret-keepers & living with the fallout',
    objectiveSummary:
      'Confront Chandrettan & Kunjuettan at the Tea Shop over why Vayanashala really closed in ’98, and choose how to reveal the truth—knowing some friendships will heal while others turn complicated.',
    keyLocation: "Chandran's Tea Shop & Vayanashala",
  },
  {
    id: 6,
    title: 'Chapter 6 — Nammude Naadu (Our Village)',
    malayalamTitle: 'അദ്ധ്യായം 6 — നമ്മുടെ നാട്',
    subtitle: 'Utsava arrives & Vellimala remembers everything you chose',
    objectiveSummary:
      'Celebrate Utsava with neighbours who remember your choices, speak with Kunjuettan at Kavala, and decide Vayanashala’s rebirth (Archive, Youth Club, Quiet Sanctuary, or Village Chaya Co-op) to reach your ending.',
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
    chapterHint: 1,
    position: [-15.2, 0, 15.8],
    summary:
      'Faded studio portrait outside Vayanashala: your late father Madhavan standing proudly with young Kunjuettan, Chandrettan, and Unniyettan beneath a carved Onam arch.',
    fullText:
      'On the back in fountain pen (Appan’s handwriting): "Vellimala Yuva Vayanashala Committee, Onam 1988 — Madhavan, Kunjuettan, Chandran & Unni: Friends Before Everything."',
  },
  {
    id: 'lore_vayanashala_letter',
    title: 'Unsent 1998 Monsoon Letter',
    malayalamTitle: '1998 മഴക്കാലത്തെ അയക്കാത്ത കത്ത്',
    category: 'letter',
    chapterHint: 3,
    position: [-18.4, 0, -28.0],
    summary:
      'Folded inland letter tucked beside the Vayanashala porch post, signed "Your lifelong friend, Chandran" and addressed beside your father Madhavan’s initial.',
    fullText:
      '"Unniya, Madhavan promised before his illness that we would protect Saraswathi Teacher’s dignity. Let gossip blame my bookkeeping—I could never tell her we spent the library fund on her flooded roof & emergency clinic bills."',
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
      'Entry #47: "Paid ₹4,200 directly for Menon roof rafters & kerosene lamps — Co-signed secretly by Madhavan (Kuttan Tharavadu), Kunjuettan & Chandran. Receipt held back from Unni to protect his strict audit pride."',
  },
];

export interface WitnessAccountDef {
  readonly id: WitnessAccountId;
  readonly speakerName: string;
  readonly npcId: string;
  readonly headlineClaim: string;
  readonly malayalamQuote: string;
  readonly conflictingVersion: string;
  readonly biasReason: string;
}

/**
 * Rashomon-style conflicting accounts of the 1998 Monsoon Night & struggling bazaar:
 * "The village remembers everything. But nobody remembers the truth."
 */
export const VILLAGE_WITNESS_ACCOUNTS: readonly WitnessAccountDef[] = [
  {
    id: 'witness_unni',
    speakerName: 'Unniyettan',
    npcId: 'npc_unniyettan',
    headlineClaim: 'The Vanished ₹4,200 Audit Ledger',
    malayalamQuote:
      'ചന്ദ്രനും നിന്റെ അച്ഛൻ മാധവനും കൂടി ഒരു വാക്ക് പറയാതെ ആ കണക്ക് പുസ്തകം മാറ്റിവെച്ചു!',
    conflictingVersion:
      'Swears your late father Madhavan and Chandrettan bypassed the committee on a flooded Tuesday night and emptied the ₹4,200 Vayanashala tin without a single receipt.',
    biasReason: 'Guarded his strict club treasurer pride so closely he never asked why.',
  },
  {
    id: 'witness_chandran',
    speakerName: 'Chandrettan',
    npcId: 'npc_chandran',
    headlineClaim: 'Highway Rumors & Silent Pride',
    malayalamQuote:
      'മഴയിൽ തകർന്ന മേൽക്കൂര കമ്മിറ്റി കൂടാൻ കാത്തുനിൽക്കില്ല മോനേ... അന്നത്തെ വിളി ഇന്നും നാട് തിരിച്ചു പറഞ്ഞിട്ടില്ല.',
    conflictingVersion:
      'Refuses to defend himself publicly while losing regulars to the new bypass bakery, saying only that "a falling roof cannot wait for committee tea," and hoping you revive Chaya Kada’s warmth.',
    biasReason: 'Too proud to expose Saraswathi Teacher’s private crisis—even as his shop struggles.',
  },
  {
    id: 'witness_babu',
    speakerName: 'Babu Chettan',
    npcId: 'npc_babu',
    headlineClaim: 'Midnight Jackfruit-Timber Tale',
    malayalamQuote:
      'അന്ന് അർദ്ധരാത്രി നനഞ്ഞ നോട്ടുകളുമായി ആരോ മില്ലിൽ നിന്ന് തടി വാങ്ങിയെന്ന് ചന്തയിൽ പാട്ടായിരുന്നു!',
    conflictingVersion:
      'Claims someone bought emergency jackfruit rafters at midnight in ’98 using soaked committee cash, leading Chanthapadi traders to whisper Chandran built a secret shop shed.',
    biasReason: 'Market gossip turned timber delivery into a spice-trade exaggeration.',
  },
  {
    id: 'witness_saji',
    speakerName: 'Turbo Saji',
    npcId: 'npc_saji',
    headlineClaim: 'A Rainstorm Brown Envelope',
    malayalamQuote:
      'മിന്നൽ വെളിച്ചത്തിൽ രണ്ട് പേർ മണ്ണെണ്ണ വിളക്കുമായി തവിട്ടു കവറുമായി ഓടുന്നത് ഞാൻ കണ്ടു!',
    conflictingVersion:
      'Insists he spotted two drenched silhouettes dashing down Menon Lane with a brown envelope and hurricane lamp during the ’98 blackout—swearing it looked like election-night cash.',
    biasReason: 'Mistook Kunjuettan & Madhavan rushing carpenter wages in the dark.',
  },
  {
    id: 'witness_kuttappan',
    speakerName: 'Kuttappan',
    npcId: 'npc_kuttappan',
    headlineClaim: 'The Missing Panchayat Culvert Slip',
    malayalamQuote:
      'എന്റെ ക്ലിപ്പ്ബോർഡിൽ കവല റോഡിന് കേടില്ലെന്ന് എഴുതിയിട്ടുണ്ടായിരുന്നു—പിന്നെ ആ പണം എവിടെ പോയി?',
    conflictingVersion:
      'Produces his faded ’98 clipboard proving zero Panchayat road repairs were billed that week, concluding the missing ₹4,200 must have vanished inside Vayanashala’s leaking ceiling.',
    biasReason: 'Assumed every repair in Vellimala had to pass through his official clipboard.',
  },
  {
    id: 'witness_saraswathi',
    speakerName: 'Saraswathi Teacher',
    npcId: 'npc_saraswathi',
    headlineClaim: 'The Anonymous Carpenter Blessing',
    malayalamQuote:
      'പ്രളയരാത്രിയിൽ തകർന്ന മേൽക്കൂര നേരം വെളുത്തപ്പോൾ ആരോ ശരിയാക്കി തന്നിരുന്നു... ആരാണെന്ന് ഇന്നും അറിയില്ല.',
    conflictingVersion:
      'Remembers only waking up after the ’98 storm to find carpenters quietly mending Menon House roof, believing a distant school benefactor paid—completely unaware of the Vayanashala sacrifice.',
    biasReason: 'Protected by Madhavan & Chandran’s silent pact for twenty-eight years.',
  },
];

export const WITNESS_ACCOUNT_MAP: Readonly<Record<WitnessAccountId, WitnessAccountDef>> =
  Object.fromEntries(VILLAGE_WITNESS_ACCOUNTS.map((w) => [w.id, w])) as Readonly<
    Record<WitnessAccountId, WitnessAccountDef>
  >;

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
    storyRole: 'Funny, observant mentor & Chaya Kada co-owner keeping Vellimala together.',
    favoriteTopic: '1988 festival trophies, tea-shop politics, and your years away in the city.',
    memoryNote: 'Taught you how to balance a parcel on an Atlas cycle before you left Vellimala.',
    dailyRoutineSummary: 'Tea Shop morning bench -> Kavala Bus Stand afternoon -> Residential lane at night.',
    personalHistory: 'Co-founded the 1988 Vayanashala Committee with your late father Madhavan, Chandran & Unni.',
    hiddenSecret: 'Held onto Appan’s small emergency tin savings (₹75) waiting until you proved Vellimala still mattered to you.',
    secretRequiresTrust: 55,
    watchedFlags: [
      { flag: 'helped_kunjuettan_parcel', reactionNote: 'Proudly shares his vintage Atlas cycle & trusts you with town errands.' },
      { flag: 'kunjuettan_special_trust', reactionNote: 'Entrusted Appan’s hidden Vayanashala blessing fund to you.' },
    ],
    sideQuestId: 'tea_shop_parcel',
    initialTrust: 45,
  },
  {
    npcId: 'npc_chandran',
    storyRole: "Selfless chaya-master of Vellimala who kept a 28-year secret out of pride.",
    favoriteTopic: 'Cardamom kattan ratios, honest Kadam slates, and old monsoon floods.',
    memoryNote: 'Used to pour half-glasses on credit whenever students waited for exam results.',
    dailyRoutineSummary: 'Stationed at Chandran’s Chaya Kada counter from dawn till late night.',
    personalHistory: 'Was Madhavan’s closest confidant in ’98 when they rescued Saraswathi Teacher’s flooded home.',
    hiddenSecret: 'Still keeps the torn edge of ledger page #47 folded inside his tea-powder brass tin.',
    secretRequiresTrust: 45,
    watchedFlags: [
      { flag: 'tea_shop_revived', reactionNote: 'Warms up deeply because your tea orders brought regulars back against the bypass!' },
      { flag: 'secret_promise_kept', reactionNote: 'Grateful you kept his secret from Unniyettan.' },
      { flag: 'secret_truth_told', reactionNote: 'Deeply conflicted that you told Unniyettan early without warning him.' },
    ],
    sideQuestId: 'tea_shop_kadam_crisis',
    initialTrust: 35,
  },
  {
    npcId: 'npc_unniyettan',
    storyRole: 'Vayanashala Carrom champion and keeper of the locked upper reading archive.',
    favoriteTopic: 'Boric-powder striker spin and defending his strict library register.',
    memoryNote: 'Locked the upper archive in 1998 believing someone betrayed the club ledger.',
    dailyRoutineSummary: 'Vayanashala porch & carrom table by day -> Chandran’s bench debate at night.',
    personalHistory: 'Felt abandoned when Madhavan and Chandran bypassed his audit book during the ’98 floods.',
    hiddenSecret: 'Still sweeps the downstairs porch every morning hoping someone will prove his old friends weren’t thieves.',
    secretRequiresTrust: 45,
    watchedFlags: [
      { flag: 'secret_promise_kept', reactionNote: 'Suspects you’re hiding Chandran’s secret at the tea shop!' },
      { flag: 'secret_truth_told', reactionNote: 'Relieved you were straight with him, though his feud sharpens briefly.' },
      { flag: 'deduced_evidence_comparison', reactionNote: 'Respects how you pieced conflicting clippings & ledger notes together.' },
    ],
    sideQuestId: 'missing_carrom_striker',
    initialTrust: 20,
  },
  {
    npcId: 'npc_saraswathi',
    storyRole: 'Beloved retired schoolteacher at Menon House & pillar of Vellimala literacy.',
    favoriteTopic: 'Students’ handwritten letters and preserving Vayanashala books.',
    memoryNote: 'Never knew Chandran and Kunjuettan paid for her flooded roof rafters in 1998.',
    dailyRoutineSummary: 'Tends Menon House veranda garden -> strolls past Chanthapadi stalls -> evening lamps.',
    personalHistory: 'Taught you, Roshith, Meera & Appu primary Malayalam inside Vayanashala before it closed.',
    hiddenSecret: 'Kept a faded list of every student’s childhood essays inside her cedar cupboard.',
    secretRequiresTrust: 50,
    watchedFlags: [
      { flag: 'helped_kunjuettan_parcel', reactionNote: 'Praises your reliability across Residential Streets.' },
    ],
    sideQuestId: 'tea_shop_parcel',
    initialTrust: 40,
  },
  {
    npcId: 'npc_kuttappan',
    storyRole: 'Philosophical Panchayat inspector who notices every broken wire and stone.',
    favoriteTopic: 'Moss prevention, bridge masonry, and clearing innocent locals of gossip.',
    memoryNote: 'Kept the flood-year bridge repair sketch folded in his Panchayat clipboard.',
    dailyRoutineSummary: 'Patrols Canal Bridge & Kavala drains -> walks toward Lakshmi Nivas at night.',
    personalHistory: 'Watched the ’98 floodwater rise to the canal parapet while logging road notes by lantern.',
    hiddenSecret: 'Quietly fixed a fallen electric wire during ’98 without filing paperwork so Appu’s father avoided a fine.',
    secretRequiresTrust: 45,
    watchedFlags: [],
    sideQuestId: 'panchayat_loudspeaker_mystery',
    initialTrust: 25,
  },
  {
    npcId: 'npc_meera',
    storyRole: 'Literature undergraduate cataloging ruined reading-room poetry between buses.',
    favoriteTopic: 'Malayalam short stories, KSRTC delays, and reopening the library.',
    memoryNote: 'Dreamt of turning Vayanashala into an evening student study room.',
    dailyRoutineSummary: 'KSRTC Bus Stop shelter -> Vayanashala steps -> Residential lane at night.',
    personalHistory: 'Reads poetry drafts to drown out noisy Kavala rumours while waiting for late buses.',
    hiddenSecret: 'Cataloged half the wet Vayanashala book spines from ’98 when she was twelve.',
    secretRequiresTrust: 45,
    watchedFlags: [
      { flag: 'spread_gossip_about_player', reactionNote: 'Mentions the hilarious bazaar rumours circulating about you!' },
    ],
    sideQuestId: 'last_bus_home',
    initialTrust: 30,
  },
  {
    npcId: 'npc_appu',
    storyRole: 'Energetic Navodaya Club festival organizer racing against monsoon clouds.',
    favoriteTopic: 'Chenda acoustics, stage lights, and turning Kavala into a cultural beacon.',
    memoryNote: 'Borrowed an old brass club crest as a kid to win local support for Utsava.',
    dailyRoutineSummary: 'Utsava Festival Ground -> Kavala Junction -> back under stage lights at night.',
    personalHistory: 'Took over Navodaya Club after older youth left Vellimala for city jobs.',
    hiddenSecret: 'Carries unpaid microphone rental IOUs in his pocket so villagers don’t cancel Utsava.',
    secretRequiresTrust: 45,
    watchedFlags: [
      { flag: 'abandoned_an_errand', reactionNote: 'Remembers you walked away from a village task earlier—watches reliability closely.' },
    ],
    sideQuestId: 'festival_mic_disaster',
    initialTrust: 28,
  },
  {
    npcId: 'npc_roshith',
    storyRole: 'Panchayat Sevens striker determined to keep young players off their phones.',
    favoriteTopic: 'Banana-curve free kicks and floodlit mud-pitch glory.',
    memoryNote: 'Still keeps the torn poster from the last full Vellimala Sevens cup.',
    dailyRoutineSummary: 'Drills on Parambu Football Ground all day -> night snacks at Chaya Kada.',
    personalHistory: 'Your closest childhood teammate until you left Vellimala without saying goodbye four years ago.',
    hiddenSecret: 'Kept an unsigned jersey #7 with your initials folded inside his kit bag.',
    secretRequiresTrust: 40,
    watchedFlags: [
      { flag: 'flashback_football_complete', reactionNote: 'Remembers that rainy corner kick you both pulled off as kids!' },
    ],
    sideQuestId: 'parambu_messi_final',
    initialTrust: 22,
  },
  {
    npcId: 'npc_babu',
    storyRole: 'Chanthapadi provisions merchant juggling wedding orders and local jokes.',
    favoriteTopic: 'Nendran plantain grades, heirloom spices, and festival feast budgets.',
    memoryNote: 'Supplied free jaggery for Chandran’s late-night festival tea every year.',
    dailyRoutineSummary: 'Chanthapadi Market stalls morning-evening -> Varghese Villa lane at night.',
    personalHistory: 'Overheard spice-mill exaggerations in ’98 and turned them into half-believed market lore.',
    hiddenSecret: 'Still slips extra tea biscuits to schoolkids whose parents run late tabs.',
    secretRequiresTrust: 45,
    watchedFlags: [
      { flag: 'abandoned_an_errand', reactionNote: 'Teases you about ditching an errand mid-way unless you win trust back.' },
    ],
    sideQuestId: 'wrong_wedding_parcel',
    initialTrust: 22,
  },
  {
    npcId: 'npc_saji',
    storyRole: 'Turbo auto pilot who knows every pothole, rumor, and shortcut in Vellimala.',
    favoriteTopic: 'Auto rallies, mistaken football celebrities, and snack-diving crows.',
    memoryNote: 'Drove you to the railway station the rainy morning you left town years ago.',
    dailyRoutineSummary: 'Kavala Auto Stand <-> Chanthapadi Market -> east lane park at night.',
    personalHistory: 'Never forgets anyone’s silhouette in headlights—even when he misreads what they’re carrying.',
    hiddenSecret: 'Never charged your father Madhavan a single rupee for midnight clinic rides.',
    secretRequiresTrust: 45,
    watchedFlags: [
      { flag: 'spread_gossip_about_player', reactionNote: 'Swears his auto passengers can’t stop gossiping about you!' },
    ],
    sideQuestId: 'crow_ate_my_parcel',
    initialTrust: 26,
  },
  {
    npcId: 'npc_shibu',
    storyRole: 'Stubborn childhood friend carrying unspoken anger & a broken promise fear.',
    favoriteTopic: 'Old canal shortcuts, lost chances, and whether friends keep their word.',
    memoryNote: 'Carved both your initials on the canal bridge handrail before you left for the city.',
    dailyRoutineSummary: 'Chaya Kada corner -> Canal Bridge railing -> Residential lane at night.',
    personalHistory: 'Worked odd contractor shifts while holding resentment that you vanished from Vellimala.',
    hiddenSecret: 'Threw away his Panchayat clerk application rather than owe a favour to Raghavan.',
    secretRequiresTrust: 40,
    watchedFlags: [
      { flag: 'shibu_promise_kept', reactionNote: 'Deeply moved that you protected his pride from Raghavan.' },
      { flag: 'shibu_promise_broken', reactionNote: 'Hurt that you revealed his private contractor refusal to Raghavan.' },
    ],
    sideQuestId: 'shibu_bridge_promise',
    initialTrust: 22,
  },
  {
    npcId: 'npc_rasiya',
    storyRole: 'Curious student investigator piecing together Vellimala’s contradictory memories.',
    favoriteTopic: 'Archival clippings, timelines, and bazaar rumours that hide real clues.',
    memoryNote: 'Wrote shorthand notes every time elders whispered about the ’98 monsoon.',
    dailyRoutineSummary: 'Vayanashala veranda -> KSRTC Bus Stop -> Kavala Junction -> NE lane at night.',
    personalHistory: 'Returned home between university exams determined to prove Vayanashala’s closure wasn’t theft.',
    hiddenSecret: 'Tracked duplicate library receipt dates in a blue notebook long before you returned.',
    secretRequiresTrust: 40,
    watchedFlags: [
      { flag: 'rasiya_clue_verified', reactionNote: 'Celebrates cross-checking your 1998 archive clues into hard proof!' },
      { flag: 'velayudhan_rumor_relayed', reactionNote: 'Caught the bazaar rumour Velayudhan relayed and matched it to ’98.' },
    ],
    sideQuestId: 'rasiya_archive_audit',
    initialTrust: 32,
  },
  {
    npcId: 'npc_velayudhan',
    storyRole: 'Unrivaled Kavala gossip broker whose whispers travel from tea bench to market.',
    favoriteTopic: 'Who paid cash, who borrowed Kadam, and overnight Panchayat whispers.',
    memoryNote: 'Knows every voice at Chandran’s Chaya Kada before the kettle whistles.',
    dailyRoutineSummary: 'Chaya Kada Bench -> Kavala Auto Stand -> Chanthapadi Market -> Tea Shop night.',
    personalHistory: 'Turned mild village chatter into an informal early-warning bell for half of Kavala.',
    hiddenSecret: 'Erases unfair gossip about struggling locals off the blackboard when nobody looks.',
    secretRequiresTrust: 45,
    watchedFlags: [
      { flag: 'velayudhan_rumor_relayed', reactionNote: 'Already spread your verified tip from Chanthapadi to Vayanashala!' },
    ],
    sideQuestId: 'velayudhan_rumor_trail',
    initialTrust: 28,
  },
  {
    npcId: 'npc_librarian',
    storyRole: 'Quiet, mysterious Old Librarian guarding twenty-eight years of Vayanashala memory.',
    favoriteTopic: 'Water-stained ledgers, rain-damaged poetry spines, and quiet integrity.',
    memoryNote: 'Personally handed Madhavan a spare archive key on the stormy night of July ’98.',
    dailyRoutineSummary: 'Patrols Vayanashala Reading Room porch slowly day, evening, and dusk.',
    personalHistory: 'Stayed silent for decades because Raghavan warned an audit scandal would bulldoze the library.',
    hiddenSecret: 'Hid Madhavan’s brass bookmark and the second key beside the timber veranda steps.',
    secretRequiresTrust: 45,
    watchedFlags: [
      { flag: 'librarian_memory_unlocked', reactionNote: 'Shared the guarded 1998 night key truth with you at Vayanashala.' },
    ],
    sideQuestId: 'librarian_silent_archive',
    initialTrust: 24,
  },
  {
    npcId: 'npc_panchayat_member',
    storyRole: 'Complicated, influential Panchayat leader at the center of Vellimala’s bypass feud.',
    favoriteTopic: 'Committee tenders, highway bypass revenue, and preserving local order.',
    memoryNote: 'Pressed the ’98 committee to padlock Vayanashala rather than risk an election audit.',
    dailyRoutineSummary: 'Kavala Loudspeaker Pole -> Chanthapadi Market -> Vayanashala Lane -> East Quarter.',
    personalHistory: 'Backed the bypass stall expansion partly out of fear that old Kavala debts would surface.',
    hiddenSecret: 'Quietly donated extra timber through Babu in ’99 to settle his conscience.',
    secretRequiresTrust: 45,
    watchedFlags: [
      { flag: 'panchayat_conflict_resolved', reactionNote: 'Agreed to drop highway-stall politics after hearing the village truth.' },
      { flag: 'shibu_promise_broken', reactionNote: 'Knows you spilled Shibu’s private contractor struggle.' },
    ],
    sideQuestId: 'panchayat_bypass_hearing',
    initialTrust: 20,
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
    witnessIdsRecorded: [],
    storyFlags: [],
    memoriesRecorded: ['Returned home to Vellimala after years away in the city.'],
    disputeResolution: null,
    vayanashalaPurpose: null,
    endingUnlocked: null,
    earnedEnding: null,
    readingRoomUnlocked: false,
    hasBicycle: false,
  };
}

export const EARNED_ENDINGS_META: Readonly<
  Record<
    EarnedEndingId,
    {
      readonly title: string;
      readonly malayalamTitle: string;
      readonly tagline: string;
      readonly narrativeSummary: string;
    }
  >
> = {
  village_legend: {
    title: 'The Village Legend Ending',
    malayalamTitle: 'നാടിന്റെ ഐക്യനായകൻ — വില്ലേജ് ലെജൻഡ്',
    tagline: 'Earned total community trust and united every faction of Vellimala.',
    narrativeSummary:
      'You revived Chaya Kada, rallied volunteers for Vayanashala, settled Panchayat tensions, and achieved soaring town respect—leaving Vellimala stronger and more united than it was in 1988.',
  },
  truth: {
    title: 'The Truth Ending',
    malayalamTitle: 'സത്യത്തിന്റെ പാത — ദ ട്രൂത്ത് എൻഡിംഗ്',
    tagline: 'Uncovered every hidden file and revealed the 1998 truth unconditionally.',
    narrativeSummary:
      'You refused half-measures—cross-checking newspapers, archives, and hidden keys to place the unvarnished 1998 truth in daylight, even where blunt honesty complicated delicate feelings.',
  },
  homecoming: {
    title: 'The Homecoming Ending',
    malayalamTitle: 'തിരിച്ചുവരവിന്റെ സ്നേഹം — ഹോംകമിംഗ്',
    tagline: 'Mended broken childhood friendships and became part of village life again.',
    narrativeSummary:
      'Through kept promises, quiet reconciliations with Shibu & Roshith, and faithful everyday kindness at Chaya Kada, you turned a short hometown visit into a lasting belonging.',
  },
  forgotten: {
    title: 'The Forgotten Ending',
    malayalamTitle: 'മറവിയിലെ നിഴലുകൾ — ഫോർഗോട്ടൻ',
    tagline: 'Finished main duties while leaving deeper bonds and secrets unresolved.',
    narrativeSummary:
      'You reached Utsava night and closed the main chapter quickly—yet fractured promises, unvisited friends, and unopened archives left bittersweet silence lingering beneath the festival bulbs.',
  },
};

/**
 * Evaluates which narrative ending the player genuinely earned from their actions,
 * completed missions, relationships, and choices—never from the last dialogue prompt alone.
 */
export function evaluateEarnedEnding(input: {
  readonly reputation: number;
  readonly readiness: number;
  readonly discoveredLoreCount: number;
  readonly storyFlags: readonly StoryFlagId[];
  readonly disputeResolution: DisputeResolutionChoice | null;
  readonly npcTrust: Readonly<Record<string, number>>;
  readonly completedQuestsCount: number;
}): EarnedEndingId {
  const flags = input.storyFlags;
  const trustValues = Object.values(input.npcTrust);
  const avgTrust =
    trustValues.length > 0 ? trustValues.reduce((a, b) => a + b, 0) / trustValues.length : 25;

  const legendPillars = [
    flags.includes('vaayanashala_reborn_community'),
    flags.includes('tea_shop_revived'),
    flags.includes('panchayat_conflict_resolved'),
    (input.npcTrust.npc_roshith ?? 20) >= 35 || (input.npcTrust.npc_shibu ?? 20) >= 38,
    flags.includes('helped_kunjuettan_parcel'),
  ].filter(Boolean).length;

  if (
    input.reputation >= 50 &&
    input.readiness >= 70 &&
    avgTrust >= 32 &&
    legendPillars >= 3 &&
    !flags.includes('shibu_promise_broken')
  ) {
    return 'village_legend';
  }

  const truthPillars = [
    input.disputeResolution === 'expose_publicly',
    flags.includes('newspaper_1998_veto_found'),
    flags.includes('deduced_evidence_comparison'),
    flags.includes('librarian_memory_unlocked'),
    input.discoveredLoreCount >= 3,
  ].filter(Boolean).length;

  const strainedRelationship =
    input.disputeResolution === 'expose_publicly' ||
    flags.includes('secret_truth_told') ||
    flags.includes('shibu_promise_broken') ||
    flags.includes('biriyani_exposed_publicly') ||
    (input.npcTrust.npc_saraswathi ?? 40) < 36 ||
    (input.npcTrust.npc_panchayat_member ?? 20) < 18;

  if (truthPillars >= 2 && strainedRelationship) {
    return 'truth';
  }

  const friendshipRestored =
    flags.includes('koottukaran_confess_fear') ||
    flags.includes('koottukaran_defend_dream') ||
    flags.includes('shibu_promise_kept') ||
    (input.npcTrust.npc_roshith ?? 22) >= 35 ||
    flags.includes('tea_shop_revived') ||
    input.disputeResolution === 'mediate_peace';

  if (
    input.reputation >= 22 &&
    friendshipRestored &&
    input.completedQuestsCount >= 2 &&
    !flags.includes('abandoned_an_errand')
  ) {
    return 'homecoming';
  }

  if (
    input.reputation < 22 ||
    avgTrust < 29 ||
    (!friendshipRestored && truthPillars < 2) ||
    flags.includes('abandoned_an_errand')
  ) {
    return 'forgotten';
  }

  return truthPillars >= 3 ? 'truth' : 'homecoming';
}

export const FLASHBACK_SEQUENCES: Readonly<{
  readonly flashback_appan_photo: CinematicSequence;
  readonly flashback_football_turf: CinematicSequence;
  readonly flashback_chaya_rain: CinematicSequence;
  readonly flashback_festival_lights: CinematicSequence;
  readonly flashback_rainy_canal: CinematicSequence;
}> = {
  flashback_appan_photo: {
    id: 'flashback_appan_photo',
    heading: 'CHILDHOOD FLASHBACK · FRIENDSHIP & APPAN',
    chapterTag: 'പഴയ ഓർമ്മ — അച്ഛനും കൂട്ടുകാരും (1998)',
    isFlashback: true,
    memoryYear: 'MEMORY REEL 1 · FRIENDSHIP & APPAN (1998)',
    slides: [
      {
        id: 'fb_appan_0',
        title: 'Carved Initials Before the Storm',
        speakerLabel: 'Memory: Young Shibu, Roshith & You',
        malayalamLine:
          '"എടാ നമ്മൾ മൂവരും എന്നും ഈ കവലയിൽ തന്നെ കാണണം കേട്ടോ!"',
        englishLine:
          'Dreamy amber dust swirls over Vayanashala steps. You remember young Roshith holding a football and Shibu carving your three initials into the rail—while your father Madhavan dried his pen nearby.',
        cameraPos: [-11.8, 3.6, -21.0],
        cameraLookAt: [-14.5, 1.5, -28.5],
      },
      {
        id: 'fb_appan_1',
        title: 'Holding the Faded Photograph Brings Back Lamp Oil',
        speakerLabel: 'Memory: Late Madhavan (Appan)',
        malayalamLine:
          '"മോനേ, നമ്മൾ കൊടുക്കുന്ന സഹായം കൈകൊണ്ട് അറിയരുത്—അതാണ് ഈ നാടിന്റെ അന്തസ്സ്."',
        englishLine:
          'Madhavan turns to you beside young Kunjuettan and Chandran: "Goodness should never embarrass the person receiving it, monu. Promise me you’ll remember what binds Vellimala together."',
        cameraPos: [-11.5, 4.4, -22.5],
        cameraLookAt: [-14.5, 2.2, -33.0],
        choices: [
          {
            label: '"Appan, won’t people misunderstand if we stay silent?"',
            action: 'flashback_appan_ask_why',
          },
          {
            label: '"I promise I’ll protect Vellimala’s Reading Room someday, Appan."',
            action: 'flashback_appan_vow_guard',
          },
        ],
      },
    ],
  },
  flashback_football_turf: {
    id: 'flashback_football_turf',
    heading: 'CHILDHOOD FLASHBACK · PARAMBU FOOTBALL',
    chapterTag: 'പഴയ ഓർമ്മ — പറമ്പിലെ മഴക്കളി (2016)',
    isFlashback: true,
    memoryYear: 'MEMORY REEL 2 · MONSOON SEVENS (2016)',
    slides: [
      {
        id: 'fb_foot_0',
        title: 'Final Minute Against Market Club',
        speakerLabel: 'Memory: Muddy Parambu Turf',
        malayalamLine:
          '"ചെളിയിലായാലും സാരമില്ല, ഇന്നത്തെ കപ്പ് വെള്ളിമലയ്ക്ക് തന്നെ!"',
        englishLine:
          'The old matchday card blurs into thunderous cheers and mud splashes! Keeper slips near the bamboo goalpost with 10 seconds left on Kunjuettan’s stopwatch.',
        cameraPos: [38.0, 4.6, 20.5],
        cameraLookAt: [36.5, 1.0, 14.5],
      },
      {
        id: 'fb_foot_1',
        title: 'Barefoot Through Puddles With Young Roshith',
        speakerLabel: 'Memory: Roshith on Parambu Turf',
        malayalamLine:
          '"എടാ പാസ് താടാ! നമ്മൾ രണ്ടുപേരും കൂടി വെള്ളിമല കപ്പ് എടുക്കും!"',
        englishLine:
          'Young Roshith sprints unmarked down the right wing, begging for the through-ball while your left boot lines up a clean shot!',
        cameraPos: [31.5, 4.0, 22.0],
        cameraLookAt: [36.5, 1.2, 14.5],
        choices: [
          {
            label: 'Square the pass cleanly to young Roshith!',
            action: 'flashback_football_pass',
          },
          {
            label: 'Curve a cheeky left-footed shot into the top corner!',
            action: 'flashback_football_shoot',
          },
        ],
      },
    ],
  },
  flashback_chaya_rain: {
    id: 'flashback_chaya_rain',
    heading: 'CHILDHOOD FLASHBACK · OLD TEA-SHOP MEMORIES',
    chapterTag: 'പഴയ ഓർമ്മ — ചായക്കടയും മഴയും (1998)',
    isFlashback: true,
    memoryYear: 'MEMORY REEL 3 · OLD CHAYA KADA (1998)',
    slides: [
      {
        id: 'fb_chaya_0',
        title: 'Steel Samovar & Brass Bell',
        speakerLabel: 'Memory: Chandran’s Busy Bench',
        malayalamLine:
          '"പത്ത് പൈസ കുറവുണ്ടെങ്കിലും പഴംപൊരി തിന്നിട്ട് പൊക്കോടാ മോനേ!"',
        englishLine:
          'Golden sepia steam rises around Chaya Kada’s packed veranda! Years before the highway bypass, half the town squeezed onto two wooden benches arguing cricket and poems.',
        cameraPos: [12.5, 3.2, -1.8],
        cameraLookAt: [9.0, 1.4, -7.0],
      },
      {
        id: 'fb_chaya_1',
        title: 'Two-Rupee Pazhampori & Rain on Tin Roofs',
        speakerLabel: 'Memory: Young Chandrettan & Unniyettan',
        malayalamLine:
          '"ചന്ദ്രാ, ഈ മഴ തോരാൻ പോകുന്നില്ല—കുട്ടികൾക്ക് ചൂട് കട്ടൻ കൊടുക്ക്!"',
        englishLine:
          'Soaked to your collar under Chandran’s thatched eaves, you watch Appan and Chandran whisper over a folded envelope while Unniyettan chalks carrom rules nearby.',
        cameraPos: [14.0, 3.5, -1.0],
        cameraLookAt: [8.8, 1.5, -7.2],
        choices: [
          {
            label: 'Break your hot pazhampori in half and share it with Unniyettan.',
            action: 'flashback_chaya_share',
          },
          {
            label: 'Dash out beside Appan with an umbrella toward Menon Lane.',
            action: 'flashback_chaya_run',
          },
        ],
      },
    ],
  },
  flashback_festival_lights: {
    id: 'flashback_festival_lights',
    heading: 'CHILDHOOD FLASHBACK · VILLAGE FESTIVAL',
    chapterTag: 'പഴയ ഓർമ്മ — ഉത്സവ പറമ്പിലെ രാത്രി (1994)',
    isFlashback: true,
    memoryYear: 'MEMORY REEL 4 · UTSAVA NIGHT (1994)',
    slides: [
      {
        id: 'fb_fest_0',
        title: 'Chenda Drums Under Oil-Torch Glow',
        speakerLabel: 'Memory: Utsava Festival Ground',
        malayalamLine:
          '"വിളക്ക് കെടാതെ നോക്കണേ കുട്ടികളേ—ഉത്സവ മേളം തുടങ്ങാറായി!"',
        englishLine:
          'Touching the Navodaya Brass Badge carries you back to 1994 Utsava! Warm oil lamps sway above coconut fronds while young Appu struggles to hoist the club banner beside Kunjuettan.',
        cameraPos: [13.0, 4.8, -31.5],
        cameraLookAt: [18.0, 1.6, -40.0],
      },
      {
        id: 'fb_fest_1',
        title: 'A Stage Moment You Never Forgot',
        speakerLabel: 'Memory: Young Appu & Festival Crowd',
        malayalamLine:
          '"ചേട്ടാ, സ്റ്റേജിലെ മൈക്ക് ശരിയാക്കാൻ ഒരു കൈ സഹായിക്കാമോ?"',
        englishLine:
          'Just before the opening prayer, young Appu drops a spare drumstick beside a trembling school choir kid—looking straight at you for help.',
        cameraPos: [22.0, 3.8, -34.0],
        cameraLookAt: [18.0, 1.5, -40.5],
        choices: [
          {
            label: 'Tighten the stage drum & steady Appu’s festival banner!',
            action: 'flashback_festival_drum',
          },
          {
            label: 'Lend your lucky festival badge to calm the nervous choir singer.',
            action: 'flashback_festival_singer',
          },
        ],
      },
    ],
  },
  flashback_rainy_canal: {
    id: 'flashback_rainy_canal',
    heading: 'CHILDHOOD FLASHBACK · RAINY-DAY MEMORIES',
    chapterTag: 'പഴയ ഓർമ്മ — തോടും കടലാസ് തോണികളും (2008)',
    isFlashback: true,
    memoryYear: 'MEMORY REEL 5 · MONSOON CANAL (2008)',
    slides: [
      {
        id: 'fb_rain_0',
        title: 'Silver Rain Over the Laterite Canal Steps',
        speakerLabel: 'Memory: South Canal Crossing',
        malayalamLine:
          '"മഴ തോരുന്നതിന് മുന്നേ കടലാസ് തോണി ഒഴുക്കാം!"',
        englishLine:
          'The 1968 square brass coin glints in sepia rain! You stand ankle-deep beside young Shibu and Rasiya as monsoon streams rush under the wooden footbridge.',
        cameraPos: [-23.0, 3.6, 18.0],
        cameraLookAt: [-28.8, 0.8, 21.8],
      },
      {
        id: 'fb_rain_1',
        title: 'A Soaked Notebook & Paper Boats',
        speakerLabel: 'Memory: Young Shibu & Rasiya',
        malayalamLine:
          '"അയ്യോ! എന്റെ പുസ്തകം നനയുന്നു—ആരെങ്കിലും കുട പിടിക്കൂ!"',
        englishLine:
          'A sudden gust knocks Rasiya’s handwritten library-timeline notebook toward the canal puddle just as Shibu launches your rival paper boat!',
        cameraPos: [-25.0, 3.2, 23.0],
        cameraLookAt: [-28.8, 1.0, 21.8],
        choices: [
          {
            label: 'Dive to shelter Rasiya’s soaked archival notebook first!',
            action: 'flashback_rainy_notebook',
          },
          {
            label: 'Cheer beside Shibu as both paper boats race under the bridge!',
            action: 'flashback_rainy_boats',
          },
        ],
      },
    ],
  },
};

export interface FlashbackCatalogEntry {
  readonly id: keyof typeof FLASHBACK_SEQUENCES;
  readonly flag: StoryFlagId;
  readonly label: string;
}

export const FLASHBACK_CATALOG: readonly FlashbackCatalogEntry[] = [
  {
    id: 'flashback_appan_photo',
    flag: 'flashback_appan_complete',
    label: '1998 Appan at Vayanashala (Childhood Friendship)',
  },
  {
    id: 'flashback_football_turf',
    flag: 'flashback_football_complete',
    label: '2016 Parambu Turf With Roshith (Football Match)',
  },
  {
    id: 'flashback_chaya_rain',
    flag: 'flashback_chaya_rain_complete',
    label: '1998 Monsoon Tea Shop Eaves (Old Tea-Shop Memory)',
  },
  {
    id: 'flashback_festival_lights',
    flag: 'flashback_festival_complete',
    label: '1994 Utsava Festival Night (Village Festival)',
  },
  {
    id: 'flashback_rainy_canal',
    flag: 'flashback_rainy_complete',
    label: '2008 Monsoon Canal & Boats (Rainy-Day Memory)',
  },
];

export const EVIDENCE_CROSS_CHECK_OPTIONS: readonly {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
}[] = [
  { id: 'wrong1', label: 'Spent on election posters', isCorrect: false },
  { id: 'roof', label: 'Fixed Menon House’s flooded roof', isCorrect: true },
  { id: 'wrong2', label: 'Pocketed at Chanthapadi mill', isCorrect: false },
];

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
    'festival_mic_disaster',
    'great_pazhampori_delivery',
    'last_bus_home',
    'tea_shop_kadam_crisis',
    'crow_ate_my_parcel',
    'velayudhan_rumor_trail',
    'librarian_silent_archive',
    'panchayat_bypass_hearing',
    'missing_biriyani_case',
    'biriyani_feast_followup',
    'newspaper_1998_mystery',
    'oru_pazhaya_koottukaran',
    'night_of_power_cut',
    'thirichu_varunna_vaayanashala',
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
  heading: 'CHAPTER 1 · THE LAST LOCAL',
  chapterTag: 'വെള്ളിമല — കവല ജംഗ്ഷൻ',
  slides: [
    {
      id: 'intro_1',
      title: 'A Quiet Visit That Never Stayed Quiet',
      speakerLabel: 'Kuttan Tharavadu • Homecoming',
      malayalamLine: 'വർഷങ്ങൾക്ക് ശേഷം വീട്ടിൽ ഒരു ചെറിയ സന്ദർശനം... പക്ഷെ വെള്ളിമല പഴയ പോലെയല്ല.',
      englishLine:
        'You returned home to Vellimala expecting a peaceful few days—yet the village remembers everything, and nobody tells the same version of the truth.',
      cameraPos: [0, 8.5, 22],
      cameraLookAt: [0, 1.5, 0],
      cameraDrift: [1.8, 0.25, -1.2],
    },
    {
      id: 'intro_2',
      title: "A Struggling Childhood Chaya Kada",
      speakerLabel: 'Chandran’s Tea Shop',
      malayalamLine: 'പുതിയ ബൈപ്പാസ് തുറന്നതോടെ ചന്ദ്രേട്ടന്റെ ചായക്കടയിലെ ബഞ്ചുകൾ ഒഴിഞ്ഞുതുടങ്ങി...',
      englishLine:
        'Your childhood tea shop is fighting to survive since the highway bypass opened. Only Kunjuettan still waits on the bench—holding an old parcel and unspoken memories.',
      cameraPos: [14.5, 4.2, -0.5],
      cameraLookAt: [8.8, 1.5, -7.2],
      cameraDrift: [-1.4, 0.18, 0.9],
    },
    {
      id: 'intro_3',
      title: 'The Padlocked Reading Room & Appan’s Past',
      speakerLabel: 'Vayanashala Reading Room',
      malayalamLine: 'അച്ഛനും കൂട്ടുകാരും കൂടി പണിത വായനശാല ഇന്നും പൂട്ടിക്കിടക്കുന്നു—ഓരോരുത്തർക്കും ഓരോ കഥയാണ്.',
      englishLine:
        'Up the wooden steps, the Vayanashala Reading Room your late father Madhavan helped build has been shuttered since ’98. One faded photograph still binds your family to Kunjuettan and this town.',
      cameraPos: [-11.0, 5.8, -22.5],
      cameraLookAt: [-14.5, 3.2, -33.5],
      cameraDrift: [1.5, 0.22, -0.8],
    },
  ],
};

export function buildChapterCinematic(chapter: StoryChapterNumber): CinematicSequence {
  const def = CHAPTER_MAP[chapter];
  if (chapter === 1) {
    return OPENING_CINEMATIC;
  }
  if (chapter === 2) {
    return {
      id: 'chapter_2_beat',
      heading: def.title.toUpperCase(),
      chapterTag: def.malayalamTitle,
      slides: [
        {
          id: 'ch2_elder_whisper',
          title: 'Dusk Whisper Behind the Samovar',
          speakerLabel: 'Chandrettan & Kunjuettan (Overheard at Dusk)',
          malayalamLine:
            '"മാധവന്റെ മകൻ ആ 88-ലെ ഫോട്ടോ കണ്ടോ?" — "ശബ്ദം കുറയ്ക്ക് കുഞ്ഞുവേട്ടാ, ഉണ്ണി കേട്ടാൽ 98 വീണ്ടും കത്തും!"',
          englishLine:
            'As twilight falls on Kavala, two old men drop their voices beside the hurricane lamp: "Did Madhavan’s boy find the ’88 photograph yet?" "Hush—if Unni hears, ’98 will tear open all over again!"',
          cameraPos: [12.5, 3.6, -1.5],
          cameraLookAt: [9.0, 1.5, -7.0],
          cameraDrift: [-1.1, 0.14, 0.7],
        },
        {
          id: 'ch2_slide',
          title: def.subtitle,
          malayalamLine: def.malayalamTitle,
          englishLine: def.objectiveSummary,
          speakerLabel: def.keyLocation,
          cameraPos: [6.0, 5.2, 1.5],
          cameraLookAt: [8.0, 1.4, -6.5],
          cameraDrift: [1.2, 0.18, -0.6],
        },
      ],
    };
  }

  if (chapter === 3) {
    return {
      id: 'chapter_3_beat',
      heading: def.title.toUpperCase(),
      chapterTag: def.malayalamTitle,
      slides: [
        {
          id: 'ch3_archive_unlock',
          title: 'Twenty-Eight Monsoons Behind Dust & Timber',
          speakerLabel: 'Vayanashala Upper Steps',
          malayalamLine:
            'വാതിലിന്റെ പഴയ ഇരുമ്പ് പൂട്ട് തുറക്കുമ്പോൾ 1998-ലെ മഴയുടെയും മഷിയുടെയും ഗന്ധം പുറത്തേക്ക് വന്നു...',
          englishLine:
            'As the rusted Vayanashala padlock snaps open, twenty-eight years of rain-stained paper, ink, and silenced laughter drift down the wooden staircase.',
          cameraPos: [-10.5, 5.0, -23.2],
          cameraLookAt: [-14.5, 3.4, -33.2],
          cameraDrift: [1.4, 0.25, -0.9],
        },
        {
          id: 'ch3_slide',
          title: def.subtitle,
          malayalamLine: def.malayalamTitle,
          englishLine: def.objectiveSummary,
          speakerLabel: def.keyLocation,
          cameraPos: [-17.8, 4.4, -25.0],
          cameraLookAt: [-14.5, 2.0, -32.8],
          cameraDrift: [-1.0, 0.15, 0.5],
        },
      ],
    };
  }

  if (chapter === 4) {
    return {
      id: 'chapter_4_beat',
      heading: def.title.toUpperCase(),
      chapterTag: def.malayalamTitle,
      slides: [
        {
          id: 'ch4_storm_crisis',
          title: 'Thunder Over Utsava Pandal',
          speakerLabel: 'Monsoon Deluge & KSEB Blackout',
          malayalamLine:
            'മഴയും കറന്റ് കട്ടും ഒരുമിച്ച്—ഉത്സവ സ്റ്റേജ് വയർ പൊട്ടി! നാട്ടുകാർ നിന്റെ പഴയ സൗഹൃദങ്ങൾ ഓർക്കുന്നു.',
          englishLine:
            'Sudden monsoon squalls snap the Utsava floodlight line and plunge Kavala into a blackout! Whether villagers step up fast now depends on how you treated them since coming home.',
          cameraPos: [21.5, 6.2, -29.0],
          cameraLookAt: [18.0, 1.8, -39.5],
          cameraDrift: [-1.5, 0.22, -0.8],
        },
        {
          id: 'ch4_slide',
          title: def.subtitle,
          malayalamLine: def.malayalamTitle,
          englishLine: def.objectiveSummary,
          speakerLabel: def.keyLocation,
          cameraPos: [14.0, 5.4, -22.0],
          cameraLookAt: [18.0, 1.6, -37.0],
          cameraDrift: [1.3, 0.15, -0.6],
        },
      ],
    };
  }

  if (chapter === 5) {
    return {
      id: 'chapter_5_beat',
      heading: def.title.toUpperCase(),
      chapterTag: def.malayalamTitle,
      slides: [
        {
          id: 'ch5_ledger_confrontation',
          title: 'Ledger Page #47 at the Tea Bench',
          speakerLabel: 'Chandrettan, Kunjuettan & Unniyettan',
          malayalamLine:
            'ചായക്കടയിലെ മങ്ങിയ റാന്തൽ വെളിച്ചത്തിൽ ഇരുപത്തിയെട്ട് കൊല്ലം ഒളിപ്പിച്ച ആ കീറിയ പേജ് പുറത്തുവരുന്നു.',
          englishLine:
            'Under the amber glow of Chandran’s counter lamp, the missing 1998 ledger proof rests between old friends—forcing every unspoken sacrifice into the open.',
          cameraPos: [5.2, 3.3, -2.0],
          cameraLookAt: [9.2, 1.5, -7.2],
          cameraDrift: [1.1, 0.12, -0.5],
        },
        {
          id: 'ch5_slide',
          title: def.subtitle,
          malayalamLine: def.malayalamTitle,
          englishLine: def.objectiveSummary,
          speakerLabel: def.keyLocation,
          cameraPos: [12.0, 4.2, -2.8],
          cameraLookAt: [8.8, 1.5, -7.4],
          cameraDrift: [-0.9, 0.16, 0.4],
        },
      ],
    };
  }

  return {
    id: 'chapter_6_beat',
    heading: def.title.toUpperCase(),
    chapterTag: def.malayalamTitle,
    slides: [
      {
        id: 'ch6_utsava_lanterns',
        title: 'Vellimala’s Lanterns & The Last Local’s Choice',
        speakerLabel: 'Utsava Pandal & Kavala Junction',
        malayalamLine:
          'ഉത്സവ തോരണങ്ങൾ തെളിഞ്ഞു... കവല മുഴുവൻ കാത്തിരിക്കുന്നത് വായനശാലയുടെയും നാടിന്റെയും പുതിയ പ്രഭാതത്തിനാണ്.',
        englishLine:
          'Festival bulbs flicker across every palm-lined lane. From Chandran’s samovar to Vayanashala’s upstairs steps, every villager watches how you close the chapter.',
        cameraPos: [14.0, 5.6, -26.0],
        cameraLookAt: [18.0, 1.6, -39.5],
        cameraDrift: [1.6, 0.25, -0.9],
      },
      {
        id: 'ch6_slide',
        title: def.subtitle,
        malayalamLine: def.malayalamTitle,
        englishLine: def.objectiveSummary,
        speakerLabel: def.keyLocation,
        cameraPos: [1.8, 4.8, 1.5],
        cameraLookAt: [4.5, 1.6, -6.0],
        cameraDrift: [-1.1, 0.2, 0.7],
      },
    ],
  };
}

export function buildEndingCinematic(
  purpose: VayanashalaPurposeChoice,
  readiness: number,
  disputeMode: string | null,
  extras?: {
    readonly witnessCount?: number;
    readonly teaRevived?: boolean;
    readonly roshithReconnected?: boolean;
    readonly storyFlags?: readonly string[];
    readonly earnedEnding?: EarnedEndingId | null;
  },
): CinematicSequence {
  const endingTitles: Readonly<Record<VayanashalaPurposeChoice, { h: string; ml: string; body: string }>> = {
    heritage_library: {
      h: 'VAYANASHALA: THE HERITAGE ARCHIVE',
      ml: 'പഴയ കത്തുകളും പുസ്തകങ്ങളും വീണ്ടും വെളിച്ചം കണ്ടു.',
      body:
        'Under warm brass Nilavilakku lamps, Saraswathi Teacher and Meera reopened Vayanashala’s upstairs shelves as a living Vellimala archive—honoring Madhavan’s committee and every letter.',
    },
    youth_cultural_hub: {
      h: 'VAYANASHALA: CULTURAL & CARROM CLUB',
      ml: 'വായനശാല ഇനി നാടിന്റെ ചിരിയും പാട്ടും നിറഞ്ഞ കേന്ദ്രം!',
      body:
        'Unniyettan dusted off the tournament carrom board while Appu and Roshith hung stage banners above the wooden steps. Vellimala’s youth finally had a vibrant heart of their own.',
    },
    quiet_archive: {
      h: 'VAYANASHALA: MONSOON READING SANCTUARY',
      ml: 'മഴയും ചായയും മാറാത്ത ഓർമ്മകളുമായി വെള്ളിമല.',
      body:
        'Some memories shine brightest without loudspeaker speeches. Chandrettan and Unniyettan shared one quiet glass of black tea on the porch as rain drummed softly on the clay tiles.',
    },
    village_tea_cooperative: {
      h: 'VAYANASHALA: CHAYA CO-OP & PEOPLE’S HALL',
      ml: 'ചായക്കടയും വായനശാലയും ഒന്നിച്ച് നാടിന്റെ ജീവനാഡിയായി!',
      body:
        'Choosing Vellimala’s living livelihood alongside memory, you turned the Vayanashala porch into a People’s Chaya-Bazaar & Community Co-op—linking Babu’s spice stall, Chandran’s samovar, and evening book circles.',
    },
  };
  const chosen = endingTitles[purpose];
  const earnedId: EarnedEndingId = extras?.earnedEnding ?? 'homecoming';
  const earnedMeta = EARNED_ENDINGS_META[earnedId];
  const festivalNote =
    readiness >= 75
      ? `Vellimala’s Utsava festival roared with ${readiness}% community spirit because you stood up for nearly everyone in town!`
      : `Vellimala celebrated Utsava together at ${readiness}% readiness, grateful you bridged the past and present.`;
  const reconciliationLine =
    disputeMode === 'mediate_peace'
      ? 'Because you reconciled Chandrettan and Unniyettan quietly, Saraswathi Teacher’s dignity stayed safe—though gossip lovers in the bazaar still wondered what remained unsaid.'
      : 'Because you revealed the full 1998 truth openly, Chandran’s name cleared to roaring applause—though Saraswathi Teacher quietly dabbed her eyes at becoming town talk.';
  const flags = extras?.storyFlags ?? [];
  const memoryLine = [
    extras?.roshithReconnected ? 'Roshith saved you a jersey for next monsoon’s Sevens cup.' : '',
    extras?.teaRevived ? 'Chandran’s Tea Shop benches are packed every morning again.' : '',
    flags.includes('vaayanashala_reborn_community')
      ? 'Meera, Rasiya & Shibu’s volunteer books already fill Vayanashala’s timber shelves.'
      : '',
    flags.includes('koottukaran_confess_fear')
      ? 'Shibu still grins beside the canal bridge knowing you trusted him with your real fears.'
      : flags.includes('koottukaran_defend_dream')
        ? 'Shibu respects how hard you worked in the city to keep Kuttan Tharavadu afloat.'
        : '',
    flags.includes('powercut_night_rescued')
      ? 'Locals still recount how you guided lost elders through Blackout Night.'
      : '',
    flags.includes('newspaper_1998_veto_found')
      ? 'Your uncovered 1998 footnote finally put old Panchayat blame to rest.'
      : '',
    flags.includes('biriyani_covered_quietly')
      ? 'Even Turbo Saji still smirks gratefully over the Missing Wedding Biriyani pact.'
      : flags.includes('biriyani_exposed_publicly')
        ? 'Babu Chettan still laughs at how you exposed the Great Biriyani Mystery.'
        : '',
    (extras?.witnessCount ?? 0) >= 4
      ? `You pieced together ${extras?.witnessCount}/6 conflicting village memories into one honest chronicle.`
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  const farewellQuote =
    earnedId === 'forgotten'
      ? 'Kunjuettan watches Utsava lights quietly from the porch: "The errands are done, monu—yet next monsoon, don’t walk past old friends and locked doors without lingering."'
      : earnedId === 'village_legend'
        ? 'The entire Kavala square chants your name beside the Nilavilakku—Kunjuettan beams: "Look around, Last Local. You didn’t just visit Vellimala; you brought its heart back."'
        : earnedId === 'truth'
          ? 'Rasiya closes her shorthand book with quiet awe: "Some corners still whisper, yet nobody in Vellimala will ever twist 1998 into a lie again."'
          : 'Kunjuettan raises a steaming tumbler at Kavala: "Stay or go as life calls, monu—this village always keeps one bench warm for The Last Local."';

  return {
    id: `ending_${earnedId}_${purpose}`,
    heading: `${earnedMeta.title.toUpperCase()} · CHAPTER 6 FINALE`,
    chapterTag: earnedMeta.malayalamTitle,
    slides: [
      {
        id: 'end_1',
        title: `${earnedMeta.title} — ${chosen.h}`,
        malayalamLine: chosen.ml,
        englishLine: `${earnedMeta.narrativeSummary} ${chosen.body} ${reconciliationLine}`,
        speakerLabel: 'Earned Finale • Vayanashala Steps',
        cameraPos: [-10.0, 5.2, -23.0],
        cameraLookAt: [-14.5, 3.0, -34.0],
        cameraDrift: [1.5, 0.25, -0.7],
      },
      {
        id: 'end_2',
        title: 'Across Kavala Junction & Chaya Kada',
        malayalamLine: 'ചായക്കടയിലെ ചൂടും വെള്ളിമലയുടെ പഴയ ബഞ്ചുകളും വീണ്ടും ജീവിതത്തിലേക്ക്.',
        englishLine: `Steam rises over Chandran’s brass samovar once again as neighbours gather along the laterite junction. ${festivalNote}${memoryLine ? ` ${memoryLine}` : ''}`,
        speakerLabel: 'Kavala Junction • Chaya Kada',
        cameraPos: [4.2, 4.4, 2.2],
        cameraLookAt: [8.6, 1.6, -7.0],
        cameraDrift: [-1.4, 0.16, 0.8],
      },
      {
        id: 'end_3',
        title: 'How Vellimala Remembers You',
        malayalamLine: 'നമ്മുടെ നാട് — എന്നും മനസ്സിൽ സൂക്ഷിക്കുന്ന ഒരോർമ്മ.',
        englishLine: farewellQuote,
        speakerLabel: 'Utsava Pandal • Final Frame',
        cameraPos: [13.5, 6.2, -24.5],
        cameraLookAt: [18.0, 1.9, -39.5],
        cameraDrift: [1.8, 0.35, -1.0],
      },
    ],
  };
}
