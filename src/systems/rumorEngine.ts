import type {
  DamageControlStage,
  DisputeResolutionChoice,
  MissionStage,
  RumorHeadline,
  StoryChapterNumber,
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
  readonly witnessCount?: number;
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
