import type { DialogueNode } from '../types/game';

export const DIALOGUE_NODES: Readonly<Record<string, DialogueNode>> = {
  // ================= KUNJUETTAN (Local Gossip Uncle & Stage 1 Mission) =================
  kunjuettan_intro_1: {
    id: 'kunjuettan_intro_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Local Gossip Uncle • Kavala',
    malayalamText:
      'എടാ മോനേ! നേരത്തെയാണല്ലോ. നാലു മണി കെ.എസ്.ആർ.ടി.സി ബസ് രണ്ടര മുതൽ "ഇപ്പോൾ വരും" എന്ന് പറയുകയാണ്.',
    englishSubtitle:
      'Hey kid! Good timing. The 4 PM KSRTC bus has been "just around the corner" since 2:30, and my knees are refusing overtime.',
    choices: [
      { label: 'What happened, Kunjuettan?', nextNodeId: 'kunjuettan_intro_2' },
      { label: 'Just taking a walk around Kavala.', nextNodeId: null },
    ],
  },
  kunjuettan_intro_2: {
    id: 'kunjuettan_intro_2',
    speaker: 'Kunjuettan',
    speakerRole: 'Local Gossip Uncle • Kavala',
    malayalamText:
      'ചന്ദ്രേട്ടന്റെ കടയുടെ മേശപ്പുറത്ത് മേനോൻ വീട്ടിലേക്കുള്ള ഒരു വലിയ പാഴ്സൽ ഉണ്ട്. ഉള്ളിൽ മാങ്ങാ അച്ചാർ ആണെങ്കിൽ എന്നെ വിശ്വസിക്കാൻ പറ്റില്ല!',
    englishSubtitle:
      'Someone left a heavy parcel on Chandran\'s counter for Menon House. If it contains homemade mango pickle, I cannot be trusted near it.',
    choices: [
      {
        label: 'I will deliver it to Menon House!',
        nextNodeId: 'kunjuettan_intro_accepted',
        action: 'accept_parcel_mission',
      },
      { label: 'Wait, what is inside the parcel?', nextNodeId: 'kunjuettan_intro_3' },
    ],
  },
  kunjuettan_intro_3: {
    id: 'kunjuettan_intro_3',
    speaker: 'Kunjuettan',
    speakerRole: 'Local Gossip Uncle • Kavala',
    malayalamText:
      'അച്ചാറോ അല്ലെങ്കിൽ വായനശാലയുടെ വൈഫൈ റൗട്ടറോ ആകാം. സരസ്വതി ടീച്ചർക്ക് ₹150 കൂലിയും നാട്ടിൽ നല്ല പേരും കിട്ടും!',
    englishSubtitle:
      'Either gooseberry achar or the Vayanashala router. Saraswathi Teacher at Menon House pays ₹150 delivery fee—plus instant village respect!',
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
    speakerRole: 'Local Gossip Uncle • Kavala',
    malayalamText:
      'അടിപൊളി! പഴക്കുലയുടെ അടുത്ത് മേശപ്പുറത്ത് പാഴ്സൽ ഉണ്ട്. [E] അമർത്തി എടുത്തിട്ട് തെക്കുകിഴക്കുള്ള മേനോൻ വീട്ടിൽ കൊടുക്കൂ.',
    englishSubtitle:
      'Adipoli! The parcel is sitting right on the tea shop counter beside the bananas. Grab it with [E] and head southeast to Menon House.',
    choices: [{ label: 'On my way!', nextNodeId: null }],
  },
  kunjuettan_waiting_pickup_1: {
    id: 'kunjuettan_waiting_pickup_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Local Gossip Uncle • Kavala',
    malayalamText: 'എടാ, പാഴ്സൽ മേശപ്പുറത്ത് തന്നെ കിടക്കുന്നു! ചായക്കട കൗണ്ടറിൽ നിന്ന് [E] അമർത്തി എടുക്കൂ.',
    englishSubtitle:
      'Eda, you forgot the actual parcel! Pick it up from Chandran\'s tea counter beside the bananas using [E].',
    choices: [{ label: 'Right, grabbing it now!', nextNodeId: null }],
  },
  kunjuettan_carrying_parcel_1: {
    id: 'kunjuettan_carrying_parcel_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Local Gossip Uncle • Kavala',
    malayalamText:
      'സൂക്ഷിച്ചു കൊണ്ടുപോകണേ! മഴയത്ത് പായലുള്ള വഴിയിൽ മടക്കി കുത്തി ഓടിയാൽ നേരെ തെന്നി വീഴും!',
    englishSubtitle:
      'Handle with care! And if it rains, do NOT madakki-kuthal sprint across green mossy patches—Menon House is just southeast across the junction.',
    choices: [{ label: 'Got it, VIP courier mode.', nextNodeId: null }],
  },
  kunjuettan_after_delivery_1: {
    id: 'kunjuettan_after_delivery_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Local Gossip Uncle • Kavala',
    malayalamText:
      'മിടുക്കൻ! നാട്ടിൽ മുഴുവൻ നിന്റെ പേരാണ് ഇപ്പോൾ സംസാരം. ഇനി നീയാണ് കവലയിലെ ഏറ്റവും വിശ്വസ്തനായ ആളു.',
    englishSubtitle:
      'Brilliant job! Half of Kavala is already praising you—with that respect, people even trust you with snacks and secrets now.',
    choices: [
      { label: 'Any fresh Kavala gossip?', nextNodeId: 'kunjuettan_gossip_alt_1' },
      { label: 'Catch you later, Kunjuettan!', nextNodeId: null },
    ],
  },
  kunjuettan_gossip_alt_1: {
    id: 'kunjuettan_gossip_alt_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Local Gossip Uncle • Kavala',
    malayalamText:
      'ഉണ്ണിയേട്ടൻ രാവിലെ ഏഴു മണിക്ക് എടുത്ത പത്രം ഇതുവരെ തിരിച്ചു കൊടുത്തിട്ടില്ല എന്നാണ് വായനശാലയിലെ പുതിയ വാർത്ത!',
    englishSubtitle:
      'Breaking news from Vayanashala: Unniyettan took today\'s newspaper at 7 AM and still refuses to turn past the crossword.',
    choices: [{ label: 'Classic Unniyettan.', nextNodeId: null }],
  },
  kunjuettan_rain_1: {
    id: 'kunjuettan_rain_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Local Gossip Uncle • Kavala',
    malayalamText: 'ഈ മഴയത്ത് ചൂട് പഴംപൊരിയും കട്ടൻ ചായയും അല്ലാതെ വേറെ എന്ത് സുഖം!',
    englishSubtitle:
      'In this monsoon rain, what greater joy is there than hot pazhampori and black tea under the eaves?',
    choices: [{ label: 'True words, Kunjuettan!', nextNodeId: null }],
  },
  kunjuettan_night_1: {
    id: 'kunjuettan_night_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Local Gossip Uncle • Kavala',
    malayalamText: 'നേരം ഇരുട്ടി മോനേ. ഞാനും വീട്ടിലേക്ക് നടക്കുകയാണ്. നാളെ രാവിലെ ചായക്കടയിൽ കാണാം.',
    englishSubtitle:
      'Getting late, kiddo. I\'m heading back to the residential lane too. See you at morning tea tomorrow!',
    choices: [{ label: 'Goodnight, Kunjuettan!', nextNodeId: null }],
  },

  // ================= CHANDRETTAN (Tea Shop Owner) =================
  chandran_base_1: {
    id: 'chandran_base_1',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'വരൂ മോനേ... ബൈപ്പാസ് തുറന്നതോടെ ബഞ്ചുകൾ കാലിയാണെങ്കിലും നിന്റെ അച്ഛന്റെ മകന് സമോവർ എന്നും ചൂടാണ്.',
    englishSubtitle:
      'Come sit, monu... Since the highway bypass opened, half these benches stay empty—but for Madhavan’s son, my samovar always boils.',
    choices: [
      { label: 'Why are people staying away from Chaya Kada?', nextNodeId: 'chandran_base_2' },
      {
        label: 'Ask about the 1998 Vayanashala incident & your struggle.',
        nextNodeId: 'chandran_witness_1998',
        action: 'record_witness_chandran',
      },
      { label: 'I will bring business back, Chandrettan!', nextNodeId: null },
    ],
  },
  chandran_base_2: {
    id: 'chandran_base_2',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'നഗരത്തിലെ ബേക്കറികളിലേക്ക് എല്ലാവരും പോയി. പിന്നെ 98-ലെ വായനശാലയുടെ പേരിലുള്ള പഴയ സംശയവും ആരും മറന്നിട്ടില്ല.',
    englishSubtitle:
      'Young folks speed to shiny bypass bakeries now. And between you and me—nobody has forgotten the old ’98 Vayanashala whisper against my name either.',
    choices: [
      {
        label: 'Tell me your side of 1998, Chandrettan.',
        nextNodeId: 'chandran_witness_1998',
        action: 'record_witness_chandran',
      },
      { label: 'Maybe after my walk!', nextNodeId: null },
    ],
  },
  chandran_witness_1998: {
    id: 'chandran_witness_1998',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'മഴയിൽ തകർന്ന മേൽക്കൂര കമ്മിറ്റി കൂടാൻ കാത്തുനിൽക്കില്ല മോനേ... അന്നത്തെ വിളി ഇന്നും നാട് തിരിച്ചു പറഞ്ഞിട്ടില്ല.',
    englishSubtitle:
      'All I can say is this: a collapsing roof in July rain cannot wait for a committee meeting. The village remembers everything—yet nobody remembers what actually mattered. Drink a glass of tea on the porch whenever you can; it helps keep these lights on.',
    choices: [{ label: 'Recorded in Story Journal. I will find the full truth.', nextNodeId: null }],
  },
  chandran_rain_1: {
    id: 'chandran_rain_1',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText: 'മഴ പെയ്താൽ പിന്നെ ചായപ്പൊടി തീരാൻ താമസമില്ല! കടയുടെ മുന്നിലെ പായൽ സൂക്ഷിക്കണേ.',
    englishSubtitle:
      'Once rain starts, tea powder vanishes twice as fast! Watch out for wet moss on the road out front.',
    choices: [{ label: 'Thanks for the heads-up!', nextNodeId: null }],
  },
  chandran_rep_high_1: {
    id: 'chandran_rep_high_1',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText: 'ഓ, നമ്മുടെ നാട്ടിലെ മിടുക്കൻ! ഇനി നിനക്ക് ചായയിൽ ഏലക്കായ കൂടുതൽ ഇടാം കേട്ടോ!',
    englishSubtitle:
      'Ah, our town\'s trusted courier hero! From now on you get extra cardamom in every glass.',
    choices: [
      {
        label: 'Ask Chandrettan about 1998 & how the tea shop is holding up.',
        nextNodeId: 'chandran_witness_1998',
        action: 'record_witness_chandran',
      },
      { label: 'VIP treatment! Thank you, Chandrettan.', nextNodeId: null },
    ],
  },
  chandran_night_1: {
    id: 'chandran_night_1',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText: 'രാത്രിയായാലും സമോവർ ചൂടോടെ തന്നെ ഉണ്ട്. വിളക്കുകളുടെ വെളിച്ചത്തിൽ കവല കാണാൻ നല്ല രസമല്ലേ?',
    englishSubtitle:
      'Even after dusk, the samovar stays warm. Kavala looks peaceful under the street lamps, doesn\'t it?',
    choices: [{ label: 'Sure does!', nextNodeId: null }],
  },

  // ================= TURBO SAJI (Auto Driver) =================
  saji_base_1: {
    id: 'saji_base_1',
    speaker: 'Turbo Saji',
    speakerRole: 'Kavala Auto Driver',
    malayalamText: 'എടാ, എങ്ങോട്ടാ? റെയിൽവേ സ്റ്റേഷൻ വരെ പോയാൽ വിമാനം പോലെ പറത്താം—മീറ്റർ ചോദിക്കരുത്!',
    englishSubtitle:
      'Boss, need a lift? I can fly you anywhere like an airplane—just don\'t mention the meter!',
    choices: [
      { label: 'Why do they call you Turbo Saji?', nextNodeId: 'saji_base_2' },
      {
        label: 'Did you see anything that stormy ’98 Vayanashala night?',
        nextNodeId: 'saji_witness_1998',
        action: 'record_witness_saji',
      },
      { label: 'I\'m walking today, Saji chetta.', nextNodeId: null },
    ],
  },
  saji_witness_1998: {
    id: 'saji_witness_1998',
    speaker: 'Turbo Saji',
    speakerRole: 'Kavala Auto Driver',
    malayalamText:
      'മിന്നൽ വെളിച്ചത്തിൽ രണ്ട് പേർ മണ്ണെണ്ണ വിളക്കുമായി തവിട്ടു കവറുമായി ഓടുന്നത് ഞാൻ കണ്ടു! പഞ്ചായത്ത് തെരഞ്ഞെടുപ്പ് കാശാണെന്നാണ് ഞാൻ വിചാരിച്ചത്!',
    englishSubtitle:
      'Swear on my spare tire! During the ’98 monsoon blackout I saw two soaked figures sprint past Menon Lane carrying a brown envelope and a hurricane lamp! Whole Kavala figured it was midnight election cash!',
    choices: [{ label: 'Interesting version, Saji chetta—saved to Journal.', nextNodeId: null }],
  },
  saji_base_2: {
    id: 'saji_base_2',
    speaker: 'Turbo Saji',
    speakerRole: 'Kavala Auto Driver',
    malayalamText: 'കുഴി കണ്ടാൽ ബ്രേക്ക് ചവിട്ടാറില്ല, ജമ്പ് ചെയ്ത് പറക്കും! അത് കണ്ടാണ് നാട്ടുകാർ പേരിട്ടത്.',
    englishSubtitle:
      'I never brake for potholes—I launch over them! That\'s how Kavala gave me the title.',
    choices: [{ label: 'Remind me to hold onto the roof!', nextNodeId: null }],
  },
  saji_rain_1: {
    id: 'saji_rain_1',
    speaker: 'Turbo Saji',
    speakerRole: 'Kavala Auto Driver',
    malayalamText: 'മഴയത്ത് ഓട്ടോ ഓടിക്കാൻ നല്ല രസമാണ്, പക്ഷെ വൈപ്പർ ഇപ്പോഴും പണിമുടക്കിലാണ്!',
    englishSubtitle:
      'Monsoon driving is pure cinema—except my windshield wiper has been on strike since Tuesday!',
    choices: [{ label: 'Drive safe in the monsoon!', nextNodeId: null }],
  },
  saji_rep_high_1: {
    id: 'saji_rep_high_1',
    speaker: 'Turbo Saji',
    speakerRole: 'Kavala Auto Driver',
    malayalamText: 'നിന്നെപ്പോലെ മിടുക്കന്മാർക്ക് സജിയുടെ ഓട്ടോയിൽ എന്നും ഫ്രണ്ട് സീറ്റ് ഫ്രീയാണ്!',
    englishSubtitle:
      'Respect! For someone with your town reputation, Saji\'s front corner seat is always reserved.',
    choices: [
      {
        label: 'Did you really see something on that stormy ’98 night?',
        nextNodeId: 'saji_witness_1998',
        action: 'record_witness_saji',
      },
      { label: 'Appreciate it, Turbo!', nextNodeId: null },
    ],
  },
  saji_night_1: {
    id: 'saji_night_1',
    speaker: 'Turbo Saji',
    speakerRole: 'Kavala Auto Driver',
    malayalamText: 'ഇന്നത്തെ ട്രിപ്പ് കഴിഞ്ഞു. ഇനി വീട്ടിൽ പോയി നല്ല പൊറോട്ടയും ബീഫും കഴിക്കണം.',
    englishSubtitle:
      'Last trip done for the night. Time to park and hunt down hot porotta!',
    choices: [{ label: 'Enjoy dinner, Saji chetta!', nextNodeId: null }],
  },

  // ================= ROSHITH (Football Player) =================
  roshith_base_1: {
    id: 'roshith_base_1',
    speaker: 'Roshith',
    speakerRole: 'Panchayat Sevens Striker',
    malayalamText: 'മച്ചാനേ! വൈകുന്നേരം സെവൻസ് കളി ഉണ്ട്. ഗോൾകീപ്പറായി നിൽക്കാൻ ആളില്ല, വരുന്നോ?',
    englishSubtitle:
      'Bro! Panchayat Sevens match is on later. Our goalkeeper vanished to Gulf—wanna fill in?',
    choices: [
      { label: 'How good is the Panchayat squad?', nextNodeId: 'roshith_base_2' },
      {
        label: 'I\'m famous in town now—put me at striker!',
        nextNodeId: 'roshith_base_2',
        condition: { minReputation: 10 },
      },
      { label: 'Maybe after errands!', nextNodeId: null },
    ],
  },
  roshith_base_2: {
    id: 'roshith_base_2',
    speaker: 'Roshith',
    speakerRole: 'Panchayat Sevens Striker',
    malayalamText: 'പന്ത് തോട്ടിൽ വീഴാതെ കളിച്ചാൽ നമ്മൾ തന്നെയാണ് ഈ ജില്ലയിലെ ചാമ്പ്യന്മാർ!',
    englishSubtitle:
      'As long as nobody blasts the ball into the west canal, we\'re basically district champions!',
    choices: [{ label: 'Keep it inside the chalk lines!', nextNodeId: null }],
  },
  roshith_rain_1: {
    id: 'roshith_rain_1',
    speaker: 'Roshith',
    speakerRole: 'Panchayat Sevens Striker',
    malayalamText: 'മഴ പെയ്താൽ പിന്നെ സ്ലൈഡിങ് ടാക്കിൾ ഒക്കെ വേറെ ലെവലാണ്! ചെളിയിൽ കളിക്കാൻ റെഡിയാണോ?',
    englishSubtitle:
      'Rain makes sliding tackles ten times more dramatic! Muddy Kerala football is unbeatable.',
    choices: [{ label: 'Watch out for cramps!', nextNodeId: null }],
  },
  roshith_night_1: {
    id: 'roshith_night_1',
    speaker: 'Roshith',
    speakerRole: 'Panchayat Sevens Striker',
    malayalamText: 'കളി കഴിഞ്ഞാൽ പിന്നെ ചന്ദ്രേട്ടന്റെ കടയിൽ വന്ന് ചായ കുടിച്ചാലേ ക്ഷീണം മാറൂ.',
    englishSubtitle:
      'After match practice, only Chandrettan\'s strong tea at night restores my stamina.',
    choices: [{ label: 'Well earned!', nextNodeId: null }],
  },

  // ================= UNNIYETTAN (Vayanashala Carrom Champion) =================
  unni_base_1: {
    id: 'unni_base_1',
    speaker: 'Unniyettan',
    speakerRole: 'Vayanashala Carrom Champion',
    malayalamText: 'ശബ്ദം ഉണ്ടാക്കരുത് മോനേ. റീഡിംഗ് റൂമിൽ പത്രവായനയും ക്യാരംസ് സ്ട്രാറ്റജിയും ഒരുമിച്ചാണ് നടക്കുന്നത്.',
    englishSubtitle:
      'Lower your voice, youngster. Serious newspaper reading and championship carrom geometry are happening here.',
    choices: [
      { label: 'Still undefeated on the carrom board?', nextNodeId: 'unni_base_2' },
      {
        label: 'Why is the upper Vayanashala locked since 1998?',
        nextNodeId: 'unni_witness_1998',
        action: 'record_witness_unni',
      },
      { label: 'Respecting library silence!', nextNodeId: null },
    ],
  },
  unni_witness_1998: {
    id: 'unni_witness_1998',
    speaker: 'Unniyettan',
    speakerRole: 'Vayanashala Carrom Champion',
    malayalamText:
      'ചന്ദ്രനും നിന്റെ അച്ഛൻ മാധവനും കൂടി ഒരു വാക്ക് പറയാതെ ആ ₹4,200 മാറ്റിവെച്ചു! സത്യസന്ധത ഇല്ലാത്തവരുടെ അടുത്ത് ഞാൻ വാതിൽ തുറക്കില്ല.',
    englishSubtitle:
      'Your father Madhavan and Chandran quietly took ₹4,200 from my Vayanashala renovation tin on a flooded Tuesday without even signing a voucher! So I turned the brass key and never reopened it.',
    choices: [{ label: 'That doesn’t sound like Appan... Logged in Journal.', nextNodeId: null }],
  },
  unni_base_2: {
    id: 'unni_base_2',
    speaker: 'Unniyettan',
    speakerRole: 'Vayanashala Carrom Champion',
    malayalamText: '1998 മുതൽ ക്വീൻ പോക്കറ്റ് അടിച്ചാൽ ഉണ്ണിയേട്ടൻ തന്നെ! പൗഡർ കുറച്ച് കൂടുതൽ ഇട്ടാൽ മതി.',
    englishSubtitle:
      'Undefeated queen-pocket specialist since 1998. All you need is geometry and excessive boric powder.',
    choices: [{ label: 'Legend of Vayanashala!', nextNodeId: null }],
  },
  unni_rep_high_1: {
    id: 'unni_rep_high_1',
    speaker: 'Unniyettan',
    speakerRole: 'Vayanashala Carrom Champion',
    malayalamText: 'നല്ല പേരുള്ള കുട്ടിയാണ് നീ. വേണമെങ്കിൽ നിനക്ക് ഇന്നത്തെ പത്രത്തിന്റെ അവസാന പേജ് വായിക്കാൻ തരാം!',
    englishSubtitle:
      'Since everyone speaks highly of you, I might actually let you borrow the sports page of today\'s newspaper!',
    choices: [
      {
        label: 'Ask Unniyettan why Vayanashala stayed locked since 1998.',
        nextNodeId: 'unni_witness_1998',
        action: 'record_witness_unni',
      },
      { label: 'An historic honor, Unniyettan!', nextNodeId: null },
    ],
  },
  unni_night_1: {
    id: 'unni_night_1',
    speaker: 'Unniyettan',
    speakerRole: 'Vayanashala Carrom Champion',
    malayalamText: 'വായനശാല പൂട്ടി. ഇനി ചായക്കടയിൽ പോയി നാളത്തെ കളി ചർച്ച ചെയ്യണം.',
    englishSubtitle:
      'Reading room is locked for the night. Time to debate world affairs over tea.',
    choices: [{ label: 'Have a great evening!', nextNodeId: null }],
  },

  // ================= KUTTAPPAN (Panchayat Worker) =================
  kuttappan_base_1: {
    id: 'kuttappan_base_1',
    speaker: 'Kuttappan',
    speakerRole: 'Panchayat Road & Canal Worker',
    malayalamText: 'നോക്കൂ, പാലം മുതൽ കവല വരെ എല്ലാം ക്ലിപ്പ്ബോർഡിൽ എഴുതിയിട്ടുണ്ട്. ഓട വൃത്തിയാക്കൽ പുരോഗമിക്കുന്നു!',
    englishSubtitle:
      'Look at this clipboard—every bridge plank and roadside drain in Kavala is officially logged!',
    choices: [
      { label: 'Working hard, Kuttappan chetta!', nextNodeId: 'kuttappan_base_2' },
      {
        label: 'What does your ’98 Panchayat log say about Vayanashala?',
        nextNodeId: 'kuttappan_witness_1998',
        action: 'record_witness_kuttappan',
      },
      { label: 'Carry on with the inspection.', nextNodeId: null },
    ],
  },
  kuttappan_witness_1998: {
    id: 'kuttappan_witness_1998',
    speaker: 'Kuttappan',
    speakerRole: 'Panchayat Road & Canal Worker',
    malayalamText:
      'എന്റെ ക്ലിപ്പ്ബോർഡിൽ കവല റോഡിന് കേടില്ലെന്ന് എഴുതിയിട്ടുണ്ടായിരുന്നു—പക്ഷേ വായനശാല മേൽക്കൂര ഇന്നും ചോരുന്നു! ആ പണം എവിടെ പോയി?',
    englishSubtitle:
      'Look at my ’98 flood register—zero culvert repairs were ever billed on Kavala Road, yet the Reading Room roof still leaked! Everyone says the money vanished upward into thin air.',
    choices: [{ label: 'Another conflicting memory... Noted in Journal.', nextNodeId: null }],
  },
  kuttappan_base_2: {
    id: 'kuttappan_base_2',
    speaker: 'Kuttappan',
    speakerRole: 'Panchayat Road & Canal Worker',
    malayalamText: 'കനാലിലെ കൊക്കുകൾ പോലും എന്നെക്കാൾ വേഗത്തിലാണ് ജോലി തീർക്കുന്നത് എന്ന് നാട്ടുകാർ കളിയാക്കും.',
    englishSubtitle:
      'People joke the egrets by the canal work faster than the Panchayat file desk—but slow and steady wins!',
    choices: [{ label: 'Keep up the good work!', nextNodeId: null }],
  },
  kuttappan_rain_1: {
    id: 'kuttappan_rain_1',
    speaker: 'Kuttappan',
    speakerRole: 'Panchayat Road & Canal Worker',
    malayalamText: 'മഴയിൽ വെട്ടുകല്ലിലെ പായൽ വളരെ വഴുവഴുപ്പാണ്! പതുക്കെ നടക്കൂ, അല്ലെങ്കിൽ ക്ലിപ്പ്ബോർഡിൽ "തെന്നി വീണു" എന്ന് എഴുതേണ്ടി വരും!',
    englishSubtitle:
      'Red laterite moss turns slick as oil in rain! Walk carefully or I have to log a slip incident on my clipboard!',
    choices: [{ label: 'Good warning, thanks!', nextNodeId: null }],
  },
  kuttappan_night_1: {
    id: 'kuttappan_night_1',
    speaker: 'Kuttappan',
    speakerRole: 'Panchayat Road & Canal Worker',
    malayalamText: 'ഇന്നത്തെ ഡ്യൂട്ടി കഴിഞ്ഞു. ലക്ഷ്മി നിവാസിന്റെ മുന്നിൽ എത്തിയിട്ട് വേണം വിശ്രമിക്കാൻ.',
    englishSubtitle:
      'Shift finished. Heading home near Lakshmi Nivas to rest my feet.',
    choices: [{ label: 'Rest well, Kuttappan chetta!', nextNodeId: null }],
  },

  // ================= SARASWATHI TEACHER (Neighbour & Parcel Recipient) =================
  delivery_house_complete_1: {
    id: 'delivery_house_complete_1',
    speaker: 'Saraswathi Teacher',
    speakerRole: 'Menon House Neighbour',
    malayalamText: 'അയ്യോ, ഒടുവിൽ എത്തിയല്ലോ! തൃശ്ശൂരിൽ നിന്ന് അനിയൻ അയച്ച പാഴ്സലാണ്. ഇതാ ₹150-ഉം നാട്ടിലെ നല്ല പേരും!',
    englishSubtitle:
      'Ayyo, finally! My brother sent this from Thrissur three days ago. Here is your ₹150 and a glowing recommendation across the whole town!',
    choices: [
      {
        label: 'Happy to help, Teacher!',
        nextNodeId: null,
        action: 'complete_delivery',
      },
    ],
  },
  saraswathi_base_1: {
    id: 'saraswathi_base_1',
    speaker: 'Saraswathi Teacher',
    speakerRole: 'Menon House Neighbour',
    malayalamText: 'മോനേ, പഠിത്തമൊക്കെ എങ്ങനെയുണ്ട്? കവലയിൽ വെറുതെ നടക്കാതെ വായനശാലയിലും ഒന്ന് കയറണം കേട്ടോ.',
    englishSubtitle:
      'How are things going, dear? Don\'t just roam Kavala Junction—drop by Vayanashala Reading Room too!',
    choices: [
      { label: 'I was just heading that way, Teacher.', nextNodeId: 'saraswathi_base_2' },
      {
        label: 'Teacher, what do you remember from the ’98 floods?',
        nextNodeId: 'saraswathi_witness_1998',
        action: 'record_witness_saraswathi',
      },
      { label: 'Will definitely visit!', nextNodeId: null },
    ],
  },
  saraswathi_witness_1998: {
    id: 'saraswathi_witness_1998',
    speaker: 'Saraswathi Teacher',
    speakerRole: 'Menon House Neighbour',
    malayalamText:
      'പ്രളയരാത്രിയിൽ തകർന്ന മേൽക്കൂര നേരം വെളുത്തപ്പോൾ ആരോ ശരിയാക്കി തന്നിരുന്നു... ആരാണെന്ന് ഇന്നും അറിയില്ല.',
    englishSubtitle:
      'During the July ’98 storm, half my roof collapsed over my pupils’ books—yet at dawn, carpenters arrived paid in full by an anonymous donor! Your father Madhavan smiled and said "Vellimala looks after its teachers."',
    choices: [{ label: 'Appan and Chandrettan... Recorded in Story Journal.', nextNodeId: null }],
  },
  saraswathi_base_2: {
    id: 'saraswathi_base_2',
    speaker: 'Saraswathi Teacher',
    speakerRole: 'Menon House Neighbour',
    malayalamText: 'മഴക്കാലത്ത് ചെടികളും തോട്ടിലെ വെള്ളവും കാണാൻ എന്ത് ഭംഗിയാണ്. പക്ഷെ ചെളിയിൽ വീഴാതെ സൂക്ഷിക്കണം.',
    englishSubtitle:
      'The greenery around our streets looks lovely, though you boys never watch where you step.',
    choices: [{ label: 'I will be careful, Teacher.', nextNodeId: null }],
  },
  saraswathi_after_1: {
    id: 'saraswathi_after_1',
    speaker: 'Saraswathi Teacher',
    speakerRole: 'Menon House Neighbour',
    malayalamText: 'നീ കൊണ്ടുവന്ന പാഴ്സലിലെ മാങ്ങാ അച്ചാർ ഒന്നാംതരം! ഇനി എന്തെങ്കിലും സഹായം വേണമെങ്കിൽ നിന്നോട് തന്നെ പറയാം.',
    englishSubtitle:
      'That mango pickle you delivered was top class! You\'ve earned everyone\'s trust in Residential Streets.',
    choices: [
      {
        label: 'Teacher, how did your roof get fixed in the ’98 monsoon?',
        nextNodeId: 'saraswathi_witness_1998',
        action: 'record_witness_saraswathi',
      },
      { label: 'Anytime, Teacher!', nextNodeId: null },
    ],
  },

  // ================= BABU CHETTAN (Shopkeeper) =================
  babu_base_1: {
    id: 'babu_base_1',
    speaker: 'Babu Chettan',
    speakerRole: 'Chanthapadi Market Shopkeeper',
    malayalamText: 'നാടൻ നേന്ത്രപ്പഴം, കുരുമുളക്, മൺകലം—എല്ലാം ഫ്രഷ്! മാർക്കറ്റിലേക്ക് സ്വാഗതം.',
    englishSubtitle:
      'Fresh local Nendran bananas, Tellicherry pepper, clay pots—everything fresh! Welcome to Chanthapadi Market!',
    choices: [
      { label: 'How are market prices today?', nextNodeId: 'babu_base_2' },
      {
        label: 'People say Chanthapadi knows what happened to ’98 Vayanashala...',
        nextNodeId: 'babu_witness_1998',
        action: 'record_witness_babu',
      },
      { label: 'Just browsing, Babu chetta.', nextNodeId: null },
    ],
  },
  babu_witness_1998: {
    id: 'babu_witness_1998',
    speaker: 'Babu Chettan',
    speakerRole: 'Chanthapadi Market Shopkeeper',
    malayalamText:
      'അന്ന് അർദ്ധരാത്രി നനഞ്ഞ നോട്ടുകളുമായി ആരോ മില്ലിൽ നിന്ന് പ്ലാവ് തടി വാങ്ങിയെന്ന് ചന്തയിൽ പാട്ടായിരുന്നു!',
    englishSubtitle:
      'Between you and me, the spice bazaar swore Chandran bought jackfruit timber at midnight in ’98 with soaked committee notes to build a new tea shed—though his shop still looks half-broken today!',
    choices: [{ label: 'Market rumors never match reality... Logged in Journal.', nextNodeId: null }],
  },
  babu_base_2: {
    id: 'babu_base_2',
    speaker: 'Babu Chettan',
    speakerRole: 'Chanthapadi Market Shopkeeper',
    malayalamText: 'ഓ, നഗരത്തിലെ സൂപ്പർമാർക്കറ്റിനേക്കാൾ പകുതി വില! പക്ഷെ പറ്റുപുസ്തകം മാത്രം തുറക്കാൻ പറയരുത്.',
    englishSubtitle:
      'Half the city price! Just don\'t ask me to open the credit notebook today.',
    choices: [{ label: 'Cash only, got it!', nextNodeId: null }],
  },
  babu_rep_high_1: {
    id: 'babu_rep_high_1',
    speaker: 'Babu Chettan',
    speakerRole: 'Chanthapadi Market Shopkeeper',
    malayalamText: 'നീയാണല്ലോ നമ്മുടെ വിശ്വസ്തൻ! അടുത്ത തവണ നല്ല പഴക്കുല ഡിസ്കൗണ്ടിൽ തരാം കേട്ടോ.',
    englishSubtitle:
      'Word travels fast—since you\'re trusted around town, I\'ll give you the best banana bunch at special local rate!',
    choices: [
      {
        label: 'What did market folks say happened to ’98 Vayanashala?',
        nextNodeId: 'babu_witness_1998',
        action: 'record_witness_babu',
      },
      { label: 'Thank you, Babu chetta!', nextNodeId: null },
    ],
  },
  babu_night_1: {
    id: 'babu_night_1',
    speaker: 'Babu Chettan',
    speakerRole: 'Chanthapadi Market Shopkeeper',
    malayalamText: 'കടയടച്ച് വർഗീസ് വില്ലയുടെ അടുത്തേക്ക് പോവുകയാണ്. രാത്രി സുരക്ഷിതമായി നടക്കൂ.',
    englishSubtitle:
      'Shuttering the stalls and walking home toward Varghese Villa. Stay safe tonight!',
    choices: [{ label: 'Goodnight!', nextNodeId: null }],
  },

  // ================= MEERA (College Student) =================
  meera_base_1: {
    id: 'meera_base_1',
    speaker: 'Meera',
    speakerRole: 'College Student • KSRTC Commuter',
    malayalamText: 'ബസ് കാത്തുനിന്ന് എന്റെ രണ്ട് നോവൽ വായിച്ചു തീർന്നു. കെ.എസ്.ആർ.ടി.സിക്ക് മാത്രം ഒരു തിരക്കുമില്ല!',
    englishSubtitle:
      'I finished reading two entire novels waiting at this bus stop. Only KSRTC has zero hurry!',
    choices: [
      { label: 'Why not read inside Vayanashala?', nextNodeId: 'meera_base_2' },
      { label: 'Hope the bus shows up soon!', nextNodeId: null },
    ],
  },
  meera_base_2: {
    id: 'meera_base_2',
    speaker: 'Meera',
    speakerRole: 'College Student • KSRTC Commuter',
    malayalamText: 'അവിടെ ചെന്നാൽ ഉണ്ണിയേട്ടൻ ക്യാരംസ് ബോർഡിനെപ്പറ്റി ക്ലാസ് എടുക്കും! എന്നാലും നല്ല പുസ്തകങ്ങളുണ്ട്.',
    englishSubtitle:
      'Every time I visit Vayanashala, Unniyettan lectures on carrom angles! Still, their Malayalam novel shelf is great.',
    choices: [{ label: 'At least you stay entertained!', nextNodeId: null }],
  },
  meera_rain_1: {
    id: 'meera_rain_1',
    speaker: 'Meera',
    speakerRole: 'College Student • KSRTC Commuter',
    malayalamText: 'മഴ പെയ്താൽ ബസ് വരാൻ പിന്നെയും വൈകും—പിന്നെ മഴ ആസ്വദിക്കുക തന്നെ!',
    englishSubtitle:
      'Rain means the bus will be extra late—might as well enjoy the monsoon breeze across Kavala!',
    choices: [{ label: 'True Kerala commuter spirit!', nextNodeId: null }],
  },
  meera_night_1: {
    id: 'meera_night_1',
    speaker: 'Meera',
    speakerRole: 'College Student • KSRTC Commuter',
    malayalamText: 'ബസ് വരാൻ കാത്തുനിൽക്കാതെ നടന്ന് വീട്ടിലേക്ക് പോവുകയാണ്. നാളെ കോളേജിൽ കാണാം!',
    englishSubtitle:
      'Gave up on the late bus and walked back to the residential lane. Tomorrow\'s another commute!',
    choices: [{ label: 'Goodnight, Meera!', nextNodeId: null }],
  },

  // ================= APPU (Local Club Member) =================
  appu_base_1: {
    id: 'appu_base_1',
    speaker: 'Appu',
    speakerRole: 'Navodaya Club Member • Festival Ground',
    malayalamText: 'ഉത്സവ പറമ്പിൽ തോരണവും ചെണ്ടമേളവും ഒക്കെ റെഡിയാണ്! വൈകുന്നേരം വിളക്ക് കത്തിക്കുമ്പോൾ പൊളിക്കും!',
    englishSubtitle:
      'Festival bunting and Chenda drums are all set at Utsava Ground! When the Nilavilakku lights up at dusk, it\'ll be epic!',
    choices: [
      { label: 'What events is the club planning?', nextNodeId: 'appu_base_2' },
      { label: 'Looks great already, Appu!', nextNodeId: null },
    ],
  },
  appu_base_2: {
    id: 'appu_base_2',
    speaker: 'Appu',
    speakerRole: 'Navodaya Club Member • Festival Ground',
    malayalamText: 'ചെണ്ടമേളം, ഫുട്ബോൾ ടൂർണമെന്റ്, പിന്നെ ചായക്കടയിൽ ഫ്രീ പഴംപൊരി—ക്ലബ് സെക്രട്ടറി ആയാൽ ഇങ്ങനെയാണ്!',
    englishSubtitle:
      'Chenda drums, a Sevens football cup, and hopefully free pazhampori—Navodaya Club never thinks small!',
    choices: [{ label: 'Count me in!', nextNodeId: null }],
  },
  appu_rep_high_1: {
    id: 'appu_rep_high_1',
    speaker: 'Appu',
    speakerRole: 'Navodaya Club Member • Festival Ground',
    malayalamText: 'എടാ ഹീറോ! നവോദയ ക്ലബ്ബിന്റെ അടുത്ത ഓണാഘോഷ കമ്മിറ്റിയിൽ നിന്നെ വൈസ് പ്രസിഡന്റാക്കാം!',
    englishSubtitle:
      'Hey hero! With your town respect, Navodaya Club wants you on the festival organizing committee!',
    choices: [{ label: 'Honored, Secretary Appu!', nextNodeId: null }],
  },
  appu_night_1: {
    id: 'appu_night_1',
    speaker: 'Appu',
    speakerRole: 'Navodaya Club Member • Festival Ground',
    malayalamText: 'നിലവിളക്കിന്റെ വെളിച്ചത്തിൽ ഉത്സവ പറമ്പ് കാണാൻ എന്ത് ചന്തമാണ്! കൂട്ടുകാരെല്ലാം ഇങ്ങോട്ടേ വരും.',
    englishSubtitle:
      'Look how warm the Nilavilakku glows against the festival bulbs! Half the club gathers right here at night.',
    choices: [{ label: 'Best spot in town!', nextNodeId: null }],
  },

  // ================= HIGH GOSSIP REACTIONS & DAMAGE CONTROL =================
  gossip_high_kunjuettan_1: {
    id: 'gossip_high_kunjuettan_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Local Gossip Uncle • Kavala',
    malayalamText:
      'എടാ മോനേ! കവല മുഴുവൻ നിന്നെപ്പറ്റി സംസാരമാണ്—പഞ്ചായത്ത് മൈക്ക് പൊട്ടിച്ചതും നീയല്ലേ എന്നാണ് അടക്കം പറച്ചിൽ!',
    englishSubtitle:
      'Kiddo! Gossip around Kavala is blazing hot—people are even whispering that YOU broke the Kavala Junction loudspeaker!',
    choices: [
      { label: 'That wasn\'t me! I will inspect the Kavala pole.', nextNodeId: null },
    ],
  },
  gossip_high_chandran_1: {
    id: 'gossip_high_chandran_1',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'സൂക്ഷിക്കണം മോനേ, കവലയിലെ ഗോസിപ്പ് മീറ്റർ ചൂടാണ്! ബഞ്ചിൽ ചായ കുടിച്ചവരുടെ ചെവി മുഴുവൻ നിന്നിലേക്കാണ്.',
    englishSubtitle:
      'Careful, kiddo—the Chaya Kada gossip meter is boiling! Everyone on the bench is talking about you.',
    choices: [{ label: 'I will clear up the rumors soon!', nextNodeId: null }],
  },
  gossip_high_saji_1: {
    id: 'gossip_high_saji_1',
    speaker: 'Turbo Saji',
    speakerRole: 'Kavala Auto Driver',
    malayalamText:
      'കവലയിലെ ലൗഡ്‌സ്പീക്കർ മിണ്ടാതായതിന് നിന്റെ പേരാണ് പാട്ടായിരിക്കുന്നത്! സത്യം കണ്ടുപിടിക്കൂ മച്ചാനേ.',
    englishSubtitle:
      'Even my passengers are blaming you for the silent junction loudspeaker! Find the real culprit fast!',
    choices: [{ label: 'Heading to inspect the Kavala pole!', nextNodeId: null }],
  },
  damage_control_prove_1: {
    id: 'damage_control_prove_1',
    speaker: 'Kuttappan',
    speakerRole: 'Panchayat Road & Canal Worker',
    malayalamText:
      'എന്താ? കാക്കത്തൂവലും പൊട്ടിയ വയറും കണ്ടെന്നോ? അയ്യോ, അപ്പോൾ ആ പഞ്ചായത്ത് മൈക്ക് പൊട്ടിച്ചത് ഒരു വിരുതൻ കാക്കയാണല്ലേ!',
    englishSubtitle:
      'Wait—crow feathers AND a snapped wire on the Kavala pole?! Then that mischievous crow broke the Panchayat loudspeaker—NOT you!',
    choices: [
      {
        label: 'Show the evidence and clear my name!',
        nextNodeId: 'damage_control_cleared_1',
        action: 'complete_damage_control',
      },
    ],
  },
  damage_control_cleared_1: {
    id: 'damage_control_cleared_1',
    speaker: 'Kuttappan',
    speakerRole: 'Panchayat Road & Canal Worker',
    malayalamText:
      'ഞാൻ ഇപ്പോൾ തന്നെ ചായക്കട ബോർഡിലും കവലയിലും സത്യം അറിയിക്കാം! നിന്റെ നല്ല പേരും മാന്യതയും തിരികെ കിട്ടി!',
    englishSubtitle:
      'I will update the Panchayat log and clear your name at Chandran\'s Tea Shop! Town gossip has cooled down and your Respect is restored!',
    choices: [{ label: 'Thank you, Kuttappan chetta!', nextNodeId: null }],
  },

  // ================= FAME & HIGH-RESPECT REACTIONS =================
  saji_mistaken_footballer_1: {
    id: 'saji_mistaken_footballer_1',
    speaker: 'Turbo Saji',
    speakerRole: 'Kavala Auto Driver',
    malayalamText:
      'സാറേ!! നിങ്ങൾ എറണാകുളം സെവൻസ് താരം "കവല സിദാൻ ഷാജി" അല്ലേ?! ദയവായി എന്റെ ചായ ഗ്ലാസ്സിൽ ഒരു ഓട്ടോഗ്രാഫ് തരൂ!',
    englishSubtitle:
      'SIR!! Wait—aren\'t you "Kavala Zidane Shaji" from the Ernakulam District Sevens finals?! Half the market thinks a pro striker just moved here!',
    choices: [
      { label: 'Haha, just delivering parcels around town, Saji chetta!', nextNodeId: null },
      {
        label: 'Actually, did you see something on that stormy ’98 night?',
        nextNodeId: 'saji_witness_1998',
        action: 'record_witness_saji',
      },
      { label: 'Keep practicing those bicycle kicks!', nextNodeId: 'roshith_fame_1' },
    ],
  },
  roshith_fame_1: {
    id: 'roshith_fame_1',
    speaker: 'Roshith',
    speakerRole: 'Panchayat Sevens Striker',
    malayalamText:
      'അയ്യോ പറമ്പ് മെസ്സി! നിന്റെ ഫെയിം കണ്ട് ഇപ്പോൾ ചായക്കടയിലെ കുട്ടികൾ പോലും ഓട്ടോഗ്രാഫ് ചോദിക്കുന്നുണ്ട്!',
    englishSubtitle:
      'Hey Parambu Messi! Your Fame is so huge across Kavala that even the tea-shop kids are asking for goal tips!',
    choices: [{ label: 'See you on the pitch!', nextNodeId: null }],
  },
  appu_fame_1: {
    id: 'appu_fame_1',
    speaker: 'Appu',
    speakerRole: 'Navodaya Club Member • Festival Ground',
    malayalamText:
      'മച്ചാനേ, ഉത്സവ പറമ്പിലെ സ്റ്റാർ ആയല്ലോ നീ! അടുത്ത പോസ്റ്ററിൽ നിന്റെ പടവും വയ്ക്കാം!',
    englishSubtitle:
      'Bro, you\'re the celebrity of Utsava Festival Ground now! Navodaya Club wants your face on the next festival poster!',
    choices: [{ label: 'Keep the drums rolling, Appu!', nextNodeId: null }],
  },

  // ================= KSRTC BUS WET SPLASH & POWER-CUT REACTIONS =================
  wet_reaction_kunjuettan_1: {
    id: 'wet_reaction_kunjuettan_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Local Gossip Uncle • Kavala',
    malayalamText:
      'അയ്യോ മോനേ! കെ.എസ്.ആർ.ടി.സി ആനവണ്ടി കുഴിയിലെ വെള്ളം മുഴുവൻ നിന്റെ മുണ്ടിൽ അഭിഷേകം ചെയ്തല്ലേ!',
    englishSubtitle:
      'Ayyo kiddo! Did the KSRTC Fast Passenger just give your mundu a free mud-puddle abhishekam?!',
    choices: [{ label: 'The driver aimed right for that puddle!', nextNodeId: null }],
  },
  wet_reaction_meera_1: {
    id: 'wet_reaction_meera_1',
    speaker: 'Meera',
    speakerRole: 'College Student • KSRTC Commuter',
    malayalamText:
      'ഹഹ, ബസ് വന്നത് കണ്ടപ്പോൾ ഇത്രയും അടുത്ത് നിന്ന് സ്വീകരിക്കാൻ ആരും പറഞ്ഞില്ലല്ലോ! മുണ്ടൊക്കെ നനഞ്ഞല്ലോ!',
    englishSubtitle:
      'Haha, you didn\'t have to greet the KSRTC bus from inside the puddle! At least your shirt got a wash!',
    choices: [{ label: 'Next time I\'ll stand behind the shelter!', nextNodeId: null }],
  },
  wet_reaction_chandran_1: {
    id: 'wet_reaction_chandran_1',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'നനഞ്ഞു കുതിർന്നല്ലോ മോനേ! ഒരു ചൂട് കട്ടൻ കുടിച്ചാൽ തണുപ്പ് മാറും—ബസ് ഡ്രൈവറെ ഞാൻ ശാസിക്കാം!',
    englishSubtitle:
      'Soaked head to toe! Grab a hot kattan by the counter to dry off—classic KSRTC splash!',
    choices: [{ label: 'Hot kattan sounds amazing right now.', nextNodeId: null }],
  },
  powercut_reaction_chandran_1: {
    id: 'powercut_reaction_chandran_1',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'കറന്റ് പോയി! ഇനി നമ്മുടെ പഴയ ഹരിക്കേൻ റാന്തൽ വിളക്കാണ് താരം. ഇരുട്ടത്ത് ബഞ്ചിൽ ഇരുന്നാൽ ആരും ഗോസിപ്പ് കാണില്ല!',
    englishSubtitle:
      'Power cut! Our old kerosene hurricane lamp is saving the day—and in the dark, nobody notices if you eavesdrop on the bench!',
    choices: [{ label: 'Good to know, Chandrettan!', nextNodeId: null }],
  },
  powercut_reaction_appu_1: {
    id: 'powercut_reaction_appu_1',
    speaker: 'Appu',
    speakerRole: 'Navodaya Club Member • Festival Ground',
    malayalamText:
      'കെ.എസ്.ഇ.ബി കറന്റ് കട്ട് ചെയ്തു! ഉത്സവ പറമ്പിലെ നിലവിളക്ക് ഒന്ന് കത്തിക്കാൻ സഹായിച്ചാൽ ക്ലബ് വക സ്പെഷ്യൽ ₹40 സമ്മാനം!',
    englishSubtitle:
      'KSEB cut the power! Help light the Nilavilakku at Festival Ground during the blackout and the club will chip in an extra ₹40!',
    choices: [{ label: 'Heading to Festival Ground!', nextNodeId: null }],
  },

  // ================= 6-CHAPTER VELLIMALA STORY ARCS =================
  // Chapter 1 -> 2 + Gift Kunjuettan's Vintage Cycle
  story_ch1_wrap_1: {
    id: 'story_ch1_wrap_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Your Uncle & Chronicler • Vellimala',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'CHAPTER 1 • HOMECOMING & FIRST CLUE',
    malayalamText:
      'നീ നഗരത്തിൽ പോയി തിരിച്ചു വന്നപ്പോൾ ഞാൻ ഒരു കാര്യം ഒളിപ്പിച്ചു വെച്ചിരുന്നു—എന്റെ പഴയ അറ്റ്ലസ് സൈക്കിൾ!',
    englishSubtitle:
      'Welcome properly back to Vellimala, monu. You carried Saraswathi Teacher’s parcel like you never left. Wait—I oiled up my old brass-bell cycle for you, AND look at the brass tag inside that parcel...',
    choices: [
      {
        label: 'A brass reading-room key? Why is Vayanashala locked?',
        nextNodeId: 'story_ch1_wrap_2',
        action: 'gift_bicycle_kunjuettan',
      },
      { label: 'Thanks for the cycle, Uncle! Talk soon.', nextNodeId: null, action: 'gift_bicycle_kunjuettan' },
    ],
  },
  story_ch1_wrap_2: {
    id: 'story_ch1_wrap_2',
    speaker: 'Kunjuettan',
    speakerRole: 'Your Uncle & Chronicler • Vellimala',
    malayalamText:
      '1998-ലെ മഴക്കാലത്ത് ഉണ്ണിയേട്ടനും ചന്ദ്രനും തമ്മിൽ ഒരു പഴയ കണക്കിനെ ചൊല്ലി പിണങ്ങി. ബഞ്ചിലിരുന്ന് വർത്തമാനങ്ങൾ കേൾക്കൂ—എന്റെ പഴയ ഫോട്ടോ വീട്ടുവഴിയിൽ കാണും!',
    englishSubtitle:
      'Back in ’98 floods, Unniyettan and Chandran fell out over the Vayanashala tin fund. Hop on the cycle [B], inspect Chandran’s Blackboard [E], eavesdrop [H], and look for our old 1988 Studio Photo along Kuttan Tharavadu lane!',
    choices: [
      {
        label: 'Begin Chapter 2: Uncover the Gossip Network!',
        nextNodeId: null,
        action: 'advance_chapter_2',
      },
    ],
  },

  // Chapter 2 -> 3
  kunjuettan_ch2_wait_1: {
    id: 'kunjuettan_ch2_wait_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Your Uncle & Chronicler • Vellimala',
    malayalamText:
      'കവല മുഴുവൻ നിന്നെപ്പറ്റി വർത്തമാനമാണ് മോനേ—റോഷിത്തും നിന്നോട് മിണ്ടുന്നില്ലേ? ചായക്കട ബഞ്ചിലിരുന്ന് സത്യം കേൾക്കൂ, വീട്ടുവഴിയിൽ ആ ഫോട്ടോയും തേടൂ.',
    englishSubtitle:
      'Gossip is flying across Kavala about why you returned—even old buddy Roshith at the football turf is giving you the cold shoulder. Sit on Chandran’s bench [H], collect conflicting accounts, and bring me the 1988 Studio Photo from Tharavadu lane.',
    choices: [{ label: 'I will get to the bottom of these rumors.', nextNodeId: null }],
  },
  story_ch2_photo_1: {
    id: 'story_ch2_photo_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Your Uncle & Chronicler • Vellimala',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'KEY DISCOVERY • 1988 PORTRAIT',
    malayalamText:
      'അയ്യോ! 1988-ലെ ഓണക്കാലത്ത് നിന്റെ അച്ഛൻ മാധവനും ഞാനും ചന്ദ്രനും ഉണ്ണിയും കൂടി എടുത്ത ഫോട്ടോ കിട്ടിയോ?! കണ്ണ് നിറഞ്ഞു പോയി മോനേ.',
    englishSubtitle:
      'Da monu—you actually found the 1988 committee portrait?! Look in the center: your father Madhavan of Kuttan Tharavadu with his arm around Chandran, Unniyettan, and me—before ’98 fractured this village.',
    choices: [
      {
        label: 'Appan was part of the Vayanashala committee? Unlock the Archive!',
        nextNodeId: 'story_ch2_unlock_archive',
        action: 'advance_chapter_3',
      },
    ],
  },
  story_ch2_unlock_archive: {
    id: 'story_ch2_unlock_archive',
    speaker: 'Kunjuettan',
    speakerRole: 'Your Uncle & Chronicler • Vellimala',
    malayalamText:
      'വായനശാല മരപ്പടിക്ക് താഴെ ആ പഴയ കത്തും, കനാൽ പാലത്തിലെ പത്രക്കഷ്ണവും, ഉത്സവ പറമ്പിലെ കണക്ക് ബുക്കും തേടി ഉണ്ണിയേട്ടനെ കാണൂ.',
    englishSubtitle:
      'The upper Vayanashala Archive is yours to inspect [E]! Search Vayanashala steps, the Canal Bridge, and Festival Ground for old ’98 letters and ledgers—then speak with Unniyettan.',
    choices: [{ label: 'Entering Chapter 3: The Forgotten Story.', nextNodeId: null }],
  },

  // Chapter 3 -> 4 (Unniyettan's Conflicting Memory)
  story_ch3_unni_1: {
    id: 'story_ch3_unni_1',
    speaker: 'Unniyettan',
    speakerRole: 'Vayanashala Carrom Champion',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'CHAPTER 3 • 1998 ARCHIVE FALLOUT',
    malayalamText:
      'നീ ആ പഴയ കത്തും കണക്ക് പുസ്തകവും കണ്ടോ?! നിന്റെ അച്ഛൻ മാധവന്റെയും ചന്ദ്രന്റെയും ഒപ്പുകൾ കണ്ടപ്പോൾ ഞാൻ കരുതിയത് അവർ എന്നെ ചതിച്ചുവെന്നാണ്.',
    englishSubtitle:
      'You read the ’98 letter and ledger?! When ₹4,200 vanished from my tin and I saw Madhavan and Chandran’s signatures without explanation, I locked this room out of hurt pride for 28 monsoons.',
    choices: [
      {
        label: 'Wait—Appan and Chandran spent it on Menon roof rafters, not themselves!',
        nextNodeId: 'story_ch3_unni_2',
      },
    ],
  },
  story_ch3_unni_2: {
    id: 'story_ch3_unni_2',
    speaker: 'Unniyettan',
    speakerRole: 'Vayanashala Carrom Champion',
    malayalamText:
      'ഉത്സവ തിരക്കാണ്—അപ്പു മൈക്കും പന്തലും നോക്കി വിളിക്കുന്നുണ്ട്. ഉത്സവ ഒരുക്കങ്ങൾ 50% ആക്കിയിട്ട് നമുക്ക് ചന്ദ്രനോട് സംസാരിക്കാം.',
    englishSubtitle:
      'My hands are shaking... First help Appu & Vellimala calm the Utsava Festival chaos (reach 50% Festival Readiness via town errands, Mic Check, Carrom or Football). Then check in with Appu or Chandrettan!',
    choices: [
      {
        label: 'Begin Chapter 4: Prepare Vellimala for Utsava!',
        nextNodeId: null,
        action: 'advance_chapter_4',
      },
    ],
  },

  // Chapter 2 Estranged Friend & Chapter 3 Reconnection (Roshith)
  roshith_ch2_cold_1: {
    id: 'roshith_ch2_cold_1',
    speaker: 'Roshith',
    speakerRole: 'Panchayat Sevens Striker • Childhood Friend',
    malayalamText:
      'നാല് കൊല്ലം ഒരു ഫോൺ പോലും ചെയ്യാതെ പോയതല്ലേ നീ? ഇപ്പോൾ കവലയിൽ വന്ന് പഴയ കൂട്ടുകാരൻ ചമയണ്ട!',
    englishSubtitle:
      'Save the smile. Four years away without a single call—and now the tea-shop uncles whisper your family’s name every time Vayanashala comes up. Go solve your elders’ secrets; I don’t pass the ball to strangers anymore.',
    choices: [
      { label: 'Roshith, wait—let me explain why I came back...', nextNodeId: null },
    ],
  },
  roshith_ch3_reconnect_1: {
    id: 'roshith_ch3_reconnect_1',
    speaker: 'Roshith',
    speakerRole: 'Panchayat Sevens Striker • Childhood Friend',
    malayalamText:
      'നീ വായനശാലയുടെ പഴയ കത്തുകൾ തേടി നടക്കുന്നത് കണ്ടു... അന്ന് ഞാൻ ദേഷ്യപ്പെട്ടത് സത്യത്തിൽ നിന്നെ മിസ്സ് ചെയ്തതുകൊണ്ടാണ് അളിയാ.',
    englishSubtitle:
      'I heard you actually unlocked Vayanashala and dug up those ’98 clippings instead of hiding in the city. Truth is, aliya—I acted cold only because it hurt when you left without telling your childhood midfielder goodbye.',
    choices: [
      {
        label: 'I’m sorry, Roshith. Let’s fix Vellimala together like old times.',
        nextNodeId: 'roshith_ch3_reconnect_done',
        action: 'reconnect_roshith_ch3',
      },
      { label: 'We’ll talk properly after I clear this mystery.', nextNodeId: null },
    ],
  },
  roshith_ch3_reconnect_done: {
    id: 'roshith_ch3_reconnect_done',
    speaker: 'Roshith',
    speakerRole: 'Panchayat Sevens Striker • Childhood Friend',
    malayalamText:
      'ഇതാണ് എന്റെ പഴയ ചങ്ങാതി! ഉത്സവത്തിന് എന്തെങ്കിലും പണി വന്നാൽ ഈ റോഷിത്ത് കൂടെയുണ്ടാകും.',
    englishSubtitle:
      'That’s my brother! Whenever Utsava festival hits trouble, just whistle—my Sevens squad has your back across the whole village!',
    choices: [{ label: 'Partners again, aliya!', nextNodeId: null }],
  },

  // Chapter 4 -> 5 (Appu / Chaos Readiness — reacts to past choices)
  story_ch4_strained_1: {
    id: 'story_ch4_strained_1',
    speaker: 'Appu',
    speakerRole: 'Navodaya Club Organizer',
    malayalamText:
      'മഴയും കറന്റ് കട്ടും ഒരുമിച്ചു! മുമ്പത്തെ ചില കാര്യങ്ങൾ കാരണം കുറച്ചുപേരേ ഇപ്പോൾ കൂടെയുള്ളൂ—നീ തന്നെ മുന്നിൽ നിന്ന് ഉത്സവം 50% ആക്കണം!',
    englishSubtitle:
      'Machane, monsoon squalls and blackout hit at once—and because word got around about an abandoned errand earlier, fewer traders volunteered freely! Only Kuttappan and I are holding the pandal together. Help enough locals for 50%+ Readiness, then confront Chandrettan about ’98.',
    choices: [
      {
        label: 'I will win Vellimala back & proceed to Chapter 5 (needs 50%+ Readiness).',
        nextNodeId: null,
        action: 'advance_chapter_5',
      },
    ],
  },
  story_ch4_ready_1: {
    id: 'story_ch4_ready_1',
    speaker: 'Appu',
    speakerRole: 'Navodaya Club Organizer',
    malayalamText:
      'മഴയും കറന്റ് കട്ടും വന്നെങ്കിലും നീ മുമ്പ് സഹായിച്ച നാട്ടുകാരെല്ലാം ഇറങ്ങി! ഉത്സവം പൊളിക്കും—ഇനി ചന്ദ്രേട്ടനോട് 98-ലെ സത്യം ചോദിക്കൂ.',
    englishSubtitle:
      'Polichu machane! Even with monsoon squalls and blackout chaos, the villagers you stood by earlier—Roshith’s squad, Chandran, even Babu—rallied behind you! Festival Readiness is soaring. Before the drums roll, confront Chandrettan & Kunjuettan at Chaya Kada about ’98.',
    choices: [
      {
        label: 'Begin Chapter 5 (Sathyam): Confront the Secret-Keepers.',
        nextNodeId: null,
        action: 'advance_chapter_5',
      },
    ],
  },

  // Chapter 5 -> 6 (Chandrettan & Kunjuettan Confrontation + Branching Relationship Fallout)
  story_ch5_truth_1: {
    id: 'story_ch5_truth_1',
    speaker: 'Chandrettan & Kunjuettan',
    speakerRole: "Vellimala's Secret-Keepers • Chaya Kada",
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'CLIMAX SCENE • THE 1998 TRUTH',
    malayalamText:
      'നിന്റെ അച്ഛൻ മാധവനും ഞങ്ങളും ചേർന്നാണ് ആ ₹4,200 എടുത്തത്—സരസ്വതി ടീച്ചറുടെ ഇടിഞ്ഞ മേൽക്കൂരയും ആശുപത്രി ചെലവും ആരും അറിയാതെ രക്ഷിക്കാൻ!',
    englishSubtitle:
      'We cannot hide from Madhavan’s own son anymore. When the ’98 flood crushed Saraswathi Teacher’s roof and ruined her books, your father, Kunjuettan, and I tore out ledger page #47 and used that ₹4,200 quietly—so she would never suffer charity gossip. Now the choice is yours: keep her pride safe, or tell the whole bazaar.',
    choices: [
      {
        label: '[Reconcile Quietly] Heal Unniyettan & Chandrettan in private (Protects Teacher; bazaar gossips grumble).',
        nextNodeId: 'story_ch5_mediate_done',
        action: 'resolve_dispute_mediate',
      },
      {
        label: '[Reveal Truth Publicly] Clear Chandran & Madhavan before all of Kavala (Honors them; hurts Teacher’s pride).',
        nextNodeId: 'story_ch5_expose_done',
        action: 'resolve_dispute_expose',
      },
    ],
  },
  story_ch5_mediate_done: {
    id: 'story_ch5_mediate_done',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'ചിലർ ബസാറിൽ കുറ്റം പറഞ്ഞാലും, സരസ്വതി ടീച്ചറുടെ കണ്ണുനീർ വീഴാതെ കാത്തതിൽ നിന്റെ അച്ഛൻ അഭിമാനിക്കും. കുഞ്ഞുവേട്ടനെ കാണൂ!',
    englishSubtitle:
      'Babu and Turbo Saji grumble in the market for missing a dramatic speech—yet Unniyettan already shook my hand behind the stairs, and Saraswathi Teacher’s dignity stayed whole. Your father would be proud. Meet Kunjuettan at Kavala for Chapter 6!',
    choices: [{ label: 'Proceed to Chapter 6: Nammude Naadu.', nextNodeId: null }],
  },
  story_ch5_expose_done: {
    id: 'story_ch5_expose_done',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'നാട് മുഴുവൻ കയ്യടിക്കുന്നുണ്ട്... പക്ഷേ സരസ്വതി ടീച്ചർ വാതിലടച്ച് കരയുന്നത് കാണുമ്പോൾ നെഞ്ചു പൊള്ളുന്നു മോനേ. കുഞ്ഞുവേട്ടനെ കാണൂ.',
    englishSubtitle:
      'Appu and the market traders are raising an honor garland for your father and me—yet Saraswathi Teacher closed her door in quiet tears over becoming town gossip, and Kunjuettan feels uneasy. Still, the air is honest now. Meet Kunjuettan for Chapter 6!',
    choices: [{ label: 'Proceed to Chapter 6: Nammude Naadu.', nextNodeId: null }],
  },

  // ================= MEANINGFUL PROMISE & FLAG REACTIONS (MECHANICS A & D) =================
  unni_promise_confront_1: {
    id: 'unni_promise_confront_1',
    speaker: 'Unniyettan',
    speakerRole: 'Vayanashala Carrom Champion',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'MORAL CHOICE • CHANDRAN’S SECRET',
    malayalamText:
      'മോനേ, നീയും ചന്ദ്രനും കൂടി എന്തോ എന്നോട് മറച്ചുവെക്കുന്നുണ്ടല്ലോ? ആ 1998 കണക്ക് രസീതിനെക്കുറിച്ച് സത്യം പറ!',
    englishSubtitle:
      'Wait a second—Chandrettan whispered something to you behind the samovar yesterday! Tell me straight: did Madhavan and Chandran hide a receipt from me in ’98?',
    choices: [
      {
        label: '[Keep Promise] Stay loyal to Chandrettan’s silence for now.',
        nextNodeId: 'unni_promise_kept_reply',
        action: 'promise_keep_secret',
      },
      {
        label: '[Tell the Truth] Reveal that they used the ₹4,200 on Menon House.',
        nextNodeId: 'unni_truth_told_reply',
        action: 'promise_tell_truth',
      },
      {
        label: '[Investigate First] Ask for time until you compare all clippings & accounts.',
        nextNodeId: 'unni_investigate_first_reply',
        action: 'promise_investigate_first',
      },
    ],
  },
  unni_promise_kept_reply: {
    id: 'unni_promise_kept_reply',
    speaker: 'Unniyettan',
    speakerRole: 'Vayanashala Carrom Champion',
    malayalamText:
      'മിണ്ടാതിരുന്നോ... അന്ന് നിന്റെ അച്ഛനും ഇതുപോലെ ഒഴിഞ്ഞുമാറി. വാക്ക് പാലിക്കാനാണെങ്കിൽ ശരി—പക്ഷേ സത്യം കാത്തിരിക്കും.',
    englishSubtitle:
      'So you’re protecting Chandran’s secret just like Madhavan used to? Fine—I won’t pry. But silence doesn’t heal a locked door, youngster.',
    choices: [{ label: 'Kept my word for now.', nextNodeId: null }],
  },
  unni_truth_told_reply: {
    id: 'unni_truth_told_reply',
    speaker: 'Unniyettan',
    speakerRole: 'Vayanashala Carrom Champion',
    malayalamText:
      'എന്താ?! സരസ്വതി ടീച്ചറുടെ വീടിനാണോ ആ പണം പോയത്? അയ്യോ... പക്ഷേ ചന്ദ്രൻ എന്നോട് ഒരു വാക്ക് പറഞ്ഞിരുന്നെങ്കിൽ!',
    englishSubtitle:
      'Wait—the ₹4,200 saved Saraswathi Teacher’s roof?! Why didn’t Chandran just trust me enough to tell me? Go—though Chandran might feel hurt that you spoke before he was ready.',
    choices: [{ label: 'You deserved to know the real reason, Unniyettan.', nextNodeId: null }],
  },
  unni_investigate_first_reply: {
    id: 'unni_investigate_first_reply',
    speaker: 'Unniyettan',
    speakerRole: 'Vayanashala Carrom Champion',
    malayalamText:
      'ബുദ്ധിയുള്ള മറുപടി. രേഖകളും നാട്ടുകാരുടെ ഓർമ്മകളും ഒത്തുനോക്കിയിട്ട് തന്നെ വരൂ—എനിക്ക് വാക്കുകൾ പോരാ, തെളിവ് വേണം.',
    englishSubtitle:
      'Fair enough. Don’t rush into gossip—compare the newspaper clipping, ledger, and villager accounts in your Phone Story Journal first. Bring me proof, not rumours.',
    choices: [{ label: 'I will compare every piece of evidence first.', nextNodeId: null }],
  },
  unni_suspects_promise_1: {
    id: 'unni_suspects_promise_1',
    speaker: 'Unniyettan',
    speakerRole: 'Vayanashala Carrom Champion',
    malayalamText:
      'നീ ഇപ്പോഴും ചന്ദ്രന് വേണ്ടി മൗനം പാലിക്കുകയാണല്ലേ? അത്രയും വിശ്വാസം ഉണ്ടെങ്കിൽ അത് അവനോട് പറയൂ.',
    englishSubtitle:
      'Still keeping that promise to Chandran, I see. Gather all four historical clues before Utsava—because half-truths won’t survive the festival lights.',
    choices: [{ label: 'Understood, Unniyettan.', nextNodeId: null }],
  },
  chandran_promise_kept_1: {
    id: 'chandran_promise_kept_1',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'ഉണ്ണിയോട് ഒന്നും പറയാതെ വാക്ക് പാലിച്ചതിന് നന്ദി മോനേ... സമയം വരുമ്പോൾ ഞാൻ തന്നെ നേരിട്ട് പറയാം.',
    englishSubtitle:
      'I heard Unniyettan grilled you and you kept your promise not to spill our secret prematurely. Madhavan raised an honest son—thank you, monu.',
    choices: [{ label: 'I stood by my promise, Chandrettan.', nextNodeId: null }],
  },
  chandran_truth_told_1: {
    id: 'chandran_truth_told_1',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'നീ ഉണ്ണിയോട് എല്ലാം തുറന്നു പറഞ്ഞോ മോനേ? സരസ്വതി ടീച്ചർ അറിഞ്ഞാൽ എത്ര വിഷമിക്കും എന്ന് ചിന്തിച്ചില്ലേ?',
    englishSubtitle:
      'Unniyettan already came glaring at my tea counter knowing everything... I understand you meant well, monu, yet it hurts that you didn’t let me face him myself.',
    choices: [{ label: 'I am sorry, Chandrettan—let’s mend this properly.', nextNodeId: null }],
  },
  babu_abandoned_react_1: {
    id: 'babu_abandoned_react_1',
    speaker: 'Babu Chettan',
    speakerRole: 'Chanthapadi Market Shopkeeper',
    malayalamText:
      'കവലയിൽ നിന്ന് ഓടിയതാണോ? മുമ്പൊരു പണി പാതിവഴിയിൽ വിട്ടിട്ട് പോയ കാര്യം മാർക്കറ്റിൽ അറിഞ്ഞു കേട്ടോ!',
    englishSubtitle:
      'Whoa there—market folks remember you abandoned an earlier town mission mid-way! Finish what you promise around Vellimala if you want Babu’s trust back!',
    choices: [{ label: 'Fair point, Babu chetta—I won’t walk out again.', nextNodeId: null }],
  },
  meera_gossip_spread_1: {
    id: 'meera_gossip_spread_1',
    speaker: 'Meera',
    speakerRole: 'College Student • KSRTC Commuter',
    malayalamText:
      'ഹഹ, ചായക്കട ബഞ്ചിൽ നിന്നുള്ള വർത്തമാനം ബസ് സ്റ്റോപ്പിലും എത്തിക്കഴിഞ്ഞു! നിന്റെ പേര് ഇപ്പോൾ വെള്ളിമല ബ്രേക്കിംഗ് ന്യൂസാണ്!',
    englishSubtitle:
      'Haha, rumours from the Chaya Kada bench reached the bus queue before KSRTC did! Everyone here repeats what they hear about you—make sure they hear your side too!',
    choices: [{ label: 'Word really flies fast in Kavala!', nextNodeId: null }],
  },
  kunjuettan_special_errand_1: {
    id: 'kunjuettan_special_errand_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Your Uncle & Chronicler • Vellimala',
    malayalamText:
      'നീ അച്ഛന്റെ പഴയ ഓർമ്മയിലൂടെ കടന്നുപോയതും എനിക്ക് വേണ്ടി കവലയെ സഹായിച്ചതും കണ്ടു—ഈ ₹75 മാധവൻ നിനക്കായി കരുതിയിരുന്നതാണ്!',
    englishSubtitle:
      'Because you helped me selflessly and remembered Appan’s vow from the ’88 photograph, I’m unlocking something special: Madhavan left ₹75 in this brass snuffbox for the day his son truly came home to Vellimala!',
    choices: [
      {
        label: 'Accept Appan’s Brass-Box Blessing (+₹75 & Special Trust).',
        nextNodeId: null,
        action: 'claim_kunjuettan_special_errand',
      },
    ],
  },

  // Chapter 6 Finale Decision (Vayanashala Purpose -> 4 Tailored Endings)
  story_ch6_finale_1: {
    id: 'story_ch6_finale_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Your Uncle & Chronicler • Vellimala',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'CHAPTER 6 • NAMMUDE NAADU FINALE',
    malayalamText:
      'ഉത്സവ വിളക്കുകൾ കത്തിത്തുടങ്ങി! നമ്മുടെ നാടിന് വേണ്ടി വായനശാലയോ ചായക്കടയോ ഏത് വഴിയാണ് തുറക്കേണ്ടതെന്ന് നീ പറയൂ!',
    englishSubtitle:
      'Utsava lamps glow over every lane, and every neighbour remembers what you chose along the way! How should we shape Vellimala’s future tonight?',
    choices: [
      {
        label: 'Reopen Vayanashala as a Heritage Library & Village Archive (Honor Madhavan’s Legacy)',
        nextNodeId: null,
        action: 'choose_purpose_library',
      },
      {
        label: 'Transform Vayanashala into a Youth Cultural & Carrom Club (For Roshith, Appu & Meera)',
        nextNodeId: null,
        action: 'choose_purpose_youth_hub',
      },
      {
        label: 'Keep Vayanashala a Quiet Monsoon Reading Sanctuary (Peaceful Porch & Memory)',
        nextNodeId: null,
        action: 'choose_purpose_archive',
      },
      {
        label: 'Launch a Community Chaya Co-op & People’s Hall (Lift Chandran’s Shop & Market Trade)',
        nextNodeId: null,
        action: 'choose_purpose_tea_coop',
      },
    ],
  },

  // ================= SHIBU (Stubborn Childhood Friend) =================
  shibu_base_1: {
    id: 'shibu_base_1',
    speaker: 'Shibu',
    speakerRole: 'Stubborn Childhood Friend • Kavala',
    malayalamText:
      'വലിയ സിറ്റി എഞ്ചിനീയർ വന്നല്ലോ! കനാൽ പാലത്തിലെ നമ്മുടെ പഴയ പേര് പോലും മായ്ച്ചിട്ടുണ്ടാകും അല്ലേ?',
    englishSubtitle:
      'Look who walked back off the city bus—our big shot! I bet you forgot we even carved our initials on the Canal Bridge rail years ago.',
    choices: [
      { label: 'Why are you still holding a grudge, Shibu?', nextNodeId: 'shibu_base_2' },
      { label: 'Catch you by the tea bench later, Shibu.', nextNodeId: null },
    ],
  },
  shibu_base_2: {
    id: 'shibu_base_2',
    speaker: 'Shibu',
    speakerRole: 'Stubborn Childhood Friend • Kavala',
    malayalamText:
      'ഞാൻ വാശിക്കാരനാണ്, പക്ഷെ വിശ്വാസം തകർക്കുന്നവനല്ല. നമുക്കിടയിലെ വിശ്വാസം തിരിച്ചു പിടിക്കണമെങ്കിൽ ഒരാളെ സഹായിച്ചാൽ പോരാ—വാക്ക് പാലിക്കണം.',
    englishSubtitle:
      'Stubborn, yes—disloyal, never. Earn real trust in Vellimala by helping Kunjuettan with Menon House first, then ask me why I avoid Panchayat Member Raghavan.',
    choices: [{ label: 'Alright, I will prove my word, Shibu.', nextNodeId: null }],
  },
  shibu_mission_ask_1: {
    id: 'shibu_mission_ask_1',
    speaker: 'Shibu',
    speakerRole: 'Stubborn Childhood Friend • Kavala',
    malayalamText:
      'മേനോൻ വീട്ടിലെ പാഴ്സൽ എത്തിച്ചെന്ന് കേട്ടു. ഒരു കാര്യം ചോദിക്കട്ടെ—രാഘവൻ തന്ന പഞ്ചായത്ത് കരാർ ഞാൻ കീറിക്കളഞ്ഞത് ആരോടും പറയരുത്!',
    englishSubtitle:
      'Heard you delivered Kunjuettan’s Menon House parcel cleanly. Listen closely: I tore up Panchayat Member Raghavan’s favour contract because he pressured Vayanashala in ’98. Promise me you won’t tell Raghavan!',
    choices: [
      {
        label: '[Keep Promise] Swear never to mention your torn contract to Raghavan (+Shibu Mission).',
        nextNodeId: 'shibu_promise_kept_1',
        action: 'shibu_keep_promise',
      },
      {
        label: '[Break Secret] Say Raghavan deserves to know why you refused work.',
        nextNodeId: 'shibu_promise_broken_1',
        action: 'shibu_break_promise',
      },
    ],
  },
  shibu_promise_kept_1: {
    id: 'shibu_promise_kept_1',
    speaker: 'Shibu',
    speakerRole: 'Stubborn Childhood Friend • Kavala',
    malayalamText:
      'നീ പഴയ കൂട്ടുകാരൻ തന്നെ അളിയാ! ഇനി കനാൽ പാലത്തിനടുത്ത് എന്താവശ്യം വന്നാലും ഷിബു കൂടെയുണ്ട്.',
    englishSubtitle:
      'You kept your promise, aliya—just like when we were boys on the canal rail! From now on, Shibu stands beside you whenever Kavala politics turns ugly.',
    choices: [{ label: 'Friends keep their word, Shibu.', nextNodeId: null }],
  },
  shibu_promise_broken_1: {
    id: 'shibu_promise_broken_1',
    speaker: 'Shibu',
    speakerRole: 'Stubborn Childhood Friend • Kavala',
    malayalamText:
      'രാഘവനോട് പറയാൻ നീയാരാ? നഗരത്തിൽ പോയപ്പോൾ വാക്കുകളുടെ വിലയും മറന്നോ?',
    englishSubtitle:
      'Raghavan already smirked at me near the junction! Once again you walked away with my trust. Don’t expect warm tea chats until you make peace!',
    choices: [{ label: 'I thought honesty mattered most, Shibu...', nextNodeId: null }],
  },

  // ================= RASIYA (Curious Investigator) =================
  rasiya_base_1: {
    id: 'rasiya_base_1',
    speaker: 'Rasiya',
    speakerRole: 'Curious Village Investigator • Vayanashala',
    malayalamText:
      'ഹലോ! എന്റെ നോട്ട്ബുക്കിൽ 1998-ലെ എല്ലാ പത്രക്കഷ്ണങ്ങളുടെയും സമയം എഴുതിയിട്ടുണ്ട്—നമുക്ക് ഒരുമിച്ച് ഒത്തുനോക്കാം!',
    englishSubtitle:
      'Hey! I’ve been cross-indexing Vellimala’s ’98 clippings and whispers in shorthand! Bring 2+ lore clues or witness accounts so we can break the mystery wide open.',
    choices: [
      { label: 'What caught your eye in the ’98 notes, Rasiya?', nextNodeId: 'rasiya_rumor_heard_1' },
      { label: 'I will keep gathering clues!', nextNodeId: null },
    ],
  },
  rasiya_rumor_heard_1: {
    id: 'rasiya_rumor_heard_1',
    speaker: 'Rasiya',
    speakerRole: 'Curious Village Investigator • Vayanashala',
    malayalamText:
      'വേലായുധൻ ചന്തയിൽ പറഞ്ഞ പുതിയ വർത്തമാനം ഞാനും കേട്ടു! പക്ഷെ അഭ്യൂഹമല്ല, തെളിവാണ് പ്രധാനം.',
    englishSubtitle:
      'I heard the exact rumour Velayudhan relayed from Chanthapadi Market! Look how bazaar gossip twists Madhavan & Chandran’s late-night timber payment—check your Story Journal evidence comparison too!',
    choices: [{ label: 'Let’s verify facts together!', nextNodeId: null }],
  },
  rasiya_mission_1: {
    id: 'rasiya_mission_1',
    speaker: 'Rasiya',
    speakerRole: 'Curious Village Investigator • Vayanashala',
    malayalamText:
      'കവലയിലെ തെളിവുകൾ എന്റെ നോട്ട്ബുക്കുമായി ഒത്തുനോക്കാൻ തയ്യാറാണോ? 1998-ലെ തീയതികളിൽ ഒളിപ്പിച്ച സത്യം പുറത്തുകൊണ്ടുവരാം!',
    englishSubtitle:
      'Ready to cross-check your discoveries against my shorthand archive? Even if villagers spread half-truths, dates never lie—let’s lock in Rasiya’s investigation record!',
    choices: [
      {
        label: 'Cross-check my findings with Rasiya’s Shorthand Notes! (+₹60 & +12 Respect)',
        nextNodeId: 'rasiya_after_verify_1',
        action: 'complete_rasiya_mission',
      },
      { label: 'Give me a bit more time to inspect Vayanashala.', nextNodeId: null },
    ],
  },
  rasiya_after_verify_1: {
    id: 'rasiya_after_verify_1',
    speaker: 'Rasiya',
    speakerRole: 'Curious Village Investigator • Vayanashala',
    malayalamText:
      'അടിപൊളി! പത്രവും രസീതും ഒന്നിച്ചു ചേർന്നു—വെള്ളിമല എക്സ്പ്രസിൽ അടുത്ത എഡിഷൻ സത്യമായിരിക്കും!',
    englishSubtitle:
      'Brilliant match! Our dates align across the clipping, Menon roof timber, and Chandran’s letter. Today’s Vellimala Express newspaper will print how the investigation turned!',
    choices: [{ label: 'Great teamwork, Rasiya!', nextNodeId: null }],
  },

  // ================= VELAYUDHAN (Village Gossip Expert) =================
  velayudhan_base_1: {
    id: 'velayudhan_base_1',
    speaker: 'Velayudhan',
    speakerRole: 'Village Gossip Expert • Chaya Kada Bench',
    malayalamText:
      'ചായ കുടിക്കാൻ മാത്രമല്ല മോനേ, വെള്ളിമലയുടെ നാഡിമിടിപ്പ് അറിയണമെങ്കിൽ ഈ ബഞ്ചിലിരിക്കണം!',
    englishSubtitle:
      'Don’t underestimate this bench! Whatever happens by KSRTC, Chanthapadi Market, or Menon Lane hits my notebook before the kettle cools!',
    choices: [{ label: 'Any hot rumours circulating right now?', nextNodeId: 'velayudhan_relay_1' }],
  },
  velayudhan_relay_1: {
    id: 'velayudhan_relay_1',
    speaker: 'Velayudhan',
    speakerRole: 'Village Gossip Expert • Chaya Kada Bench',
    malayalamText:
      '1998 പ്രളയ രാത്രിയിലെ ആ പണം പാവപ്പെട്ട ടീച്ചറുടെ വീടിനായി പോയെന്ന സംശയം ചന്തയിൽ പ്രചരിപ്പിക്കട്ടേ?',
    englishSubtitle:
      'Want to test how fast Village Memory travels? Share what you learned with me and I’ll relay it straight to Rasiya at Vayanashala and Raghavan at the Market!',
    choices: [
      {
        label: '[Spread Rumour Tip] Ask Velayudhan to relay the ’98 rumour across Kavala (+₹35).',
        nextNodeId: 'velayudhan_relayed_after_1',
        action: 'relay_velayudhan_rumor',
      },
      { label: 'Keep whispers quiet for now.', nextNodeId: null },
    ],
  },
  velayudhan_relayed_after_1: {
    id: 'velayudhan_relayed_after_1',
    speaker: 'Velayudhan',
    speakerRole: 'Village Gossip Expert • Chaya Kada Bench',
    malayalamText:
      'സെറ്റ്! റസിയയും രാഘവനും അടക്കം പകുതി നാട്ടുകാർ ഇപ്പോൾ ഇതേപ്പറ്റിയാണ് സംസാരിക്കുന്നത്!',
    englishSubtitle:
      'Done deal! My runners already carried that tip to Rasiya by the library and Raghavan at the Market—go talk to them and see Village Memory in action!',
    choices: [{ label: 'You move faster than fiber optic, Velayudhan!', nextNodeId: null }],
  },

  // ================= NARAYANAN NAIR (Old Librarian) =================
  librarian_base_1: {
    id: 'librarian_base_1',
    speaker: 'Narayanan Nair (Old Librarian)',
    speakerRole: 'Old Librarian • Vayanashala',
    malayalamText:
      'പൊടിപിടിച്ച പടികൾക്ക് താഴെ ഇന്നും 1998-ലെ മഴത്തുള്ളികൾ ഉറങ്ങുന്നുണ്ട്... പഴയ കത്ത് കണ്ടാലേ എനിക്ക് സംസാരിക്കാൻ കഴിയൂ.',
    englishSubtitle:
      'Quietly now... Every dusty stair outside Vayanashala still remembers the night Madhavan asked me for key #2. Bring me the Unsent 1998 Monsoon Letter beside the porch post.',
    choices: [{ label: 'I will search the porch post for the 1998 letter.', nextNodeId: null }],
  },
  librarian_secret_reveal_1: {
    id: 'librarian_secret_reveal_1',
    speaker: 'Narayanan Nair (Old Librarian)',
    speakerRole: 'Old Librarian • Vayanashala',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'SECRET REVELATION • VAYANASHALA KEY #2',
    malayalamText:
      'നിന്റെ കൈയിൽ ചന്ദ്രന്റെ ആ കത്തുണ്ടല്ലേ... അന്ന് രാത്രി രാഘവന്റെ ഭയം കണ്ടിട്ടാണ് ഞാൻ മാധവന് രണ്ടാമത്തെ താക്കോൽ നൽകിയത്.',
    englishSubtitle:
      'You recovered Chandran’s unsent letter... Listen to an old man’s confession: Panchayat Member Raghavan threatened to auction the library if an audit leak broke in ’98, so I slipped Madhavan key #2 and locked these doors myself to save the books.',
    choices: [
      {
        label: 'Thank you for guarding Vayanashala all these years (+₹55 & +14 Respect).',
        nextNodeId: 'librarian_after_1',
        action: 'complete_librarian_mission',
      },
    ],
  },
  librarian_after_1: {
    id: 'librarian_after_1',
    speaker: 'Narayanan Nair (Old Librarian)',
    speakerRole: 'Old Librarian • Vayanashala',
    malayalamText:
      'ഇനി ഈ വായനശാലയുടെ ഭാവി നിന്റെ കൈകളിലാണ് മോനേ—അച്ഛൻ കണ്ട സ്വപ്നം മുഴുമിപ്പിക്കൂ.',
    englishSubtitle:
      'The upper archive belongs to Vellimala again. Make sure Chandrettan’s tea shop and these shelves survive the night together.',
    choices: [{ label: 'We won’t let Vayanashala fade again.', nextNodeId: null }],
  },

  // ================= RAGHAVAN (Panchayat Member) =================
  panchayat_base_1: {
    id: 'panchayat_base_1',
    speaker: 'Raghavan (Panchayat Member)',
    speakerRole: 'Influential Panchayat Member • Kavala',
    malayalamText:
      'വലിയ വികസനവും ബൈപ്പാസും വരുമ്പോൾ പഴയ കടകൾ മാറേണ്ടി വരും. എന്നിരുന്നാലും നാട്ടുകാരുടെ വിശ്വാസം ഞാൻ നോക്കാറുണ്ട്.',
    englishSubtitle:
      'When highway bypasses bring modern business, nostalgia cannot pay Panchayat bills! Earn real credibility with the town—starting with Kunjuettan’s delivery—before questioning my committee.',
    choices: [{ label: 'We’ll see what Vellimala truly wants, Raghavan sir.', nextNodeId: null }],
  },
  panchayat_shibu_broken_1: {
    id: 'panchayat_shibu_broken_1',
    speaker: 'Raghavan (Panchayat Member)',
    speakerRole: 'Influential Panchayat Member • Kavala',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'CONSEQUENCE • BROKEN TRUST AT KAVALA',
    malayalamText:
      'ഹഹ, ഷിബു എന്റെ കരാർ കീറിക്കളഞ്ഞത് നീ പറഞ്ഞു തന്നത് നന്നായി! അവന്റെ വാശി കണ്ടോ?',
    englishSubtitle:
      'Aha! So Shibu tore up my contractor sheet out of stubborn pride, just as you tipped me off! Still, if you want Vayanashala’s conflict settled peacefully, prove your own record.',
    choices: [
      {
        label: 'Hold the Village Hearing: urge Raghavan to protect Chaya Kada & Vayanashala (+₹65).',
        nextNodeId: 'panchayat_after_1',
        action: 'complete_panchayat_mission',
      },
    ],
  },
  panchayat_parcel_ack_1: {
    id: 'panchayat_parcel_ack_1',
    speaker: 'Raghavan (Panchayat Member)',
    speakerRole: 'Influential Panchayat Member • Kavala',
    malayalamText:
      'സരസ്വതി ടീച്ചറുടെ മേനോൻ വീട്ടിലെ പാഴ്സൽ നീ ഭംഗിയായി എത്തിച്ചെന്ന് അറിഞ്ഞു! പക്ഷെ പഞ്ചായത്ത് തർക്കത്തിൽ നീ ഏത് പക്ഷത്താണ്?',
    englishSubtitle:
      'Word reached my desk that you delivered Menon House’s courier faithfully and stood by Kavala’s elders. Look—I pushed for that ’98 closure only out of election panic. Help settle this village conflict cleanly!',
    choices: [
      {
        label: '[Settle Conflict] Ask Raghavan to withdraw bypass stall pressure on Chaya Kada (+₹65).',
        nextNodeId: 'panchayat_after_1',
        action: 'complete_panchayat_mission',
      },
      { label: 'We will resolve ’98 first, Raghavan sir.', nextNodeId: null },
    ],
  },
  panchayat_after_1: {
    id: 'panchayat_after_1',
    speaker: 'Raghavan (Panchayat Member)',
    speakerRole: 'Influential Panchayat Member • Kavala',
    malayalamText:
      'ശരി, നാട്ടുകാരുടെ സ്നേഹത്തിന് മുന്നിൽ ഞാൻ തോറ്റു—ചന്ദ്രന്റെ കടയ്ക്കും വായനശാലയ്ക്കും എന്റെ തടസ്സമില്ല.',
    englishSubtitle:
      'Very well—you remind me too much of Madhavan when he argued for Kavala. Panchayat stalls will leave Chandran’s Chaya Kada and Vayanashala in peace.',
    choices: [{ label: 'Thank you for choosing Vellimala over politics, sir.', nextNodeId: null }],
  },

  // ================= 5 ADDITIONAL BRANCHING STORY MISSIONS =================
  // 1. Funny: The Missing Biriyani (Babu -> Turbo Saji -> Complicated Pact vs Public Roast)
  babu_biriyani_clue_1: {
    id: 'babu_biriyani_clue_1',
    speaker: 'Babu Chettan',
    speakerRole: 'Chanthapadi Market Shopkeeper',
    malayalamText:
      'അയ്യോ! വർഗീസ് വില്ലയിലേക്ക് കൊടുത്തയച്ച കല്യാണ ബിരിയാണി ചെമ്പ് കവലയിൽ വെച്ച് കാണാതായി! നായയും സജിയും തമ്മിലാണ് ഇപ്പോൾ പഴിചാരൽ!',
    englishSubtitle:
      'Disaster AND comedy! A brass pot of wedding biriyani vanished between Chanthapadi and Kavala! Velayudhan blames Pappu the dog, Kuttappan blames me—follow the cardamom-ghee scent to Turbo Saji’s auto stand!',
    choices: [{ label: 'I will question Turbo Saji about the Missing Biriyani!', nextNodeId: null }],
  },
  saji_missing_biriyani_1: {
    id: 'saji_missing_biriyani_1',
    speaker: 'Turbo Saji',
    speakerRole: 'Kavala Auto Driver',
    malayalamText:
      'എടാ പതുക്കെ! ബിരിയാണി ചെമ്പ് എന്റെ സീറ്റിനടിയിലുണ്ട്... കല്യാണ പന്തലിൽ പണിയെടുത്ത പാവം പണിക്കാർക്ക് വിശക്കുന്നത് കണ്ടപ്പോൾ ഞാൻ കൊടുത്തുപോയി!',
    englishSubtitle:
      'Keep your voice down, aliya! Look under my seat—yes, I took the biriyani pot, ONLY because three day-wage pandal helpers hadn’t eaten since dawn! Nobody in Chanthapadi will believe kindness—they’ll call me a thief. What will you tell Babu Chettan?',
    choices: [
      {
        label: '[Cover Quietly] Split replacement pay quietly & protect Saji (+Respect, -Gossip, unlocks Saji Feast!).',
        nextNodeId: 'saji_biriyani_covered_done',
        action: 'biriyani_cover_quietly',
      },
      {
        label: '[Expose Openly] Announce the hilarious culprit to Babu & Chanthapadi (+₹75, +Fame, +Gossip; locks Saji favor).',
        nextNodeId: 'saji_biriyani_exposed_done',
        action: 'biriyani_expose_publicly',
      },
    ],
  },
  saji_biriyani_covered_done: {
    id: 'saji_biriyani_covered_done',
    speaker: 'Turbo Saji',
    speakerRole: 'Kavala Auto Driver',
    malayalamText:
      'നീ രക്ഷിച്ചില്ലായിരുന്നെങ്കിൽ ഇന്ന് എന്റെ ഓട്ടോ സ്റ്റാൻഡിൽ ഇരിക്കാൻ പറ്റില്ലായിരുന്നു! രാത്രി ഒരു പ്രത്യേക ട്രിപ്പ് നിനക്കായി വച്ചിട്ടുണ്ട്.',
    englishSubtitle:
      'If you hadn’t stepped in, I’d never hear the end of it at the auto stand! Babu grumbles a little about missing spices, yet my loyalty is yours—check Quests [Q] or talk later for "Saji’s Quiet Night Feast"!',
    choices: [{ label: 'Just save me a ladle next time, Saji chetta!', nextNodeId: null }],
  },
  saji_biriyani_exposed_done: {
    id: 'saji_biriyani_exposed_done',
    speaker: 'Turbo Saji',
    speakerRole: 'Kavala Auto Driver',
    malayalamText:
      'അയ്യോ—ചന്ത മുഴുവൻ ചിരിക്കുന്നു! നല്ല രസമുണ്ടല്ലോ, അല്ലേ? ഇനി എന്റെ ഓട്ടോയിലെ രഹസ്യ ട്രിപ്പൊന്നും നിനക്ക് പ്രതീക്ഷിക്കണ്ട!',
    englishSubtitle:
      'Great—now half of Chanthapadi is roasting me while Babu hands out reward cash! Enjoy the extra money and headlines—don’t ask Turbo Saji for any secret night dispatches!',
    choices: [{ label: 'Fair trade—everyone deserved to laugh!', nextNodeId: null }],
  },
  saji_exposed_grumble_1: {
    id: 'saji_exposed_grumble_1',
    speaker: 'Turbo Saji',
    speakerRole: 'Kavala Auto Driver',
    malayalamText:
      'ബിരിയാണി ചെമ്പിന്റെ കഥ പറഞ്ഞ് ഇന്നും ആൾക്കാർ എന്നെ കളിയാക്കുന്നുണ്ട്! ഇനി ഒരു ഫേവറും ചോദിക്കണ്ട.',
    englishSubtitle:
      'People at the tea bench STILL tease me about that wedding biriyani pot because you exposed me! My extra night feast favor stays closed.',
    choices: [{ label: 'Alright, Turbo—sorry the joke ran long.', nextNodeId: null }],
  },
  saji_feast_followup_1: {
    id: 'saji_feast_followup_1',
    speaker: 'Turbo Saji',
    speakerRole: 'Kavala Auto Driver',
    malayalamText:
      'അന്ന് മാനം കാത്ത ചങ്ങാതി! രാത്രി കനാൽ പണിക്കാർക്കുള്ള ഭക്ഷണപ്പൊതി എത്തിക്കാൻ നീ കൂടെ വരുന്നോ?',
    englishSubtitle:
      'Since you protected my dignity in the Missing Biriyani mess, my midnight feast run for night-shift canal workers is ready! Let’s wrap "Saji’s Quiet Night Feast" together (+₹80 & +12 Respect)!',
    choices: [
      {
        label: 'Deliver the midnight feast bundle with Saji! (+₹80 & +12 Respect)',
        nextNodeId: null,
        action: 'complete_biriyani_feast_followup',
      },
    ],
  },

  // 2. Mystery: The 1998 Newspaper (Rasiya reveals buried Panchayat footnote)
  rasiya_1998_newspaper_1: {
    id: 'rasiya_1998_newspaper_1',
    speaker: 'Rasiya',
    speakerRole: 'Curious Village Investigator • Vayanashala',
    malayalamText:
      'നോക്കൂ! 1998 വെള്ളിമല എക്സ്പ്രസിന്റെ അടിഭാഗത്തെ ഈ കുഞ്ഞൻ കുറിപ്പ്—പഞ്ചായത്ത് ഗ്രാന്റ് റദ്ദാക്കിയത് രാഘവന്റെ ഒപ്പായിരുന്നു!',
    englishSubtitle:
      'Look closely with a magnifying glass at the 1998 Newspaper Clipping you found! Buried in two-point ink at the bottom margin: Panchayat Member Raghavan signed the emergency veto freezing Vayanashala’s repair grant so he could redirect timber before elections! Everything people blamed on ’98 was political fear, not theft.',
    choices: [
      {
        label: 'Verify the 1998 Newspaper Footnote with Rasiya (+₹65 & +12 Respect).',
        nextNodeId: null,
        action: 'complete_1998_newspaper_mission',
      },
    ],
  },

  // 3. Emotional: Oru Pazhaya Koottukaran (Shibu heartfelt choice)
  shibu_koottukaran_1: {
    id: 'shibu_koottukaran_1',
    speaker: 'Shibu',
    speakerRole: 'Stubborn Childhood Friend • Kavala',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'HEART-TO-HEART • ORU PAZHAYA KOOTTUKARAN',
    malayalamText:
      'വാക്ക് പാലിച്ചത് കണ്ടു... പക്ഷെ നാലു വർഷം മുന്നേ ഒരൊറ്റ വാക്കു പറയാതെ നീ ബസ് കയറി പോയത് ഇന്നും നെഞ്ചിൽ കിടക്കുന്നുണ്ട്.',
    englishSubtitle:
      'You kept my Panchayat secret—so I owe you honesty too. Four years ago when you climbed onto that dawn KSRTC bus without saying goodbye, half of us felt abandoned. Tell me straight, koottukara: why did you really stay away?',
    choices: [
      {
        label: '[Confess Vulnerability] Admit you were scared of failing Appan’s name and ran away.',
        nextNodeId: 'shibu_koottukaran_confess_done',
        action: 'koottukaran_choose_confess',
      },
      {
        label: '[Stand by Sacrifice] Explain how city bills forced silent sacrifices for Tharavadu.',
        nextNodeId: 'shibu_koottukaran_defend_done',
        action: 'koottukaran_choose_defend',
      },
    ],
  },
  shibu_koottukaran_confess_done: {
    id: 'shibu_koottukaran_confess_done',
    speaker: 'Shibu',
    speakerRole: 'Stubborn Childhood Friend • Kavala',
    malayalamText:
      'അളിയാ... നിനക്കും പേടിയുണ്ടായിരുന്നോ? അന്ന് ഞാൻ വിചാരിച്ചത് നീ ഞങ്ങളെ മറന്നുവെന്നായിരുന്നു. സാരമില്ല—ഇനി പഴയ ഷിബു കൂടെയുണ്ട്.',
    englishSubtitle:
      'Aliya... you were carrying fear too? All these years I blamed pride when we were both just young and terrified. Sit by the canal rail anytime—your old friend is back (+₹50 & +18 Shibu Trust).',
    choices: [{ label: 'Thank you for forgiving me, Shibu.', nextNodeId: null }],
  },
  shibu_koottukaran_defend_done: {
    id: 'shibu_koottukaran_defend_done',
    speaker: 'Shibu',
    speakerRole: 'Stubborn Childhood Friend • Kavala',
    malayalamText:
      'കുടുംബ ഭാരം ചുമക്കാൻ പോയതാണല്ലേ... എനിക്ക് ദേഷ്യം കുറഞ്ഞു, പക്ഷെ ഇനിയെങ്കിലും കവലയോട് യാത്ര പറയാതെ പോകരുത്.',
    englishSubtitle:
      'So you took city shifts to keep Kuttan Tharavadu afloat... I respect your grit, even if part of me still aches for the lost years. Next time, at least wave from the bus (+₹50 & +10 Shibu Trust, +Fame).',
    choices: [{ label: 'Never leaving silently again, koottukara.', nextNodeId: null }],
  },

  // 4. Adventure: The Night of the Power Cut (Meera & Old Librarian blackout rescue)
  powercut_rescue_meera_1: {
    id: 'powercut_rescue_meera_1',
    speaker: 'Meera',
    speakerRole: 'College Student • Blackout Night',
    malayalamText:
      'അയ്യോ, കറന്റ് പോയപ്പോൾ വായനശാലയുടെ ഭാഗത്തേക്ക് നാരായണൻ ചേട്ടൻ ഒറ്റയ്ക്ക് നടന്നു പോയി! ഫോൺ ടോർച്ചുമായി വേഗം അവിടെ എത്തൂ!',
    englishSubtitle:
      'Thank goodness you have a light! KSEB cut the feeder across Kavala and Old Librarian Narayanan Nair wandered near the dark Vayanashala stairs! Hurry north to Vayanashala [E] to bring him safely to lantern light—and check the fuse box beside him!',
    choices: [
      {
        label: 'Rescue Narayanan Nair & secure Vayanashala’s fuse-box clue! (+₹70 & +14 Respect)',
        nextNodeId: null,
        action: 'complete_powercut_rescue_mission',
      },
    ],
  },
  powercut_rescue_librarian_1: {
    id: 'powercut_rescue_librarian_1',
    speaker: 'Narayanan Nair (Old Librarian)',
    speakerRole: 'Old Librarian • Blackout Rescue',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'BLACKOUT RESCUE • NIGHT OF THE POWER CUT',
    malayalamText:
      'മഴയും ഇരുട്ടും കാരണം പടികൾ കണ്ടില്ല മോനേ! അയ്യോ—ഈ തകർന്ന ഫ്യൂസ് പെട്ടിക്കകത്ത് 1998-ലെ ഒരു പഴയ ലോക്ക്ബോക്സ് താക്കോലുമുണ്ട്!',
    englishSubtitle:
      'Bless you for finding me in the blackout, monu! My lantern flickered out near the veranda—and look what tumbled beside the tripped fuse box: a forgotten 1998 brass lockbox tag proving the reading room roof leak wasn’t negligence!',
    choices: [
      {
        label: 'Escort Old Librarian to safety & log the blackout clue! (+₹70 & +14 Respect)',
        nextNodeId: null,
        action: 'complete_powercut_rescue_mission',
      },
    ],
  },

  // 5. Community: Thirichu Varunna Vaayanashala (Revive Reading Room via books & volunteers)
  librarian_vaayanashala_drive_1: {
    id: 'librarian_vaayanashala_drive_1',
    speaker: 'Narayanan Nair (Old Librarian)',
    speakerRole: 'Old Librarian • Community Book Drive',
    malayalamText:
      'റസിയയും മീരയും വായനശാല വൃത്തിയാക്കാൻ വരാം എന്ന് പറഞ്ഞു! നഗരത്തിൽ നിന്നും നാട്ടിൽ നിന്നുമായി രണ്ട് പഴയ രേഖകളോ പുസ്തകങ്ങളോ ശേഖരിച്ചാൽ നമുക്ക് തുറക്കാം!',
    englishSubtitle:
      'Rasiya, Meera, and even Shibu’s canal crew offered to sweep the Reading Room shelves! Gather 2+ historical records or village collectibles across Vellimala and sign the Community Revival Drive with me to bring Vayanashala back to life!',
    choices: [
      {
        label: 'Launch Thirichu Varunna Vaayanashala Revival! (Requires 2+ Collectibles/Lore • +₹90 & +20% Prep)',
        nextNodeId: null,
        action: 'complete_vaayanashala_community_mission',
      },
      { label: 'I will keep gathering books & clues first.', nextNodeId: null },
    ],
  },

  // ================= POST-ENDING VILLAGE & NPC REACTIONS (4 DISTINCT ENDINGS) =================
  kunjuettan_end_legend_1: {
    id: 'kunjuettan_end_legend_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Your Uncle & Chronicler • Vellimala',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'EPILOGUE • THE VILLAGE LEGEND',
    malayalamText:
      'മോനേ, കവല മുഴുവൻ നിന്റെ പേര് വിളിക്കുന്നുണ്ട്! ചന്ദ്രന്റെ സമോവറും വായനശാലയും ഒരേ സമയം പൂത്തുലഞ്ഞു!',
    englishSubtitle:
      'Look at Kavala, Last Local! Not since 1988 have Chandran’s benches, Vayanashala’s lamps, and Raghavan’s committee stood on the same side—you didn’t just visit Vellimala, you united it.',
    choices: [{ label: 'We built this together, Uncle.', nextNodeId: null }],
  },
  kunjuettan_end_truth_1: {
    id: 'kunjuettan_end_truth_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Your Uncle & Chronicler • Vellimala',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'EPILOGUE • THE TRUTH ENDING',
    malayalamText:
      'സത്യം പുറത്തായപ്പോൾ കുറച്ചു പേരുടെ മുഖം വാടിയിട്ടുണ്ട് മോനേ... പക്ഷെ ഇനി ഒരാളും അച്ഛനെയും ചന്ദ്രനെയും തെറ്റിദ്ധരിക്കില്ല.',
    englishSubtitle:
      'Truth cuts sharp in a small town, monu—Saraswathi Teacher still keeps her shutters half-drawn, and Raghavan barely greets me. Yet Madhavan’s name walks upright under open skies now.',
    choices: [{ label: 'The truth deserved daylight, Uncle.', nextNodeId: null }],
  },
  kunjuettan_end_homecoming_1: {
    id: 'kunjuettan_end_homecoming_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Your Uncle & Chronicler • Vellimala',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'EPILOGUE • THE HOMECOMING',
    malayalamText:
      'വായനശാലയിലെ എല്ലാ ഫയലും നീ തുറന്നില്ലെങ്കിലും, തകർന്ന സൗഹൃദങ്ങൾ ചേർത്തുവെച്ചതല്ലേ വലിയ കാര്യം!',
    englishSubtitle:
      'You mended Shibu’s anger, kept Roshith’s jersey on the turf, and brought warmth back to Chaya Kada. Vellimala feels like home again because you actually stayed present.',
    choices: [{ label: 'Nothing beats morning chai at Kavala.', nextNodeId: null }],
  },
  kunjuettan_end_forgotten_1: {
    id: 'kunjuettan_end_forgotten_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Your Uncle & Chronicler • Vellimala',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'EPILOGUE • THE FORGOTTEN ENDING',
    malayalamText:
      'ഉത്സവ വിളക്കുകൾ വേഗം അണഞ്ഞു പോയതുപോലെ തോന്നുന്നു മോനേ... പല വാതിലുകളും പകുതി തുറന്നേ നിൽക്കുകയാണ്.',
    englishSubtitle:
      'All your deliveries finished on paper, monu—yet look at the quiet benches and half-shuttered upstairs panes. Too many old friends still wait for conversations you hurried past.',
    choices: [{ label: 'I still have time to make amends around town.', nextNodeId: null }],
  },
  chandran_end_legend_1: {
    id: 'chandran_end_legend_1',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'രാവിലെ മുതൽ ഇരിക്കാൻ ബഞ്ചില്ല മോനേ! ബൈപ്പാസ് വിട്ട് ആളുകൾ വീണ്ടും കവലയിൽ ചായ കുടിക്കാൻ ഇറങ്ങി!',
    englishSubtitle:
      'Not one empty seat since dawn! Even drivers from the highway bypass pull over for meter-chai and pazhampori now—you saved Chaya Kada and Vayanashala in one breath!',
    choices: [{ label: 'Pour another hot glass, Chandrettan!', nextNodeId: null }],
  },
  chandran_end_truth_1: {
    id: 'chandran_end_truth_1',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'എന്റെ പേരിലുണ്ടായിരുന്ന പഴയ കറ മാഞ്ഞു... എന്നാലും സരസ്വതി ടീച്ചറുടെ കടവഴിയേ നടക്കുമ്പോൾ ഇപ്പോഴും മനസ്സിൽ ഒരു വേദനയുണ്ട്.',
    englishSubtitle:
      'Twenty-eight years of whispered blame fell off my shoulders when you spoke the truth—yet seeing Saraswathi Teacher turn indoors quietly reminds me how heavy honesty can weigh.',
    choices: [{ label: 'She will heal in time, Chandrettan.', nextNodeId: null }],
  },
  chandran_end_homecoming_1: {
    id: 'chandran_end_homecoming_1',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'നിന്റെ അച്ഛൻ ഇരിക്കാറുള്ള ആ മൂലയിലെ ബഞ്ച് എന്നും നിനക്കായി മാറ്റിയിട്ടിട്ടുണ്ട് മോനേ.',
    englishSubtitle:
      'Look—I polished the corner seat Madhavan always took during monsoon drizzle. Whatever work calls you away next, you belong to this counter now.',
    choices: [{ label: 'Thank you, Chandrettan.', nextNodeId: null }],
  },
  chandran_end_forgotten_1: {
    id: 'chandran_end_forgotten_1',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'ഉത്സവം കഴിഞ്ഞിട്ടും കടയിൽ വലിയ തിരക്കൊന്നുമില്ല മോനേ... എല്ലാവരും അവരവരുടെ വഴിക്ക് പോയി.',
    englishSubtitle:
      'Even after Utsava, the tea kettle hums mostly to empty benches. You finished your errands fast, child—maybe too fast to bring old hearts back to one table.',
    choices: [{ label: 'Let me buy a tea and stay awhile.', nextNodeId: null }],
  },
  shibu_end_legend_1: {
    id: 'shibu_end_legend_1',
    speaker: 'Shibu',
    speakerRole: 'Childhood Friend • Kavala',
    malayalamText:
      'അളിയാ, ഇനിയൊരു ബസ്സും നമ്മളെ പിരിക്കില്ല—നീ നാടിന്റെ ഹീറോ ആയല്ലോ!',
    englishSubtitle:
      'Man, look at Utsava and the reading room lights—you kept my secret, mended our bridge, and got the whole town cheering together!',
    choices: [{ label: 'Canal bench crew for life, Shibu!', nextNodeId: null }],
  },
  shibu_end_homecoming_1: {
    id: 'shibu_end_homecoming_1',
    speaker: 'Shibu',
    speakerRole: 'Childhood Friend • Kavala',
    malayalamText:
      'കുറേ വർഷങ്ങൾക്ക് ശേഷം കവലയിൽ നടക്കാൻ നല്ല രസമുണ്ട് അളിയാ—നീ തിരിച്ചു വന്നത് നന്നായി.',
    englishSubtitle:
      'Walking down Kavala doesn’t feel lonely anymore, aliya. Maybe half the village secrets stay tucked in the library, yet having our friendship back is worth everything.',
    choices: [{ label: 'Good to walk beside you again.', nextNodeId: null }],
  },
  shibu_end_forgotten_1: {
    id: 'shibu_end_forgotten_1',
    speaker: 'Shibu',
    speakerRole: 'Childhood Friend • Kavala',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'STRAINED DISTANCE • CANAL BRIDGE',
    malayalamText:
      'നീ എല്ലാ ഡ്യൂട്ടിയും തീർത്തെന്ന് കേട്ടു... പക്ഷെ നമുക്ക് സംസാരിക്കാൻ ഇപ്പോഴും സമയം കിട്ടിയില്ലല്ലേ?',
    englishSubtitle:
      'Heard you wrapped up Utsava business already... Funny how you found time for checklists and still felt like a stranger passing through Canal Bridge.',
    choices: [{ label: 'I am sorry, Shibu.', nextNodeId: null }],
  },
  saraswathi_end_truth_1: {
    id: 'saraswathi_end_truth_1',
    speaker: 'Saraswathi Teacher',
    speakerRole: 'Menon House Neighbour',
    cameraFraming: 'dramatic_closeup',
    sceneMood: 'AFTERMATH • THE TRUTH ENDING',
    malayalamText:
      'മുഴുവൻ കവലയും എന്റെ ആ പഴയ കഷ്ടപ്പാട് അറിഞ്ഞതിൽ മനസ്സ് നൊന്തു മോനേ... എന്നാലും ഇനി കള്ളക്കഥകൾ ഉണ്ടാകില്ലല്ലോ.',
    englishSubtitle:
      'My pride hurt fiercely when the bazaar learned how Madhavan paid for my collapsed roof—I still linger by my own gate for now. Yet you refused falsehoods, and no honest teacher can blame truth forever.',
    choices: [{ label: 'Your dignity means everything to Vellimala, Teacher.', nextNodeId: null }],
  },
  saraswathi_end_harmony_1: {
    id: 'saraswathi_end_harmony_1',
    speaker: 'Saraswathi Teacher',
    speakerRole: 'Menon House Neighbour',
    malayalamText:
      'മാധവന്റെ മകൻ നാടിനും പഴയ അധ്യാപികയ്ക്കും കൊടുത്ത സ്നേഹം വെള്ളിമല ഒരിക്കലും മറക്കില്ല.',
    englishSubtitle:
      'How kindly you honored both your father’s memory and an old teacher’s pride! Look at the warm light at Kavala—this village owes you a gentle gratitude.',
    choices: [{ label: 'Always your student, Teacher.', nextNodeId: null }],
  },
  rasiya_end_truth_1: {
    id: 'rasiya_end_truth_1',
    speaker: 'Rasiya',
    speakerRole: 'Curious Village Investigator',
    malayalamText:
      '1998-ലെ എല്ലാ കള്ളത്തരങ്ങളും നമ്മൾ തെളിവു സഹിതം വെളിച്ചത്ത് കൊണ്ടുവന്നു—ഇനി ആർക്കും ചരിത്രം തിരുത്താനാകില്ല!',
    englishSubtitle:
      'Every missing footnote, ledger line, and veto signature is cross-checked in public daylight now! Even if some gossips blush, Vellimala’s real history finally stands intact.',
    choices: [{ label: 'Couldn’t have solved 1998 without your shorthand notes, Rasiya!', nextNodeId: null }],
  },
  panchayat_end_truth_1: {
    id: 'panchayat_end_truth_1',
    speaker: 'Raghavan (Panchayat Member)',
    speakerRole: 'Influential Panchayat Member • Kavala',
    malayalamText:
      'ഫയലുകൾ എല്ലാം പുറത്തുവിട്ട സ്ഥിതിക്ക് ഇനി കമ്മിറ്റിയിൽ നിന്ന് വലിയ സഹായം പ്രതീക്ഷിക്കണ്ട... പക്ഷെ സമ്മതിക്കുന്നു, നീ മിടുക്കനാണ്.',
    englishSubtitle:
      'Since you dragged every ’98 committee file into public talk, don’t expect easy favors at my desk... Still, even an old politician recognizes grit when he sees it.',
    choices: [{ label: 'Vellimala deserved honesty, Raghavan sir.', nextNodeId: null }],
  },
  panchayat_end_legend_1: {
    id: 'panchayat_end_legend_1',
    speaker: 'Raghavan (Panchayat Member)',
    speakerRole: 'Influential Panchayat Member • Kavala',
    malayalamText:
      'കവല ഒന്നിച്ച് നിൽക്കുമ്പോൾ പഞ്ചായത്തും ഒപ്പം നിൽക്കും! ചായക്കടയും വായനശാലയും ഇനി ആരും തൊടില്ല.',
    englishSubtitle:
      'When an entire village speaks with one voice, even I put my committee stamp behind it! No bypass tender will touch Chaya Kada or Vayanashala on my watch.',
    choices: [{ label: 'Glad we found common ground, sir.', nextNodeId: null }],
  },
  librarian_end_forgotten_1: {
    id: 'librarian_end_forgotten_1',
    speaker: 'Narayanan Nair (Old Librarian)',
    speakerRole: 'Old Librarian • Vayanashala',
    malayalamText:
      'വാതിലിന്റെ പകുതി പലകകൾ ഇപ്പോഴും ബാക്കിയാണ് മോനേ... പഴയ കത്തുകളിലെ മഷി ഇനിയും നിന്നെ കാത്തിരിക്കുന്നു.',
    englishSubtitle:
      'Only half the boards came off the upstairs shutters—too many letters and voices stayed untouched before Utsava ended. The reading room still waits if you ever linger longer.',
    choices: [{ label: 'I’ll open every shelf properly yet, sir.', nextNodeId: null }],
  },
};
