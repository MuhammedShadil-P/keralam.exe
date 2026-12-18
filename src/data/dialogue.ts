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
  story_ch2_photo_1: {
    id: 'story_ch2_photo_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Your Uncle & Chronicler • Vellimala',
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

  // Chapter 4 -> 5 (Appu / Chaos Readiness)
  story_ch4_ready_1: {
    id: 'story_ch4_ready_1',
    speaker: 'Appu',
    speakerRole: 'Navodaya Club Organizer',
    malayalamText:
      'പൊളിച്ചു മച്ചാനേ! വെള്ളിമല ഉത്സവത്തിന് റെഡിയായി! ഇനി ചായക്കടയിൽ പോയി ചന്ദ്രേട്ടനോട് 1998-ലെ സത്യം ചോദിക്കൂ.',
    englishSubtitle:
      'Polichu machane! Look around—you carried half of Vellimala on your back and Festival Readiness is roaring! Before the Utsava drums begin, go talk to Chandrettan at the Tea Shop about 1998.',
    choices: [
      {
        label: 'Begin Chapter 5: Confront the Truth at Chaya Kada.',
        nextNodeId: null,
        action: 'advance_chapter_5',
      },
    ],
  },

  // Chapter 5 -> 6 (Chandrettan Reveals the Truth + Branching Resolution)
  story_ch5_truth_1: {
    id: 'story_ch5_truth_1',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'അന്ന് പ്രളയത്തിൽ സരസ്വതി ടീച്ചറുടെ വീടിന്റെ മേൽക്കൂര വീണപ്പോൾ, ടീച്ചറുടെ അഭിമാനം നോക്കി നമ്മൾ ആ പണം രഹസ്യമായി കൊടുത്തതായിരുന്നു...',
    englishSubtitle:
      'Sit down, monu. When the ’98 flood crushed Saraswathi Teacher’s roof right before exams, Kunjuettan and I quietly paid her carpenter with that ₹4,200—and stayed silent so nobody pitied her. I took the blame instead.',
    choices: [
      {
        label: '[Reconcile Quietly] Bring Unniyettan & Chandrettan together peacefully over tea.',
        nextNodeId: 'story_ch5_mediate_done',
        action: 'resolve_dispute_mediate',
      },
      {
        label: '[Honor Openly] Tell all of Vellimala so everyone honors Chandrettan & clears his name!',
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
      'നിന്റെ നന്മയ്ക്ക് നന്ദി മോനേ. കുഞ്ഞുവേട്ടനോട് പോയി പറയൂ—വായനശാലയുടെ പുതിയ ഭാവി തീരുമാനിക്കാൻ സമയമായി.',
    englishSubtitle:
      'Thank you for keeping our old pride gentle, monu. Head over to Kunjuettan at Kavala—it is time for Chapter 6 and Vayanashala’s new chapter.',
    choices: [{ label: 'Proceed to Chapter 6: The Last Local.', nextNodeId: null }],
  },
  story_ch5_expose_done: {
    id: 'story_ch5_expose_done',
    speaker: 'Chandrettan',
    speakerRole: "Chandran's Tea Shop Owner",
    malayalamText:
      'അയ്യോ—നാട് മുഴുവൻ അറിഞ്ഞാൽ സരസ്വതി ടീച്ചർ കരയും... പക്ഷേ സത്യത്തിന് മുന്നിൽ നിൽക്കാൻ നിന്റെ ധൈര്യം സമ്മതിച്ചു. കുഞ്ഞുവേട്ടനെ കാണൂ!',
    englishSubtitle:
      'Ayyo—the whole bazaar is cheering and raising a tea-boiler fund already! You have real courage, monu. Meet Kunjuettan for Chapter 6 and decide Vayanashala’s future!',
    choices: [{ label: 'Proceed to Chapter 6: The Last Local.', nextNodeId: null }],
  },

  // Chapter 6 Finale Decision (Vayanashala Purpose -> Tailored Cinematic Ending)
  story_ch6_finale_1: {
    id: 'story_ch6_finale_1',
    speaker: 'Kunjuettan',
    speakerRole: 'Your Uncle & Chronicler • Vellimala',
    malayalamText:
      'ഉത്സവ വിളക്കുകൾ കത്തിത്തുടങ്ങി! നമ്മുടെ വെള്ളിമല വായനശാല ഇനി ഏത് രൂപത്തിൽ നാടിനായി തുറക്കണമെന്ന് നീ പറയൂ, ലാസ്റ്റ് ലോക്കൽ!',
    englishSubtitle:
      'The Utsava lamps are glowing across Vellimala! Neighbors, classmates, and tea-bench gossips are all listening to you—how should we reopen the Vayanashala Reading Room tonight?',
    choices: [
      {
        label: 'Reopen as a Heritage Library & Village Archive (Preserve Vellimala History)',
        nextNodeId: null,
        action: 'choose_purpose_library',
      },
      {
        label: 'Transform it into a Youth Cultural & Carrom Club (For Appu, Meera & Roshith)',
        nextNodeId: null,
        action: 'choose_purpose_youth_hub',
      },
      {
        label: 'Keep it a Quiet Monsoon Reading Sanctuary (Peaceful Reflections)',
        nextNodeId: null,
        action: 'choose_purpose_archive',
      },
    ],
  },
};
