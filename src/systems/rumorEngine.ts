import type {
  DamageControlStage,
  DisputeResolutionChoice,
  EarnedEndingId,
  MissionStage,
  RumorHeadline,
  StoryChapterNumber,
  StoryFlagId,
  VayanashalaPurposeChoice,
} from '../types/game';

export interface RumorSnapshot {
  readonly dayNumber: number;
  readonly missionStage: MissionStage;
  readonly hasDroppedParcelInRain: boolean;
  readonly unpaidTeaCount: number;
  readonly teaPurchasedCount: number;
  readonly damageControlStage: DamageControlStage;
  readonly discoveredClueIds: readonly string[];
  readonly collectedItemIds: readonly string[];
  readonly storyChapter?: StoryChapterNumber;
  readonly disputeResolution?: DisputeResolutionChoice | null;
  readonly vayanashalaPurpose?: VayanashalaPurposeChoice | null;
  readonly earnedEnding?: EarnedEndingId | null;
  readonly witnessCount?: number;
  readonly storyFlags?: readonly StoryFlagId[];
  readonly completedQuestsCount?: number;
}

/**
 * Deterministically generates morning blackboard headlines strictly from
 * actual recorded player/world events—never fabricating events that didn't happen.
 */
export function generateMorningHeadlines(snapshot: RumorSnapshot): readonly RumorHeadline[] {
  const headlines: RumorHeadline[] = [];

  if (snapshot.vayanashalaPurpose === 'heritage_library') {
    headlines.push({
      id: `day_${snapshot.dayNumber}_vayanashala_reborn`,
      malayalamHeadline: 'സ. നാരായണ വായനശാല വീണ്ടും ഗ്രാമീണ വിജ്ഞാന കേന്ദ്രമായി തുറന്നു!',
      englishHeadline:
        'VELLIMALA HERALD: Vayanashala Archive reopens as Heritage Library under warm lamps!',
      sourceEvent: 'Chapter 6 Ending: Heritage Library Revival',
    });
  } else if (snapshot.vayanashalaPurpose === 'youth_cultural_hub') {
    headlines.push({
      id: `day_${snapshot.dayNumber}_vayanashala_club`,
      malayalamHeadline: 'വായനശാല ഇനി വെള്ളിമല യുവജന കലാ-ക്യാരംസ് ക്ലബ്ബും!',
      englishHeadline:
        'VELLIMALA HERALD: Vayanashala reborn as Kavala Youth Cultural & Carrom Hub!',
      sourceEvent: 'Chapter 6 Ending: Youth Cultural Hub',
    });
  } else if (snapshot.vayanashalaPurpose === 'quiet_archive') {
    headlines.push({
      id: `day_${snapshot.dayNumber}_vayanashala_quiet`,
      malayalamHeadline: 'പഴയ ചായക്കട സൗഹൃദം വീണ്ടും പൂത്തു—വായനശാല ശാന്തമായി തുറന്നു.',
      englishHeadline:
        'VELLIMALA HERALD: Quiet reconciliation at Kavala restores the old Reading Archive.',
      sourceEvent: 'Chapter 6 Ending: Keeper of Quiet Monsoons',
    });
  } else if (snapshot.vayanashalaPurpose === 'village_tea_cooperative') {
    headlines.push({
      id: `day_${snapshot.dayNumber}_vayanashala_coop`,
      malayalamHeadline: 'വായനശാലയും ചന്ദ്രേട്ടന്റെ ചായക്കടയും ഒന്നിച്ച് ഗ്രാമീണ സഹകരണ കേന്ദ്രമായി!',
      englishHeadline:
        'VELLIMALA HERALD: Community Chaya Co-op & People’s Hall transforms Kavala trade!',
      sourceEvent: 'Chapter 6 Ending: Chaya Kada & People’s Co-op',
    });
  }

  if (snapshot.disputeResolution === 'mediate_peace') {
    headlines.push({
      id: `day_${snapshot.dayNumber}_peace_truce`,
      malayalamHeadline: 'ചന്ദ്രേട്ടനും ഉണ്ണിയേട്ടനും ചായക്കട ബഞ്ചിൽ വീണ്ടും ഒന്നിച്ചു!',
      englishHeadline:
        'Tea-Bench Truce: Chandrettan & Unniyettan spotted laughing over cardamom kattan!',
      sourceEvent: 'Chapter 5 Choice: Mediated 1998 flood-fund dispute peacefully',
    });
  } else if (snapshot.disputeResolution === 'expose_publicly') {
    headlines.push({
      id: `day_${snapshot.dayNumber}_fund_honor`,
      malayalamHeadline: '1998 പ്രളയ ഫണ്ട് രഹസ്യം പുറത്ത്: ചന്ദ്രേട്ടനെ നാട് ആദരിക്കുന്നു!',
      englishHeadline:
        'Public Honour: Vellimala learns Chandran quietly funded Menon House roof repairs in ’98!',
      sourceEvent: 'Chapter 5 Choice: Revealed the 1998 truth openly',
    });
  }

  if ((snapshot.storyChapter ?? 1) === 2 && headlines.length < 5) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_ch2_return_gossip`,
      malayalamHeadline: 'വർഷങ്ങൾക്ക് ശേഷം തിരിച്ചു വന്ന മാധവന്റെ മകനെക്കുറിച്ച് കവലയിൽ അടക്കംപറച്ചിൽ!',
      englishHeadline:
        'Bazaar Whispers: Villagers debate why Kuttan Tharavadu’s son returned after 4 silent years.',
      sourceEvent: 'Chapter 2 Village Gossip wave',
    });
  }

  if ((snapshot.storyChapter ?? 1) === 4 && headlines.length < 5) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_ch4_utsava_crisis`,
      malayalamHeadline: 'പെരുമഴയും കറന്റ് കട്ടും ഉത്സവ പന്തലിനെ ബാധിച്ചു—നാട് സഹായത്തിനായി കാക്കുന്നു!',
      englishHeadline:
        'URGENT BULLETIN: Monsoon rain & power cut hit Utsava preparations—villagers need support!',
      sourceEvent: 'Chapter 4 Utsava Crisis active',
    });
  }

  if ((snapshot.storyChapter ?? 1) >= 3 && headlines.length < 5) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_archive_rumor`,
      malayalamHeadline: 'വായനശാലയുടെ മുകളിലെ നിലയിലെ പൂട്ടിയ മുറി തുറക്കാൻ ഒരുങ്ങുന്നു.',
      englishHeadline:
        'Archive Watch: Rustling papers heard upstairs at Vayanashala Reading Room.',
      sourceEvent: 'Story Chapter 3+ Investigation active',
    });
  }

  if (snapshot.damageControlStage === 'investigate_speaker' || snapshot.damageControlStage === 'prove_innocence') {
    headlines.push({
      id: `day_${snapshot.dayNumber}_loudspeaker_blame`,
      malayalamHeadline: 'കവല ലൗഡ്‌സ്പീക്കർ തകരാർ: പുതിയ കൊറിയറുടെ മേൽ സംശയം!',
      englishHeadline:
        'BREAKING RUMOR: Junction loudspeaker stopped working—gossip blames YOU!',
      sourceEvent: 'High Gossip triggered Damage Control rumor',
    });
  } else if (snapshot.damageControlStage === 'completed') {
    headlines.push({
      id: `day_${snapshot.dayNumber}_loudspeaker_cleared`,
      malayalamHeadline: 'തിരുത്ത്: കവല ലൗഡ്‌സ്പീക്കർ വയർ പൊട്ടിച്ചത് കാക്കയാണെന്ന് തെളിഞ്ഞു!',
      englishHeadline:
        'CORRECTION: Junction loudspeaker wire was snapped by a crow—courier cleared!',
      sourceEvent: 'Completed Damage Control investigation',
    });
  }

  if (snapshot.unpaidTeaCount > 0) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_unpaid_tea`,
      malayalamHeadline: `ചായക്കട പറ്റ്: ആരോ ${snapshot.unpaidTeaCount} ചായ കടം വാങ്ങി പണം കൊടുക്കാൻ മറന്നു!`,
      englishHeadline: `Chaya Kada Alert: Someone borrowed ${snapshot.unpaidTeaCount} tea/kattan on credit and forgot to pay!`,
      sourceEvent: `Unpaid Chaya Kada credit tab (${snapshot.unpaidTeaCount} order${snapshot.unpaidTeaCount > 1 ? 's' : ''})`,
    });
  }

  if (snapshot.hasDroppedParcelInRain) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_moss_slip`,
      malayalamHeadline: 'മഴയത്ത് പായലിൽ മടക്കി കുത്തി ഓടിയ കൊറിയർ പാഴ്സൽ താഴെയിട്ടു!',
      englishHeadline:
        'Wet-Moss Drama: Courier caught slipping in madakki-kuthal sprint and dropping a parcel!',
      sourceEvent: 'Slipped on wet laterite moss while carrying parcel',
    });
  }

  if (snapshot.missionStage === 'completed') {
    headlines.push({
      id: `day_${snapshot.dayNumber}_parcel_delivered`,
      malayalamHeadline: 'തൃശ്ശൂർ പാഴ്സൽ സുരക്ഷിതമായി മേനോൻ വീട്ടിൽ എത്തി!',
      englishHeadline:
        'Parcel Delivered: Menon House confirms Mystery Parcel arrived intact!',
      sourceEvent: 'Completed Chaya Kada Express delivery',
    });
  } else if (snapshot.missionStage === 'collect_parcel' || snapshot.missionStage === 'deliver_parcel') {
    headlines.push({
      id: `day_${snapshot.dayNumber}_parcel_in_progress`,
      malayalamHeadline: 'മേനോൻ വീട്ടിലേക്കുള്ള പ്രത്യേക പാഴ്സൽ യാത്രയിലാണ്.',
      englishHeadline: 'Town Dispatch: Special parcel for Menon House currently in transit.',
      sourceEvent: 'Accepted Chaya Kada Express mission',
    });
  }

  if (snapshot.collectedItemIds.includes('carrom_striker')) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_striker_found`,
      malayalamHeadline: 'വായനശാലയിലെ കാണാതായ ക്യാരംസ് സ്ട്രൈക്കർ തിരികെ കിട്ടി!',
      englishHeadline:
        'Vayanashala Joy: Missing lucky carrom striker recovered behind wooden stairs!',
      sourceEvent: 'Recovered Lucky Carrom Striker',
    });
  } else if (snapshot.discoveredClueIds.includes('clue_carrom_striker')) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_striker_lost`,
      malayalamHeadline: 'വായനശാലയിലെ ക്യാരംസ് സ്ട്രൈക്കർ ആരോ കളഞ്ഞുപോയി!',
      englishHeadline:
        'Vayanashala Mystery: Someone lost the lucky carrom striker near the wooden stairs.',
      sourceEvent: 'Eavesdropped carrom striker clue',
    });
  }

  if (snapshot.teaPurchasedCount >= 3 && snapshot.unpaidTeaCount === 0) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_tea_revived`,
      malayalamHeadline: 'ചന്ദ്രേട്ടന്റെ ചായക്കടയിലെ ബഞ്ചുകൾ വീണ്ടും സജീവമായി!',
      englishHeadline:
        'Chaya Kada Revival: Old benches at Chandran’s Tea Shop are humming with regulars again!',
      sourceEvent: `${snapshot.teaPurchasedCount} paid orders revived Chandran's tea shop`,
    });
  } else if (snapshot.teaPurchasedCount > 0 && snapshot.unpaidTeaCount === 0) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_tea_patron`,
      malayalamHeadline: 'ചന്ദ്രേട്ടന്റെ കടയിൽ കട്ടനും ചായയും കച്ചവടം മെച്ചപ്പെടുന്നു.',
      englishHeadline:
        'Tea Counter Notes: Honest customers keeping the brass samovar warm against bypass competition.',
      sourceEvent: 'Paid Chaya Kada orders',
    });
  } else if (snapshot.teaPurchasedCount === 0 && snapshot.unpaidTeaCount === 0 && headlines.length < 4) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_tea_quiet`,
      malayalamHeadline: 'ബൈപ്പാസ് വന്നതോടെ ചന്ദ്രേട്ടന്റെ ചായക്കട ബഞ്ചുകൾ ഒഴിഞ്ഞു കിടക്കുന്നു.',
      englishHeadline:
        'Kavala Concern: New bypass bakery stalls leave Chandran’s Tea Shop benches unusually quiet.',
      sourceEvent: 'Verified Chaya Kada patronage observation',
    });
  }

  const flags = snapshot.storyFlags ?? [];

  if (flags.includes('biriyani_exposed_publicly') && headlines.length < 5) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_biriyani_roast`,
      malayalamHeadline: 'കല്യാണ ബിരിയാണി ചെമ്പ് ഓട്ടോ സീറ്റിനടിയിൽ: ടർബോ സജി കവലയിൽ കുടുങ്ങി!',
      englishHeadline:
        'Bazaar Comedy: Empty wedding biriyani pot found under Turbo Saji’s auto seat!',
      sourceEvent: 'Exposed Turbo Saji in Missing Biriyani',
    });
  } else if (flags.includes('biriyani_covered_quietly') && headlines.length < 5) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_biriyani_peace`,
      malayalamHeadline: 'കല്യാണ ബിരിയാണി തർക്കം കവലയിൽ ശാന്തമായി പരിഹരിച്ചു.',
      englishHeadline:
        'Quiet Pact: Wedding biriyani mix-up settled amicably without embarrassing anyone.',
      sourceEvent: 'Protected Turbo Saji quietly in Missing Biriyani',
    });
  }

  if (flags.includes('vaayanashala_reborn_community') && headlines.length < 5) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_vaayanashala_community`,
      malayalamHeadline: 'തിരിച്ചു വരുന്ന വായനശാല: നാട്ടുകാരും യുവാക്കളും പുസ്തകങ്ങളുമായി എത്തി!',
      englishHeadline:
        'Community Revival: Volunteers & collected books bring Vayanashala’s upstairs shelves to life!',
      sourceEvent: 'Completed Thirichu Varunna Vaayanashala',
    });
  }

  if (flags.includes('powercut_night_rescued') && headlines.length < 5) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_powercut_hero`,
      malayalamHeadline: 'ഇരുട്ടിലായ കവലയിൽ പഴയ ലൈബ്രേറിയനെ സുരക്ഷിതനാക്കി!',
      englishHeadline:
        'Blackout Courage: Stranded Old Librarian guided home & fuse-box tag recovered!',
      sourceEvent: 'Completed The Night of the Power Cut',
    });
  }

  if (flags.includes('panchayat_conflict_resolved') && headlines.length < 5) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_panchayat_truce`,
      malayalamHeadline: 'പഞ്ചായത്ത് മെമ്പർ രാഘവൻ ബൈപ്പാസ് കടകളുടെ സമ്മർദ്ദം പിൻവലിച്ചു!',
      englishHeadline:
        'Kavala Win: Panchayat Member Raghavan eases bypass stall pressure on Chaya Kada!',
      sourceEvent: 'Resolved Panchayat Member hearing',
    });
  }

  if (flags.includes('rasiya_clue_verified') && headlines.length < 5) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_rasiya_audit`,
      malayalamHeadline: 'റസിയയും സംഘവും 1998 പ്രളയ രേഖകളിലെ പൊരുത്തക്കേട് കണ്ടെത്തി!',
      englishHeadline:
        'Archive Breakthrough: Rasiya’s shorthand audit links 1998 Vayanashala funds to Menon House roof!',
      sourceEvent: 'Completed Rasiya Clue Cross-Check',
    });
  }

  if (flags.includes('velayudhan_rumor_relayed') && headlines.length < 5) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_velayudhan_relay`,
      malayalamHeadline: 'വേലായുധൻ പറഞ്ഞ വർത്തമാനം ചായക്കടയിൽ നിന്ന് മാർക്കറ്റിലും വായനശാലയിലും എത്തി!',
      englishHeadline:
        'Rapid Bazaar Relay: Velayudhan’s Kavala bench rumour spreads across Chanthapadi stalls!',
      sourceEvent: 'Velayudhan relayed Village Memory rumour',
    });
  }

  if (flags.includes('shibu_promise_kept') && headlines.length < 5) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_shibu_promise`,
      malayalamHeadline: 'പഴയ ചങ്ങാതിമാർ കനാൽ പാലത്തിൽ വീണ്ടും കൈകോർത്തു—ഷിബു സന്തോഷത്തിൽ!',
      englishHeadline:
        'Quiet Loyalty: Stubborn childhood friend Shibu backs the protagonist around Canal Bridge.',
      sourceEvent: 'Kept Shibu’s secret from Raghavan',
    });
  } else if (flags.includes('shibu_promise_broken') && headlines.length < 5) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_shibu_rift`,
      malayalamHeadline: 'കനാൽ പാലം തർക്കം: രാഘവൻ ഷിബുവിന്റെ കരാർ വിവരം അറിഞ്ഞതായി ചർച്ച!',
      englishHeadline:
        'Canal Friction: Panchayat Member Raghavan learns Shibu tore up his contract sheet.',
      sourceEvent: 'Spoke openly to Raghavan about Shibu',
    });
  }

  if ((snapshot.witnessCount ?? 0) >= 2 && headlines.length < 5) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_conflicting_memories`,
      malayalamHeadline: '1998 പ്രളയ രാത്രിയെക്കുറിച്ച് കവലയിൽ ഓരോരുത്തർക്കും ഓരോ കഥ!',
      englishHeadline:
        'Rashomon at Kavala: Every villager remembers a different version of the 1998 Vayanashala night!',
      sourceEvent: `Collected ${snapshot.witnessCount} conflicting villager accounts`,
    });
  }

  // Always include verifiable baseline Kavala facts if board has < 3 entries
  if (headlines.length < 3) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_ksrtc`,
      malayalamHeadline: 'കെ.എസ്.ആർ.ടി.സി 4 മണി ബസ് ഇന്നും "രണ്ട് മിനിറ്റ്" അകലെ.',
      englishHeadline: 'Daily Bulletin: 4 PM KSRTC bus remains "two minutes away."',
      sourceEvent: 'Verified Kavala bus schedule observation',
    });
  }

  if (headlines.length < 3) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_newspaper`,
      malayalamHeadline: 'വായനശാല പത്രം ഉണ്ണിയേട്ടൻ രാവിലെ മുതൽ കൈവശം വെച്ചിരിക്കുന്നു.',
      englishHeadline: 'Reading Room Note: Today\'s crossword still held by Unniyettan.',
      sourceEvent: 'Vayanashala notice board report',
    });
  }

  return headlines.slice(0, 5);
}

