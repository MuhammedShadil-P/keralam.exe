import type { EavesdropConversation, WorldCollectibleDef } from '../types/game';

export const EAVESDROP_CONVERSATIONS: readonly EavesdropConversation[] = [
  {
    id: 'eavesdrop_carrom_striker',
    speakers: 'Unniyettan & Kunjuettan',
    malayalamText:
      'ഉണ്ണിയേട്ടൻ: "അയ്യോ, എന്റെ ലക്കി ക്യാരംസ് സ്ട്രൈക്കർ വായനശാലയുടെ മരപ്പടിയുടെ പിന്നിൽ വീണുപോയി!"',
    englishSubtitle:
      'Unniyettan whispers: "Don\'t tell anyone—I dropped my lucky ivory carrom striker behind Vayanashala\'s wooden exterior stairs!"',
    clueId: 'clue_carrom_striker',
    clueTitle: 'Lost Carrom Striker Behind Vayanashala Stairs',
    clueDetail:
      'Check behind Vayanashala Reading Room\'s right-side wooden staircase to recover Unniyettan\'s lucky striker (+₹50 & +8 Respect).',
    clueCategory: 'lost_item',
  },
  {
    id: 'eavesdrop_canal_shortcut',
    speakers: 'Kuttappan & Meera',
    malayalamText:
      'കുട്ടപ്പൻ: "കവല വഴി ചുറ്റാതെ തെക്കേ നടപ്പാലം വഴി പോയാൽ നേരെ കനാൽ തീരത്ത് എത്താം!"',
    englishSubtitle:
      'Kuttappan notes: "People circle all the way through Kavala, but the South Footbridge at the residential lane cuts straight across to the riverside!"',
    clueId: 'clue_canal_shortcut',
    clueTitle: 'South Canal Footbridge Shortcut',
    clueDetail:
      'The South Residential Lane footbridge connects Residential Streets directly to the West Riverside path without looping back through Kavala.',
    clueCategory: 'shortcut',
  },
  {
    id: 'eavesdrop_festival_badge',
    speakers: 'Appu & Roshith',
    malayalamText:
      'അപ്പു: "ക്ലബ്ബിന്റെ സ്വർണ്ണ പിച്ചള ബാഡ്ജ് ഉത്സവ പറമ്പിലെ ചെണ്ട സ്റ്റേജിന്റെ അരികിൽ മറന്നുവെച്ചു!"',
    englishSubtitle:
      'Appu panics quietly: "I misplaced the Navodaya Club brass badge near the Chenda drum stage at Utsava Festival Ground!"',
    clueId: 'clue_festival_collectible',
    clueTitle: 'Hidden Club Brass Badge at Festival Ground',
    clueDetail:
      'Look near the front-right edge of the Chenda stage at Utsava Festival Ground to find the missing brass badge (+₹60 & +6 Respect).',
    clueCategory: 'collectible',
  },
  {
    id: 'eavesdrop_market_event',
    speakers: 'Babu Chettan & Turbo Saji',
    malayalamText:
      'ബാബു ചേട്ടൻ: "ചന്തപ്പടി മാർക്കറ്റിൽ നേന്ത്രപ്പഴ ലേലവും ഫുട്ബോൾ ഗ്രൗണ്ടിൽ സെവൻസ് പ്രാക്ടീസും തുടങ്ങി!"',
    englishSubtitle:
      'Babu Chettan shares: "Fresh plantain bidding is live at Chanthapadi Market, and Panchayat Sevens kicks off at the southeast turf!"',
    clueId: 'clue_market_event',
    clueTitle: 'Market Auction & Panchayat Sevens Schedule',
    clueDetail:
      'Visit Chanthapadi Market for spice/banana chatter and Panchayat Football Ground for evening turf practice.',
    clueCategory: 'event',
  },
  {
    id: 'eavesdrop_loudspeaker_crow',
    speakers: 'Chandrettan & Kuttappan',
    malayalamText:
      'ചന്ദ്രേട്ടൻ: "കവലയിലെ മൈക്ക് പൊട്ടിച്ചത് ഒരു വലിയ കാക്കയാണ്—മനുഷ്യരാരും തൊട്ടിട്ടില്ല!"',
    englishSubtitle:
      'Chandrettan whispers: "A huge crow perched on the Kavala Junction electric pole and snapped the loudspeaker wire—no local villager broke it!"',
    clueId: 'clue_loudspeaker_crow',
    clueTitle: 'True Cause of Junction Loudspeaker Failure',
    clueDetail:
      'A crow snapped the wire on the Kavala Junction electric pole! Crucial evidence if gossip ever blames you for damaging the loudspeaker.',
    clueCategory: 'mission',
  },
];

export const WORLD_COLLECTIBLES: readonly WorldCollectibleDef[] = [
  {
    id: 'carrom_striker',
    name: 'Lucky Carrom Striker',
    description: "Unniyettan's prized ivory-white carrom striker lost near Vayanashala stairs.",
    position: [-9.8, 0, -32.2],
    rewardMoney: 50,
    rewardReputation: 8,
    requiredClueId: 'clue_carrom_striker',
  },
  {
    id: 'festival_brass_badge',
    name: 'Navodaya Brass Badge',
    description: 'Shiny festival club badge left by the Chenda drum stage at Utsava Ground.',
    position: [20.8, 0.5, -43.0],
    rewardMoney: 60,
    rewardReputation: 6,
    requiredClueId: 'clue_festival_collectible',
  },
  {
    id: 'collectible_bus_ticket',
    name: '1994 KSRTC Pink Bus Ticket',
    description: 'Faded ₹2.50 conductor-punched pink stub tucked beneath the KSRTC shelter bench.',
    position: [-12.2, 0, -6.5],
    rewardMoney: 25,
    rewardReputation: 4,
    requiredClueId: '',
  },
  {
    id: 'collectible_vintage_coin',
    name: '1968 Vintage Brass Coin',
    description: 'Old square-edged brass coin resting by the South Canal crossing steps.',
    position: [-28.8, 0, 21.8],
    rewardMoney: 35,
    rewardReputation: 5,
    requiredClueId: '',
  },
  {
    id: 'collectible_football_card',
    name: 'Classic Sevens Football Card',
    description: 'Illustrated local Panchayat Sevens matchday card left by the turf bench.',
    position: [36.5, 0, 9.2],
    rewardMoney: 30,
    rewardReputation: 5,
    requiredClueId: '',
  },
  {
    id: 'collectible_phone_charm',
    name: 'Kasavu Retro Phone Lanyard',
    description: 'Woven gold-trim keypad phone accessory dropped along the Vayanashala lane.',
    position: [-11.2, 0, -29.2],
    rewardMoney: 30,
    rewardReputation: 4,
    requiredClueId: '',
  },
];
