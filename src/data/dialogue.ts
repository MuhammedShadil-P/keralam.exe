import type { DialogueNode } from '../types/game';

export const DIALOGUE_NODES: Readonly<Record<string, DialogueNode>> = {
  // 1. Intro before mission is accepted
  kunjuettan_intro_1: {
    id: 'kunjuettan_intro_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Chaya Kada Proprietor & Local Philosopher',
    text: 'Eda mone! Good timing. The 4 PM KSRTC bus is officially "two minutes away" since 2:30, and my knees are refusing overtime today.',
    choices: [
      { label: 'What happened, Kunjuettan?', nextNodeId: 'kunjuettan_intro_2' },
      { label: 'Just grabbing a sulaimani later.', nextNodeId: null },
    ],
  },
  kunjuettan_intro_2: {
    id: 'kunjuettan_intro_2',
    speaker: 'Kunjuettan',
    speakerRole: 'Chaya Kada Proprietor & Local Philosopher',
    text: 'Someone left a very suspiciously heavy parcel on my counter for Menon House. If it contains homemade pickle, I cannot be trusted near it.',
    choices: [
      {
        label: 'I will deliver it to Menon House!',
        nextNodeId: 'kunjuettan_intro_accepted',
        action: 'accept_parcel_mission',
      },
      {
        label: 'Wait, what is inside the parcel?',
        nextNodeId: 'kunjuettan_intro_3',
      },
    ],
  },
  kunjuettan_intro_3: {
    id: 'kunjuettan_intro_3',
    speaker: 'Kunjuettan',
    speakerRole: 'Chaya Kada Proprietor & Local Philosopher',
    text: 'Either mango achar or the Panchayat Wi-Fi router. Either way, Saraswathi Teacher at Menon House wants it before evening news. ₹150 delivery fee, plus village respect!',
    choices: [
      {
        label: 'Deal! I will grab it from the counter.',
        nextNodeId: 'kunjuettan_intro_accepted',
        action: 'accept_parcel_mission',
      },
      { label: 'Give me a minute.', nextNodeId: null },
    ],
  },
  kunjuettan_intro_accepted: {
    id: 'kunjuettan_intro_accepted',
    speaker: 'Kunjuettan',
    speakerRole: 'Chaya Kada Proprietor & Local Philosopher',
    text: 'Adipoli! The parcel is sitting right there on my tea counter. Grab it with [E] and cross the junction to Menon House on the southeast road.',
    choices: [{ label: 'On my way!', nextNodeId: null }],
  },

  // 2. Waiting for player to pick up the parcel
  kunjuettan_waiting_pickup_1: {
    id: 'kunjuettan_waiting_pickup_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Chaya Kada Proprietor & Local Philosopher',
    text: 'Eda, you forgot the actual parcel! Look right on the tea shop counter beside the banana bunch and press [E].',
    choices: [{ label: 'Right, grabbing it now!', nextNodeId: null }],
  },

  // 3. Player is carrying the parcel
  kunjuettan_carrying_parcel_1: {
    id: 'kunjuettan_carrying_parcel_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Chaya Kada Proprietor & Local Philosopher',
    text: 'Careful with that! Do not shake it—if it is glass bottles of gooseberry pickle, the whole junction will smell until Vishu. Menon House is across the road to the southeast.',
    choices: [{ label: 'Got it, handling with VIP care.', nextNodeId: null }],
  },

  // 4. Delivery house completion dialogue
  delivery_house_complete_1: {
    id: 'delivery_house_complete_1',
    speaker: 'Saraswathi Teacher (Verandah)',
    speakerRole: 'Menon House Resident',
    text: 'Ayyo, finally! My brother sent this from Thrissur three days ago. Thank you, mone—here is your ₹150 and a crisp "Good Boy" certificate in the village gossip network.',
    choices: [
      {
        label: 'Happy to help, Teacher!',
        nextNodeId: null,
        action: 'complete_delivery',
      },
    ],
  },

  // 5. Post-delivery banter with Kunjuettan
  kunjuettan_after_delivery_1: {
    id: 'kunjuettan_after_delivery_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Chaya Kada Proprietor & Local Philosopher',
    text: 'Fastest courier service in Palakkad-Thrissur sector! Word is spreading already—you are officially trusted with snacks AND secrets now.',
    choices: [
      { label: 'Any other parcels today?', nextNodeId: 'kunjuettan_after_delivery_2' },
      { label: 'See you around, Kunjuettan!', nextNodeId: null },
    ],
  },
  kunjuettan_after_delivery_2: {
    id: 'kunjuettan_after_delivery_2',
    speaker: 'Kunjuettan',
    speakerRole: 'Chaya Kada Proprietor & Local Philosopher',
    text: 'That is all for this shift, hero. Enjoy the breeze—and if you want to replay the delivery run, you can reset the mission anytime from the [Esc] menu!',
    choices: [{ label: 'Sounds good!', nextNodeId: null }],
  },
};

export const DIALOGUE_ENTRY_POINTS = {
  kunjuettan_intro: 'kunjuettan_intro_1',
  kunjuettan_waiting_pickup: 'kunjuettan_waiting_pickup_1',
  kunjuettan_carrying_parcel: 'kunjuettan_carrying_parcel_1',
  kunjuettan_after_delivery: 'kunjuettan_after_delivery_1',
  delivery_house_complete: 'delivery_house_complete_1',
} as const;
