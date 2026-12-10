import type { HomeDecorId, HomeDecorItemDef, Vec3Tuple } from '../types/game';

export const HOME_DECOR_PORCH_POS: Vec3Tuple = [-11.1, 0, 8.8];
export const MAX_SAVED_PHOTOS = 8;

export const HOME_DECOR_CATALOG: readonly HomeDecorItemDef[] = [
  {
    id: 'decor_nilavilakku',
    name: 'Brass Nilavilakku Lamp',
    malayalamName: 'ഓട്ടു നിലവിളക്ക്',
    price: 45,
    description: 'Glowing five-wick traditional brass veranda lamp that lights up every evening.',
    accentColor: '#e0a938',
  },
  {
    id: 'decor_pookkalam',
    name: 'Athappookkalam Floral Rug',
    malayalamName: 'അത്തപ്പൂക്കളം',
    price: 35,
    description: 'Vibrant concentric marigold, jasmine, and rose welcome mat on the front step.',
    accentColor: '#f59e0b',
  },
  {
    id: 'decor_toranam',
    name: 'Mango-Leaf Toranam',
    malayalamName: 'മാവില തോരണം',
    price: 25,
    description: 'Fresh mango leaves & marigold festive doorway garland.',
    accentColor: '#3ca350',
  },
  {
    id: 'decor_wall_art',
    name: 'Kathakali Mural Frame',
    malayalamName: 'കഥകളി ചുമർചിത്രം',
    price: 60,
    description: 'Hand-carved teak frame featuring vivid Kerala mural pigments on the veranda wall.',
    accentColor: '#d9483b',
  },
  {
    id: 'decor_teak_swing',
    name: 'Teak Veranda Oonjal Bench',
    malayalamName: 'തേക്ക് ഊഞ്ഞാൽ ബെഞ്ച്',
    price: 85,
    description: 'Polished Nilambur teak veranda bench-swing for watching monsoon rains.',
    accentColor: '#8f4d27',
  },
];

export const HOME_DECOR_MAP: Readonly<Record<HomeDecorId, HomeDecorItemDef>> = Object.fromEntries(
  HOME_DECOR_CATALOG.map((item) => [item.id, item]),
) as Readonly<Record<HomeDecorId, HomeDecorItemDef>>;

export interface KsrtcBusStopRoute {
  readonly id: string;
  readonly name: string;
  readonly malayalamName: string;
  readonly description: string;
  readonly fare: number;
  readonly arrivalPos: Vec3Tuple;
  readonly arrivalYaw: number;
  readonly isHomeRoute?: boolean;
}

export const KSRTC_BUS_ROUTES: readonly KsrtcBusStopRoute[] = [
  {
    id: 'stop_kavala',
    name: 'Kavala Junction Main Stop',
    malayalamName: 'കവല ജംഗ്ഷൻ',
    description: "Drop right beside the KSRTC Shelter & Chandran's Chaya Kada.",
    fare: 10,
    arrivalPos: [-8.5, 0, -4.4],
    arrivalYaw: 0,
  },
  {
    id: 'stop_vayanashala',
    name: 'Vayanashala & Festival Lane',
    malayalamName: 'വായനശാല പറമ്പ്',
    description: 'North cultural lane near Vayanashala Carrom room & Utsava ground.',
    fare: 10,
    arrivalPos: [-6.0, 0, -24.0],
    arrivalYaw: Math.PI,
  },
  {
    id: 'stop_market',
    name: 'Chanthapadi Market Loop',
    malayalamName: 'ചന്തപ്പടി മാർക്കറ്റ്',
    description: 'East lane outside the spice, banana, and provisions stalls.',
    fare: 10,
    arrivalPos: [25.0, 0, -12.5],
    arrivalYaw: -Math.PI / 2,
  },
  {
    id: 'stop_football',
    name: 'Panchayat Football Ground',
    malayalamName: 'ഫുട്ബോൾ ഗ്രൗണ്ട്',
    description: 'Direct drop at the Kavala Eleven penalty pitch sidelines.',
    fare: 10,
    arrivalPos: [24.0, 0, 20.0],
    arrivalYaw: -Math.PI / 2,
  },
  {
    id: 'stop_tharavadu',
    name: 'Residential Tharavadu Home',
    malayalamName: 'വീട്ടുവഴി തറവാട്',
    description: 'Last stop along the residential lane beside Kuttan Tharavadu & Menon House.',
    fare: 10,
    arrivalPos: [-5.5, 0, 12.0],
    arrivalYaw: Math.PI / 2,
    isHomeRoute: true,
  },
];
