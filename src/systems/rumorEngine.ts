import type {
  DamageControlStage,
  MissionStage,
  RumorHeadline,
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
}

/**
 * Deterministically generates morning blackboard headlines strictly from
 * actual recorded player/world events—never fabricating events that didn't happen.
 */
export function generateMorningHeadlines(snapshot: RumorSnapshot): readonly RumorHeadline[] {
  const headlines: RumorHeadline[] = [];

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

  if (snapshot.teaPurchasedCount > 0 && snapshot.unpaidTeaCount === 0) {
    headlines.push({
      id: `day_${snapshot.dayNumber}_tea_patron`,
      malayalamHeadline: 'ചന്ദ്രേട്ടന്റെ കടയിൽ കട്ടനും ചായയും കച്ചവടം ഉഷാർ!',
      englishHeadline:
        'Tea Counter Notes: Honest customers keeping the brass samovar humming today.',
      sourceEvent: 'Paid Chaya Kada orders',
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
