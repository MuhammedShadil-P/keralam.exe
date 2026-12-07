import type {
  EquippedCosmetics,
  InventoryCategory,
  InventoryItem,
  InventoryItemId,
  ShopId,
  ShopItemDef,
} from '../types/game';

export const DEFAULT_EQUIPPED_COSMETICS: EquippedCosmetics = {
  munduColor: '#f6f3e8',
  kasavuColor: '#d4a23d',
  shirtColor: '#e09f3e',
  thorthuColor: '#f7f4ea',
  hasShades: false,
};

export const INVENTORY_CATEGORY_LABELS: Readonly<Record<InventoryCategory, string>> = {
  parcel: 'Parcels',
  snack: 'Tea & Snacks',
  collectible: 'Collectibles',
  mission: 'Mission Objects',
  festival: 'Festival Items',
  cosmetic: 'Cosmetics',
};

export interface ItemCatalogEntry {
  readonly id: InventoryItemId;
  readonly name: string;
  readonly category: InventoryCategory;
  readonly description: string;
  readonly actionLabel: string;
}

export const ITEM_CATALOG: Readonly<Record<InventoryItemId, ItemCatalogEntry>> = {
  tea_shop_parcel: {
    id: 'tea_shop_parcel',
    name: 'Mystery Parcel',
    category: 'parcel',
    description:
      'Heavy brown-paper bundle tied with coir twine for Saraswathi Teacher at Menon House (SE Residential Lane).',
    actionLabel: 'Inspect Label',
  },
  snack_parcel: {
    id: 'snack_parcel',
    name: 'Pazhampori & Fish Parcel',
    category: 'snack',
    description:
      'Crispy golden banana fritters & spiced fried fish wrapped in banana leaf. Kavala crows love the aroma!',
    actionLabel: 'Eat Snack (+Respect)',
  },
  item_chaya: {
    id: 'item_chaya',
    name: 'Meter Chaya Flask',
    category: 'snack',
    description:
      'Frothy piping-hot milk tea pulled a full meter high by Chandrettan. Instantly warms you up in monsoon rain.',
    actionLabel: 'Sip Chaya (Warm Up)',
  },
  item_kattan: {
    id: 'item_kattan',
    name: 'Spiced Kattan Chaya',
    category: 'snack',
    description:
      'Black tea brewed with crushed cardamom, ginger, and palm jaggery. Keeps night gossip sharp.',
    actionLabel: 'Drink Kattan',
  },
  item_parippu_vada: {
    id: 'item_parippu_vada',
    name: 'Crunchy Parippu Vada',
    category: 'snack',
    description:
      'Hot lentil fritters crisped with curry leaves & shallots straight off the iron kadai.',
    actionLabel: 'Eat Vada (+Respect)',
  },
  item_banana_chips: {
    id: 'item_banana_chips',
    name: 'Nendran Banana Chips',
    category: 'snack',
    description:
      'Golden-salted Ethakka upperi fried in pure coconut oil from Chanthapadi Market.',
    actionLabel: 'Crunch Chips',
  },
  carrom_striker: {
    id: 'carrom_striker',
    name: "Unniyettan's Ivory Striker",
    category: 'collectible',
    description:
      'Smooth antique tournament carrom striker lost behind the Vayanashala wooden stairs.',
    actionLabel: 'Admire Shine',
  },
  festival_brass_badge: {
    id: 'festival_brass_badge',
    name: 'Utsava Brass Badge',
    category: 'collectible',
    description:
      'Engraved Navodaya Club festival crest found beside the Chenda drum stage at Utsava Ground.',
    actionLabel: 'Polish Crest',
  },
  collectible_bus_ticket: {
    id: 'collectible_bus_ticket',
    name: '1994 KSRTC Pink Bus Ticket',
    category: 'collectible',
    description:
      'Stamped Thrissur-to-Kavala ₹2.50 pink paper stub kept dry under the KSRTC shelter bench.',
    actionLabel: 'Inspect Punch Marks',
  },
  collectible_vintage_coin: {
    id: 'collectible_vintage_coin',
    name: '1968 Vintage Brass Anna Coin',
    category: 'collectible',
    description:
      'Tarnished square-rimmed brass coin resting neatly on the South Canal laterite steps.',
    actionLabel: 'Flip Coin',
  },
  collectible_football_card: {
    id: 'collectible_football_card',
    name: 'Classic Sevens Football Card',
    category: 'collectible',
    description:
      'Laminated matchday card of legendary "Black Pearl" local striker tucked under the turf bench.',
    actionLabel: 'Check Career Stats',
  },
  collectible_phone_charm: {
    id: 'collectible_phone_charm',
    name: 'Kasavu Retro Phone Lanyard',
    category: 'collectible',
    description:
      'Woven gold-border strap accessory made for 2000s candybar keypad phones like Kavala 3310.',
    actionLabel: 'Attach to Kavala 3310',
  },
  item_vintage_cassette: {
    id: 'item_vintage_cassette',
    name: '1988 Onam Audio Cassette',
    category: 'collectible',
    description:
      'Classic Malayalam melody cassette kept on the top shelf at Chanthapadi Market.',
    actionLabel: 'Hum Tune (+Fame)',
  },
  item_crow_evidence: {
    id: 'item_crow_evidence',
    name: 'Snapped Wire & Crow Feather',
    category: 'mission',
    description:
      'Physical proof from the Kavala loudspeaker pole clearing you of the Damage Control rumor.',
    actionLabel: 'Review Proof',
  },
  item_chenda_sticks: {
    id: 'item_chenda_sticks',
    name: 'Teak Chenda Kol Sticks',
    category: 'festival',
    description:
      'Hand-turned tamarind & teak festival drumsticks carved for Utsava Ground stage beats.',
    actionLabel: 'Practice Beat (+Fame)',
  },
  item_vilakku_oil: {
    id: 'item_vilakku_oil',
    name: 'Pure Brass Lamp Oil',
    category: 'festival',
    description:
      'Small bottle of traditional sesame oil for lighting the Nilavilakku during power cuts.',
    actionLabel: 'Inspect Oil Bottle',
  },
  cosmetic_royal_kasavu: {
    id: 'cosmetic_royal_kasavu',
    name: 'Royal Violet Kasavu Mundu',
    category: 'cosmetic',
    description:
      'Handloom cream mundu woven with a gleaming purple-and-gold temple border.',
    actionLabel: 'Equip / Unequip',
  },
  cosmetic_blue_shirt: {
    id: 'cosmetic_blue_shirt',
    name: 'Malabar Indigo Linen Shirt',
    category: 'cosmetic',
    description:
      'Breezy deep-blue cotton shirt worn by Kavala union presidents & festival captains.',
    actionLabel: 'Equip / Unequip',
  },
  cosmetic_crimson_thorthu: {
    id: 'cosmetic_crimson_thorthu',
    name: 'Crimson Shoulder Thorthu',
    category: 'cosmetic',
    description:
      'Vibrant ruby-striped cotton thorthu draped cleanly over your shoulder.',
    actionLabel: 'Equip / Unequip',
  },
  cosmetic_aviators: {
    id: 'cosmetic_aviators',
    name: 'Vintage Kavala Aviators',
    category: 'cosmetic',
    description:
      'Iconic dark gold-rimmed Malayalam superstar sunglasses for Kavala junction strolls.',
    actionLabel: 'Equip / Unequip',
  },
};