export interface VillageNewspaperIssue {
  readonly editionLabel: string;
  readonly leadHeadlineMl: string;
  readonly leadHeadlineEn: string;
  readonly leadBody: string;
  readonly columns: readonly { readonly title: string; readonly detail: string }[];
}

/**
 * Generates Today's Vellimala Express Newspaper reflecting actual persistent
 * Village Memory flags, completed quests, promises, and tea-shop/junction state.
 */
export function generateVillageNewspaper(snapshot: RumorSnapshot): VillageNewspaperIssue {
  const flags = snapshot.storyFlags ?? [];
  const chap = snapshot.storyChapter ?? 1;
  const doneCount = snapshot.completedQuestsCount ?? 0;

  let leadHeadlineMl = 'വെള്ളിമല കവലയിൽ പുതിയ പ്രഭാതം — പഴയ ഓർമ്മകൾ ഉണരുന്നു.';
  let leadHeadlineEn = 'QUIET MORNING AT KAVALA AS LONG-AWAY LOCAL EXPLORES OLD LANES';
  let leadBody =
    'Vellimala wakes to steaming meter-chai and red laterite dust, with elders watching whether old Vayanashala memories will stir again.';

  if (snapshot.vayanashalaPurpose) {
    if (snapshot.earnedEnding === 'village_legend') {
      leadHeadlineMl = 'നാടിന്റെ ഐക്യനായകൻ: വെള്ളിമല ഒന്നിച്ച് ഉത്സവവും വായനശാലയും ആഘോഷിക്കുന്നു!';
      leadHeadlineEn = 'VILLAGE LEGEND ENDING: UNPRECEDENTED UNITY ACROSS VELLIMALA!';
      leadBody = `Following ${doneCount} completed village deeds and widespread community trust, Vayanashala opened under jubilant lanterns with Chandran, Shibu, Rasiya, and Raghavan united.`;
    } else if (snapshot.earnedEnding === 'truth') {
      leadHeadlineMl = 'സത്യത്തിന്റെ വെളിച്ചം: 1998-ലെ രേഖകൾ മുഴുവൻ ചരിത്രവും തെളിയിച്ചു!';
      leadHeadlineEn = 'THE TRUTH ENDING: EVERY 1998 SECRET LAID BARE IN DAYLIGHT!';
      leadBody =
        'Although raw honesty stirred tender feelings in the bazaar and at Menon House, your relentless investigation ensured Vellimala never forgets what really happened in 1998.';
    } else if (snapshot.earnedEnding === 'forgotten') {
      leadHeadlineMl = 'ഉത്സവം കഴിഞ്ഞു: പക്ഷെ പഴയ പല ചോദ്യങ്ങളും മറവിയിൽ ബാക്കിയായി...';
      leadHeadlineEn = 'THE FORGOTTEN ENDING: QUIET LIGHTS OVER UNFINISHED CONVERSATIONS';
      leadBody =
        'Main deliveries wrapped before Utsava night, yet estranged friends and unanswered ’98 riddles left an unmistakable hush across Vayanashala’s steps.';
    } else {
      leadHeadlineMl = 'തിരിച്ചുവരവിന്റെ സ്നേഹം: നമ്മുടെ നാട്ടുകാരൻ വീണ്ടും വെള്ളിമലയുടെ ഭാഗമായി!';
      leadHeadlineEn = 'THE HOMECOMING ENDING: OLD FRIENDSHIPS MENDED ACROSS KAVALA!';
      leadBody = `With kept promises, ${doneCount} completed town deeds, and bustling tea benches, you transformed a quiet return visit into a lasting bond with Vellimala.`;
    }
  } else if (snapshot.disputeResolution === 'expose_publicly') {
    leadHeadlineMl = '1998 പ്രളയ ഫണ്ട് സത്യം പുറത്ത്: ചന്ദ്രേട്ടനും മാധവനും നാടിന്റെ ആദരം!';
    leadHeadlineEn = '1998 FLOOD TRUTH REVEALED: CHANDRAN & MADHAVAN CLEARED OF RUMOURS!';
    leadBody =
      'Vellimala Express confirms the missing ₹4,200 saved Menon House’s flooded roof rafters—clearing 28 years of tea-bench whispers, even as Teacher wiped away quiet tears.';
  } else if (snapshot.disputeResolution === 'mediate_peace') {
    leadHeadlineMl = 'കവലയിലെ സമാധാന ചർച്ച: ഉണ്ണിയേട്ടനും ചന്ദ്രേട്ടനും വീണ്ടും ഒന്നിച്ചു!';
    leadHeadlineEn = 'KAVALA TRUCE SEALED QUIETLY OVER CARDAMOM KATTAN AT CHAYA KADA';
    leadBody =
      'Old friends shook hands privately at Chandran’s shop without public embarrassment—though market gossips continue debating what happened in ’98.';
  } else if (flags.includes('panchayat_conflict_resolved')) {
    leadHeadlineMl = 'പഞ്ചായത്ത് ഇടപെടൽ: ചന്ദ്രേട്ടന്റെ ചായക്കടയ്ക്കെതിരായ സമ്മർദ്ദം ഒഴിഞ്ഞു!';
    leadHeadlineEn = 'PANCHAYAT MEMBER RAGHAVAN DROPS BYPASS PRESSURE ON CHAYA KADA';
    leadBody =
      'After hearing townsfolk’s unanimous trust in the returning courier, Panchayat Member Raghavan halted the bypass stall directive threatening Chandran’s shop.';
  } else if (chap >= 4) {
    leadHeadlineMl = 'ഉത്സവത്തിരക്കിനിടെ പെരുമഴയും കറന്റ് കട്ടും—നാട്ടുകാർ കൈകോർക്കുന്നു!';
    leadHeadlineEn = 'MONSOON & BLACKOUT TEST UTSAVA SPIRIT ACROSS VELLIMALA!';
    leadBody =
      'Wind and tripped KSEB lines plunged Kavala into emergency lanterns, putting past friendships and promises to the test before festival night.';
  } else if (flags.includes('rasiya_clue_verified') || flags.includes('deduced_evidence_comparison')) {
    leadHeadlineMl = 'രേഖകൾ സംസാരിക്കുന്നു: 1998-ലെ കാണാതായ പേജുകൾക്ക് പിന്നിലെ സൂചന പുറത്ത്!';
    leadHeadlineEn = 'INVESTIGATION BREAKTHROUGH: ARCHIVE CLUES & CLIPPINGS MATCH!';
    leadBody =
      'Curious investigator Rasiya and the returning Kuttan Tharavadu heir cross-checked 1998 receipts—proving someone hid the charity trail deliberately.';
  } else if (snapshot.missionStage === 'completed') {
    leadHeadlineMl = 'തൃശ്ശൂർ പാഴ്സൽ മേനോൻ വീട്ടിലെത്തി — ചായക്കട കൊറിയറിന് കൈയ്യടി!';
    leadHeadlineEn = 'CHAYA KADA EXPRESS DELIVERS: MENON HOUSE PRAISES TRUSTED COURIER';
    leadBody =
      'Kunjuettan and Chandran cheered after the Thrissur bundle arrived intact, sparking renewed chatter across Residential Streets.';
  }

  const columns: { title: string; detail: string }[] = [
    {
      title: `Town Deeds & Missions (${doneCount} Completed)`,
      detail:
        doneCount > 0
          ? `${doneCount} completed village missions remembered by Kunjuettan, Raghavan & neighbours.`
          : 'No errands completed yet—check in with Kunjuettan outside Chaya Kada.',
    },
    {
      title: 'Promises & Rumour Bureau',
      detail: flags.includes('shibu_promise_kept')
        ? 'Shibu praised a kept promise; Velayudhan’s bazaar notes stay busy.'
        : flags.includes('shibu_promise_broken')
          ? 'Market whispers over Shibu’s leaked Panchayat contract continue.'
          : flags.includes('velayudhan_rumor_relayed')
            ? 'Velayudhan’s Kavala bench rumour is circulating between Rasiya and Raghavan.'
            : 'Sit at Chandran’s bench [H] or chat with Velayudhan to hear fresh tips.',
    },
    {
      title: 'Chaya Kada & Vayanashala Watch',
      detail:
        snapshot.teaPurchasedCount >= 3 || flags.includes('tea_shop_revived')
          ? `Regulars returned to Chandran’s benches (${snapshot.teaPurchasedCount} paid orders)!`
          : `Bypass bakery keeps benches quiet (${snapshot.teaPurchasedCount}/3 orders toward revival).`,
    },
  ];

  return {
    editionLabel: `VELLIMALA EXPRESS • DAY ${snapshot.dayNumber} EDITION`,
    leadHeadlineMl,
    leadHeadlineEn,
    leadBody,
    columns,
  };
}
