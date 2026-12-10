import type { EnvironmentalEventId } from './eventManager';
import type {
  DamageControlStage,
  MissionStage,
  PhoneMessage,
  RumorHeadline,
  StoryChapterNumber,
  TimeOfDay,
  WeatherMode,
} from '../types/game';

export interface PhoneMessageSourceState {
  readonly dayNumber: number;
  readonly timeOfDay: TimeOfDay;
  readonly weather: WeatherMode;
  readonly missionStage: MissionStage;
  readonly damageControlStage: DamageControlStage;
  readonly hasDroppedParcel: boolean;
  readonly hasDroppedSnack: boolean;
  readonly outstandingCredit: number;
  readonly unpaidTeaCount: number;
  readonly footballGoalsScored: number;
  readonly gossip: number;
  readonly morningHeadlines: readonly RumorHeadline[];
  readonly activeEvents: Partial<Record<EnvironmentalEventId, number>>;
  readonly storyChapter?: StoryChapterNumber;
  readonly readingRoomUnlocked?: boolean;
}

/**
 * Deterministically builds NPC SMS messages strictly from real game state.
 * Never invents fake notifications unrelated to actual missions, credit, or events.
 */
export function derivePhoneMessages(src: PhoneMessageSourceState): readonly PhoneMessage[] {
  const messages: PhoneMessage[] = [];
  const timeWord =
    src.timeOfDay === 'day' ? 'Morning' : src.timeOfDay === 'evening' ? 'Evening' : 'Night';
  const stamp = `D${src.dayNumber} ${timeWord}`;

  // 1. Parcel Mission SMS (Friend Kunjuettan / Neighbour Saraswathi Teacher)
  if (src.missionStage === 'not_started') {
    messages.push({
      id: 'msg_parcel_intro',
      senderName: 'Kunjuettan',
      senderRole: 'Local Gossip Uncle',
      categoryLabel: 'MISSION',
      subject: 'Urgent Parcel at Chaya Kada',
      body: "Da monu, a courier bundle for Saraswathi Teacher just arrived at Chandran's Tea Shop! Come talk to me by the bench [E] if you can deliver it.",
      hint: "Go to Chandran's Tea Shop (NE of Kavala) and talk to Kunjuettan.",
      timeLabel: stamp,
    });
  } else if (src.missionStage === 'collect_parcel') {
    messages.push({
      id: 'msg_parcel_pickup',
      senderName: 'Kunjuettan',
      senderRole: 'Local Gossip Uncle',
      categoryLabel: 'MISSION',
      subject: 'Parcel Waiting on Counter',
      body: "I spoke to Chandrettan—the Mystery Parcel is right on the wooden counter. Pick it up [E] before the clouds burst!",
      hint: 'Pick up the parcel on the right side of Chandran Tea Shop counter [E].',
      timeLabel: stamp,
    });
  } else if (src.missionStage === 'deliver_parcel') {
    if (src.hasDroppedParcel) {
      messages.push({
        id: 'msg_parcel_dropped',
        senderName: 'Kunjuettan',
        senderRole: 'Local Gossip Uncle',
        categoryLabel: 'MISSION',
        subject: 'Ayyo! Parcel Dropped!',
        body: 'Everyone saw you lose grip on the Mystery Parcel! Hurry back and pick it up [E] before a stray dog or crow grabs it.',
        hint: 'Follow the glowing gold ring nearby and press [E] to recover the parcel.',
        timeLabel: stamp,
      });
    } else {
      messages.push({
        id: 'msg_parcel_deliver',
        senderName: 'Saraswathi Teacher',
        senderRole: 'Menon House Neighbour',
        categoryLabel: 'MISSION',
        subject: 'Expecting Book Parcel',
        body: 'Monu, I am waiting near the front gate of Menon House (SE Residential Lane). Please watch for slippery moss if it is raining!',
        hint: 'Walk to Menon House gate SE of Kavala Junction to deliver the parcel.',
        timeLabel: stamp,
      });
    }
  }

  // 2. Kadam Credit Reminder (Tea Shop Owner Chandrettan) — only if credit > 0
  if (src.outstandingCredit > 0) {
    messages.push({
      id: 'msg_chandran_kadam',
      senderName: 'Chandrettan',
      senderRole: "Chandran's Tea Shop Owner",
      categoryLabel: 'KADAM',
      subject: `Kadam Balance: ₹${src.outstandingCredit}`,
      body: `Monu, your tea & snack Kadam slate currently stands at ₹${src.outstandingCredit}${src.unpaidTeaCount > 0 ? ` (${src.unpaidTeaCount} unpaid order${src.unpaidTeaCount > 1 ? 's' : ''})` : ''}. Pay via Pattupetti or at the shop before gossip spreads!`,
      hint: 'Open App 5 (Wallet & Kadam) on this phone or visit Chaya Kada to repay.',
      timeLabel: stamp,
    });
  }

  // 3. Dropped Snack Reminder — only if player dropped snacks outdoors
  if (src.hasDroppedSnack) {
    messages.push({
      id: 'msg_snack_dropped',
      senderName: 'Babu Chettan',
      senderRole: 'Market Shopkeeper',
      categoryLabel: 'EVENT',
      subject: 'Kaka Dropped Your Snacks!',
      body: 'Saw a Kavala crow swoop down near you! Your Pazhampori & Fish Parcel is still lying on the road—grab it [E]!',
      hint: 'Walk back to the green-ringed banana-leaf parcel nearby and press [E].',
      timeLabel: stamp,
    });
  }

  // 4. Club Member Football & Festival Announcement (Appu) — real mission/progress check
  if (src.footballGoalsScored === 0) {
    messages.push({
      id: 'msg_appu_football',
      senderName: 'Appu',
      senderRole: 'Local Club Member',
      categoryLabel: 'CLUB',
      subject: 'Panchayat Sevens Match!',
      body: 'Eda! Kavala Arts & Sports Club needs a striker down at Panchayat Football Ground (SE past the market). Come curl a penalty goal [E]!',
      hint: 'Head east past Chanthapadi Market to the Football Ground [E].',
      timeLabel: stamp,
    });
  } else {
    messages.push({
      id: 'msg_appu_festival',
      senderName: 'Appu',
      senderRole: 'Local Club Member',
      categoryLabel: 'CLUB',
      subject: 'Utsava Sound & Nilavilakku',
      body: `Nice goal at Sevens Turf! Next up: Utsava Festival Ground (NE) needs help with the Loudspeaker Mic Check & Nilavilakku lamp lighting!`,
      hint: 'Visit Utsava Festival Ground (NE) for Mic Check & Lamp rituals.',
      timeLabel: stamp,
    });
  }

  // 5. Rumor / Damage Control Messages (Neighbour / Panchayat Worker) — strictly real state
  if (src.damageControlStage === 'investigate_speaker') {
    messages.push({
      id: 'msg_kuttappan_damage',
      senderName: 'Kuttappan',
      senderRole: 'Panchayat Worker',
      categoryLabel: 'RUMOR',
      subject: 'Loudspeaker Blame Rumor!',
      body: 'Monu, gossip reached 35%+ and folks think YOU broke the Kavala junction loudspeaker! Check the pole near the crossing [E] right away to find proof!',
      hint: 'Walk to the Kavala Junction electric pole/loudspeaker and press [E].',
      timeLabel: stamp,
    });
  } else if (src.damageControlStage === 'prove_innocence') {
    messages.push({
      id: 'msg_kuttappan_prove',
      senderName: 'Kuttappan',
      senderRole: 'Panchayat Worker',
      categoryLabel: 'RUMOR',
      subject: 'Bring That Evidence!',
      body: 'Snapped wires & crow feathers! Talk to me or Kunjuettan [E] right now so we can publish a correction on the Chaya Kada blackboard!',
      hint: 'Speak with Kuttappan or Kunjuettan [E] to finish Damage Control.',
      timeLabel: stamp,
    });
  } else if (src.gossip >= 20 && src.morningHeadlines.length > 0) {
    const headline = src.morningHeadlines[0]!;
    messages.push({
      id: 'msg_meera_rumor',
      senderName: 'Meera',
      senderRole: 'College Student',
      categoryLabel: 'RUMOR',
      subject: 'Blackboard Chatter Today',
      body: `Did you read Chandrettan's chalk board today? "${headline.englishHeadline}" (${headline.sourceEvent}). Thought you should know!`,
      hint: 'Check App 4 (Gossip) or read the tea-shop blackboard directly.',
      timeLabel: stamp,
    });
  }

  // 6. Live Environmental Events SMS (Bus / Power Cut / Monsoon)
  if ((src.activeEvents.power_cut ?? 0) > 0) {
    messages.push({
      id: 'msg_powercut_live',
      senderName: 'Kuttappan',
      senderRole: 'Panchayat Worker',
      categoryLabel: 'EVENT',
      subject: 'KSEB Power Cut Active!',
      body: `Line trip across Kavala! Emergency lamps are out at the tea shop—extra festival helper bonus available at Utsava Ground during blackouts!`,
      hint: 'Visit Festival Ground or Eavesdrop Stealthily at the tea bench.',
      timeLabel: stamp,
    });
  }

  if ((src.activeEvents.ksrtc_bus ?? 0) > 0) {
    messages.push({
      id: 'msg_bus_live',
      senderName: 'Meera',
      senderRole: 'College Student',
      categoryLabel: 'EVENT',
      subject: 'KSRTC Fast Passenger Arriving!',
      body: 'Finally! The red & cream KSRTC bus is rolling through Kavala road right now! Watch out for puddles if it is raining!',
      hint: 'Check Kavala Junction road / Bus Stop right now.',
      timeLabel: stamp,
    });
  }

  if (src.weather === 'heavy_rain') {
    messages.push({
      id: 'msg_rain_advisory',
      senderName: 'Turbo Saji',
      senderRole: 'Kavala Auto Driver',
      categoryLabel: 'EVENT',
      subject: 'Slippery Laterite Moss Alert',
      body: 'Heavy monsoon downpour! Go easy with your madakki-kuthal sprints over mossy laterite patches if you are holding parcels!',
      hint: 'Slow down near mossy patches or switch weather with [R].',
      timeLabel: stamp,
    });
  }

  if ((src.storyChapter ?? 1) === 2) {
    messages.push({
      id: 'msg_ch2_photo',
      senderName: 'Kunjuettan',
      senderRole: 'Your Uncle • Vellimala',
      categoryLabel: 'MISSION',
      subject: 'Ch 2: Check Tharavadu Lane!',
      body: 'Look along Kuttan Tharavadu lane for our 1988 Onam committee photo, and test that vintage cycle [B] whenever you want speed!',
      hint: 'Find the glowing 1988 Studio Photo near Kuttan Tharavadu South yard.',
      timeLabel: stamp,
    });
  } else if ((src.storyChapter ?? 1) === 3) {
    messages.push({
      id: 'msg_ch3_archive',
      senderName: 'Meera',
      senderRole: 'College Student',
      categoryLabel: 'MISSION',
      subject: 'Ch 3: Vayanashala Archive Open',
      body: 'Wait—you unlocked the upstairs Vayanashala Archive [E]! Search Vayanashala, Canal Bridge, and Utsava pillars for old 1998 letters before talking to Unniyettan.',
      hint: 'Recover the ’98 Letter & Clipping, inspect Archive [E], and speak with Unniyettan.',
      timeLabel: stamp,
    });
  } else if ((src.storyChapter ?? 1) === 5) {
    messages.push({
      id: 'msg_ch5_truth',
      senderName: 'Saraswathi Teacher',
      senderRole: 'Menon House Neighbour',
      categoryLabel: 'MISSION',
      subject: 'Ch 5: Speak with Chandrettan',
      body: 'Monu, whatever Chandran and Kunjuettan hid in 1998—talk to Chandrettan gently at the Tea Shop now. Vellimala deserves peace.',
      hint: 'Speak with Chandrettan [E] at Chandran’s Tea Shop.',
      timeLabel: stamp,
    });
  } else if ((src.storyChapter ?? 1) === 6) {
    messages.push({
      id: 'msg_ch6_finale',
      senderName: 'Kunjuettan',
      senderRole: 'Your Uncle • Vellimala',
      categoryLabel: 'MISSION',
      subject: 'Ch 6: The Last Local Choice',
      body: 'Utsava Festival lamps are lit! Meet me at Kavala [E] to decide Vayanashala’s new chapter for Vellimala.',
      hint: 'Talk to Kunjuettan [E] to trigger the Chapter 6 Ending!',
      timeLabel: stamp,
    });
  }

  return messages;
}