export const SHOP_METADATA: Readonly<
  Record<
    ShopId,
    {
      readonly title: string;
      readonly malayalamSubtitle: string;
      readonly ownerName: string;
      readonly openHoursLabel: string;
    }
  >
> = {
  chaya_kada: {
    title: "Chandran's Chaya Kada",
    malayalamSubtitle: 'ചന്ദ്രേട്ടന്റെ ചായക്കട • Kadam Accepted',
    ownerName: 'Chandrettan',
    openHoursLabel: 'Open Day, Evening & Late Night',
  },
  market_stall: {
    title: 'Chanthapadi Market & Variety Store',
    malayalamSubtitle: 'ചന്തപ്പടി മാർക്കറ്റ് • Cash Only',
    ownerName: 'Hameedikka',
    openHoursLabel: 'Open Day & Evening (Closed at Night)',
  },
};

export function isShopOpenNow(shopId: ShopId, timeOfDay: 'day' | 'evening' | 'night'): boolean {
  if (shopId === 'chaya_kada') return true;
  return timeOfDay !== 'night';
}

export const SHOP_CATALOG: readonly ShopItemDef[] = [
  // Chandran's Tea Shop (supports Kadam credit on tea & selected snacks)
  {
    id: 'item_chaya',
    shopId: 'chaya_kada',
    name: 'Meter Chaya Flask',
    malayalamName: 'മീറ്റർ ചായ',
    category: 'snack',
    price: 12,
    supportsCredit: true,
    description: 'Steaming Kerala milk tea. Clears monsoon chill!',
  },
  {
    id: 'item_kattan',
    shopId: 'chaya_kada',
    name: 'Spiced Kattan Chaya',
    malayalamName: 'കട്ടൻ ചായ',
    category: 'snack',
    price: 10,
    supportsCredit: true,
    description: 'Ginger-cardamom black tea for long bench chats.',
  },
  {
    id: 'item_parippu_vada',
    shopId: 'chaya_kada',
    name: 'Hot Parippu Vada',
    malayalamName: 'പരിപ്പുവട',
    category: 'snack',
    price: 8,
    supportsCredit: true,
    description: 'Crispy lentil fritter straight from the kadai.',
  },
  {
    id: 'snack_parcel',
    shopId: 'chaya_kada',
    name: 'Pazhampori & Fish Parcel',
    malayalamName: 'പഴംപൊരി & മീൻ പൊതി',
    category: 'snack',
    price: 15,
    supportsCredit: true,
    description: 'Takeaway banana-leaf parcel (watch out for crows outside!).',
  },
  // Chanthapadi Market & Variety Store (cash-only provisions, collectibles, festival & cosmetics)
  {
    id: 'item_banana_chips',
    shopId: 'market_stall',
    name: 'Nendran Banana Chips',
    malayalamName: 'നേന്ത്രക്കായ വറുത്തത്',
    category: 'snack',
    price: 14,
    supportsCredit: false,
    description: 'Crunchy golden chips packed in Chanthapadi Market.',
  },
  {
    id: 'item_chenda_sticks',
    shopId: 'market_stall',
    name: 'Teak Chenda Kol Sticks',
    malayalamName: 'ചെണ്ടക്കോൽ',
    category: 'festival',
    price: 20,
    supportsCredit: false,
    description: 'Practice Utsava festival drum beats for extra Fame.',
  },
  {
    id: 'item_vilakku_oil',
    shopId: 'market_stall',
    name: 'Pure Brass Lamp Oil',
    malayalamName: 'നിലവിളക്ക് എണ്ണ',
    category: 'festival',
    price: 16,
    supportsCredit: false,
    description: 'Traditional sesame oil flask for festival lighting.',
  },
  {
    id: 'item_vintage_cassette',
    shopId: 'market_stall',
    name: '1988 Onam Audio Cassette',
    malayalamName: 'ഓണം കാസറ്റ്',
    category: 'collectible',
    price: 45,
    supportsCredit: false,
    description: 'Rare nostalgic Malayalam soundtrack tape from the top shelf.',
  },
  {
    id: 'cosmetic_royal_kasavu',
    shopId: 'market_stall',
    name: 'Royal Violet Kasavu Mundu',
    malayalamName: 'വയലറ്റ് കസവ് മുണ്ട്',
    category: 'cosmetic',
    price: 30,
    supportsCredit: false,
    description: 'Upgrades your 3D mundu border to royal violet & cream.',
    cosmeticSlot: 'mundu',
    cosmeticValue: '#6d28d9',
  },
  {
    id: 'cosmetic_blue_shirt',
    shopId: 'market_stall',
    name: 'Malabar Indigo Linen Shirt',
    malayalamName: 'ഇൻഡിഗോ ഷർട്ട്',
    category: 'cosmetic',
    price: 25,
    supportsCredit: false,
    description: 'Changes your 3D shirt to crisp Malabar indigo blue.',
    cosmeticSlot: 'shirt',
    cosmeticValue: '#28588f',
  },
  {
    id: 'cosmetic_crimson_thorthu',
    shopId: 'market_stall',
    name: 'Crimson Shoulder Thorthu',
    malayalamName: 'ചുവപ്പ് തോർത്ത്',
    category: 'cosmetic',
    price: 20,
    supportsCredit: false,
    description: 'Upgrades your shoulder thorthu to festive ruby crimson.',
    cosmeticSlot: 'thorthu',
    cosmeticValue: '#b82828',
  },
  {
    id: 'cosmetic_aviators',
    shopId: 'market_stall',
    name: 'Vintage Kavala Aviators',
    malayalamName: 'കൂളിംഗ് ഗ്ലാസ്',
    category: 'cosmetic',
    price: 35,
    supportsCredit: false,
    description: 'Equips dark superstar sunglasses on your 3D character.',
    cosmeticSlot: 'shades',
    cosmeticValue: 'true',
  },
];

export function makeInventoryItem(id: InventoryItemId, quantity = 1): InventoryItem {
  const entry = ITEM_CATALOG[id];
  return {
    id,
    name: entry.name,
    category: entry.category,
    description: entry.description,
    quantity,
    actionLabel: entry.actionLabel,
  };
}
