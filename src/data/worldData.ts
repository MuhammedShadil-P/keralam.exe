import type {
  BoxCollider,
  CylinderCollider,
  InteractableInfo,
  SlipperyMossZone,
  TownZone,
  Vec3Tuple,
} from '../types/game';

export const VILLAGE_HALF_SIZE = 54;

export const PLAYER_SPAWN_POSITION: Vec3Tuple = [0, 0, 12];

// 1 & 2. Kavala Junction & Chandran's Tea Shop (preserves Stage 1 mission flow)
export const TEA_SHOP_POS: Vec3Tuple = [9.5, 0, -10.2];
export const PARCEL_COUNTER_POS: Vec3Tuple = [10.8, 1.28, -7.7];
export const PARCEL_INTERACT_POS: Vec3Tuple = [10.8, 0, -6.4];
export const TEA_BLACKBOARD_POS: Vec3Tuple = [12.35, 0, -6.9];
export const TEA_BENCH_POS: Vec3Tuple = [7.95, 0, -6.4];
export const TEA_SHOP_COUNTER_POS: Vec3Tuple = [9.4, 0, -6.1];
export const KUNJUETTAN_POS: Vec3Tuple = [7.6, 0, -6.5];
export const KAVALA_LOUDSPEAKER_POS: Vec3Tuple = [-4.4, 0, -4.2];

// 3. KSRTC Bus Stop
export const BUS_STOP_POS: Vec3Tuple = [-10.5, 0, -7.2];

// 4. Vayanashala Reading Room (Two-story 1970s Kerala peetikappura)
export const VAYANASHALA_POS: Vec3Tuple = [-14.5, 0, -34.5];

// 5. Small Market
export const MARKET_CENTER_POS: Vec3Tuple = [34.0, 0, -12.5];

// 6. Football Ground
export const FOOTBALL_GROUND_POS: Vec3Tuple = [36.5, 0, 20.0];

// 7. Residential Streets
export const MENON_HOUSE_POS: Vec3Tuple = [13.5, 0, 11.5];
export const DELIVERY_DOOR_POS: Vec3Tuple = [13.5, 0, 6.9];
export const WEST_HOUSE_POS: Vec3Tuple = [-13.5, 0, 12.0];
export const LAKSHMI_HOUSE_POS: Vec3Tuple = [-14.5, 0, 32.5];
export const VARGHESE_HOUSE_POS: Vec3Tuple = [10.5, 0, 32.5];

// 8. Canal / Riverside
export const CANAL_X = -34.0;
export const CANAL_MAIN_BRIDGE_Z = 0;
export const CANAL_SOUTH_BRIDGE_Z = 22.0;

// 9. Festival Ground
export const FESTIVAL_GROUND_POS: Vec3Tuple = [18.0, 0, -39.5];

export interface CoconutTreeData {
  readonly id: string;
  readonly position: Vec3Tuple;
  readonly height: number;
  readonly leanX: number;
  readonly leanZ: number;
  readonly rotationY: number;
}

export const COCONUT_TREES: readonly CoconutTreeData[] = [
  // Kavala & Tea Shop area
  { id: 'tree_1', position: [15.8, 0, -6.5], height: 7.4, leanX: 0.45, leanZ: 0.25, rotationY: 0.4 },
  { id: 'tree_2', position: [17.5, 0, -14.8], height: 8.2, leanX: -0.35, leanZ: 0.3, rotationY: 1.8 },
  { id: 'tree_3', position: [4.8, 0, -17.5], height: 6.9, leanX: 0.25, leanZ: -0.3, rotationY: 2.5 },
  { id: 'tree_4', position: [-6.0, 0, -14.8], height: 7.8, leanX: -0.4, leanZ: 0.18, rotationY: 0.9 },
  { id: 'tree_5', position: [-18.5, 0, -12.0], height: 8.5, leanX: 0.3, leanZ: 0.4, rotationY: 3.1 },
  // Residential Streets
  { id: 'tree_6', position: [-22.0, 0, 6.5], height: 7.1, leanX: 0.45, leanZ: -0.2, rotationY: 1.2 },
  { id: 'tree_7', position: [-7.2, 0, 7.0], height: 7.6, leanX: -0.28, leanZ: -0.35, rotationY: 4.1 },
  { id: 'tree_8', position: [-22.5, 0, 16.5], height: 8.4, leanX: 0.32, leanZ: 0.28, rotationY: 2.2 },
  { id: 'tree_9', position: [5.5, 0, 17.5], height: 7.9, leanX: -0.25, leanZ: 0.38, rotationY: 5.0 },
  { id: 'tree_10', position: [19.0, 0, 16.0], height: 8.8, leanX: -0.42, leanZ: -0.24, rotationY: 0.7 },
  { id: 'tree_11', position: [-5.2, 0, 31.0], height: 8.1, leanX: 0.22, leanZ: -0.4, rotationY: 1.5 },
  { id: 'tree_12', position: [19.0, 0, 32.0], height: 8.3, leanX: -0.32, leanZ: 0.25, rotationY: 2.8 },
  { id: 'tree_13', position: [-23.0, 0, 33.0], height: 7.7, leanX: 0.35, leanZ: -0.25, rotationY: 4.2 },
  // Vayanashala & Festival Ground
  { id: 'tree_14', position: [-24.5, 0, -34.0], height: 8.2, leanX: 0.38, leanZ: 0.2, rotationY: 4.8 },
  { id: 'tree_15', position: [-6.5, 0, -41.0], height: 8.6, leanX: -0.32, leanZ: 0.28, rotationY: 2.9 },
  { id: 'tree_16', position: [6.2, 0, -35.0], height: 7.8, leanX: 0.28, leanZ: -0.3, rotationY: 1.1 },
  { id: 'tree_17', position: [30.5, 0, -36.5], height: 8.4, leanX: -0.35, leanZ: 0.22, rotationY: 3.4 },
  // Market & Football Ground
  { id: 'tree_18', position: [42.0, 0, -19.0], height: 8.0, leanX: -0.3, leanZ: -0.35, rotationY: 0.2 },
  { id: 'tree_19', position: [43.0, 0, 5.5], height: 7.6, leanX: 0.34, leanZ: 0.22, rotationY: 3.7 },
  { id: 'tree_20', position: [48.5, 0, 31.0], height: 8.7, leanX: -0.4, leanZ: 0.2, rotationY: 3.3 },
  // Canal & West Riverside (overarching palm tunnel inspired by monsoon road)
  { id: 'tree_21', position: [-27.5, 0, -18.0], height: 8.9, leanX: -0.46, leanZ: 0.18, rotationY: 1.9 },
  { id: 'tree_22', position: [-27.5, 0, 9.0], height: 8.4, leanX: -0.44, leanZ: -0.22, rotationY: 5.1 },
  { id: 'tree_23', position: [-41.0, 0, -10.5], height: 8.5, leanX: 0.45, leanZ: 0.2, rotationY: 2.4 },
  { id: 'tree_24', position: [-41.0, 0, 10.5], height: 8.1, leanX: 0.48, leanZ: -0.18, rotationY: 0.6 },
  { id: 'tree_25', position: [-41.5, 0, -29.0], height: 7.9, leanX: 0.4, leanZ: 0.28, rotationY: 3.9 },
  { id: 'tree_26', position: [-41.5, 0, 32.0], height: 8.2, leanX: 0.42, leanZ: -0.26, rotationY: 1.3 },
];

export const ELECTRIC_POLE_POSITIONS: readonly Vec3Tuple[] = [
  [-4.4, 0, -4.2],
  [4.4, 0, 4.2],
  [16.0, 0, -4.0],
  [21.0, 0, 4.0],
  [-18.0, 0, -4.0],
  [-26.5, 0, -4.0],
  [-44.0, 0, -4.0],
  [-4.2, 0, -18.0],
  [-4.2, 0, -30.0],
  [4.2, 0, 17.0],
  [20.5, 0, 18.0],
  [19.5, 0, -20.0],
];

// Consecutive pole index pairs connected by overhead power wires
export const WIRE_SPANS: readonly (readonly [number, number])[] = [
  [0, 4],
  [4, 5],
  [5, 6],
  [0, 7],
  [7, 8],
  [1, 2],
  [2, 3],
  [1, 9],
  [3, 10],
  [2, 11],
];

export const BOX_COLLIDERS: readonly BoxCollider[] = [
  // Chandran's Tea Shop
  { id: 'tea_shop_main', minX: 6.1, maxX: 12.9, minZ: -12.7, maxZ: -7.1, maxY: 3.8 },
  // Bus Stop shelter
  { id: 'bus_stop_shelter', minX: -13.2, maxX: -7.8, minZ: -8.5, maxZ: -6.0, maxY: 2.7 },
  // Vayanashala Reading Room (Two-story building + veranda pillars)
  { id: 'vayanashala_body', minX: -19.6, maxX: -9.4, minZ: -38.2, maxZ: -31.0, maxY: 6.2 },
  // Small Market Stalls (3 stalls facing West)
  { id: 'market_stall_1', minX: 33.6, maxX: 37.6, minZ: -18.5, maxZ: -15.1, maxY: 2.9 },
  { id: 'market_stall_2', minX: 33.6, maxX: 37.6, minZ: -14.2, maxZ: -10.8, maxY: 2.9 },
  { id: 'market_stall_3', minX: 33.6, maxX: 37.6, minZ: -9.9, maxZ: -6.5, maxY: 2.9 },
  // Football Ground Spectator Bench & Goalposts
  { id: 'football_bench', minX: 33.8, maxX: 39.2, minZ: 10.1, maxZ: 11.1, maxY: 0.9 },
  // Menon House (Delivery target) + compound walls
  { id: 'menon_house_body', minX: 9.4, maxX: 17.6, minZ: 8.1, maxZ: 15.0, maxY: 4.6 },
  { id: 'menon_wall_left', minX: 8.2, maxX: 11.3, minZ: 6.1, maxZ: 6.5, maxY: 1.3 },
  { id: 'menon_wall_right', minX: 15.7, maxX: 18.8, minZ: 6.1, maxZ: 6.5, maxY: 1.3 },
  // Kuttan Tharavadu
  { id: 'west_house_body', minX: -17.6, maxX: -9.4, minZ: 8.6, maxZ: 15.4, maxY: 4.6 },
  // Lakshmi Nivas & laterite front wall (gate open at x: -16.2..-12.8)
  { id: 'lakshmi_house_body', minX: -18.6, maxX: -10.4, minZ: 29.1, maxZ: 36.0, maxY: 4.6 },
  { id: 'lakshmi_wall_left', minX: -19.8, maxX: -16.4, minZ: 27.1, maxZ: 27.5, maxY: 1.3 },
  { id: 'lakshmi_wall_right', minX: -12.6, maxX: -9.2, minZ: 27.1, maxZ: 27.5, maxY: 1.3 },
  // Varghese Villa & laterite front wall (gate open at x: 8.8..12.2)
  { id: 'varghese_house_body', minX: 6.4, maxX: 14.6, minZ: 29.1, maxZ: 36.0, maxY: 4.6 },
  { id: 'varghese_wall_left', minX: 5.2, maxX: 8.6, minZ: 27.1, maxZ: 27.5, maxY: 1.3 },
  { id: 'varghese_wall_right', minX: 12.4, maxX: 15.8, minZ: 27.1, maxZ: 27.5, maxY: 1.3 },
  // Kavala Junction Signpost
  { id: 'junction_signpost', minX: -4.85, maxX: -4.15, minZ: 4.15, maxZ: 4.85, maxY: 2.3 },
  // Canal water channels (open across bridges at z: -3.2..+3.2 and z: +19.3..+24.7)
  { id: 'canal_water_north', minX: -38.6, maxX: -29.4, minZ: -54.0, maxZ: -3.2, maxY: 1.0 },
  { id: 'canal_water_mid', minX: -38.6, maxX: -29.4, minZ: 3.2, maxZ: 19.3, maxY: 1.0 },
  { id: 'canal_water_south', minX: -38.6, maxX: -29.4, minZ: 24.7, maxZ: 54.0, maxY: 1.0 },
  // Canal bridge wooden guard rails
  { id: 'bridge_main_rail_n', minX: -38.8, maxX: -29.2, minZ: -3.3, maxZ: -2.9, maxY: 1.1 },
  { id: 'bridge_main_rail_s', minX: -38.8, maxX: -29.2, minZ: 2.9, maxZ: 3.3, maxY: 1.1 },
  { id: 'bridge_south_rail_n', minX: -38.8, maxX: -29.2, minZ: 19.3, maxZ: 19.7, maxY: 1.1 },
  { id: 'bridge_south_rail_s', minX: -38.8, maxX: -29.2, minZ: 24.3, maxZ: 24.7, maxY: 1.1 },
  // Festival Ground Chenda stage & entrance archway pillars (4.4m opening in center)
  { id: 'festival_stage', minX: 14.5, maxX: 21.5, minZ: -47.2, maxZ: -43.8, maxY: 1.2 },
  { id: 'festival_arch_left', minX: 14.6, maxX: 15.6, minZ: -30.0, maxZ: -29.0, maxY: 3.6 },
  { id: 'festival_arch_right', minX: 20.4, maxX: 21.4, minZ: -30.0, maxZ: -29.0, maxY: 3.6 },
];

export const CYLINDER_COLLIDERS: readonly CylinderCollider[] = [
  // Kavala red postbox
  { id: 'kavala_postbox', x: 4.1, z: -4.1, radius: 0.3 },
  // Festival Ground center Nilavilakku pedestal
  { id: 'festival_lamp_base', x: FESTIVAL_GROUND_POS[0], z: FESTIVAL_GROUND_POS[2], radius: 0.55 },
  // Football goalpost uprights
  { id: 'goal_w_top', x: 26.8, z: 17.5, radius: 0.14 },
  { id: 'goal_w_bot', x: 26.8, z: 22.5, radius: 0.14 },
  { id: 'goal_e_top', x: 46.2, z: 17.5, radius: 0.14 },
  { id: 'goal_e_bot', x: 46.2, z: 22.5, radius: 0.14 },
  // Electric poles
  ...ELECTRIC_POLE_POSITIONS.map((pos, index) => ({
    id: `pole_${index}`,
    x: pos[0],
    z: pos[2],
    radius: 0.24,
  })),
  // Coconut tree trunks
  ...COCONUT_TREES.map((tree) => ({
    id: tree.id,
    x: tree.position[0],
    z: tree.position[2],
    radius: 0.38,
  })),
];

export const TOWN_ZONES: readonly TownZone[] = [
  {
    id: 'chandran_tea_shop',
    name: "Chandran's Tea Shop",
    malayalamName: 'ചന്ദ്രേട്ടന്റെ ചായക്കട',
    minX: 4.5,
    maxX: 16.5,
    minZ: -15.5,
    maxZ: -4.0,
  },
  {
    id: 'bus_stop',
    name: 'KSRTC Bus Stop',
    malayalamName: 'ബസ് സ്റ്റോപ്പ്',
    minX: -16.5,
    maxX: -5.5,
    minZ: -11.5,
    maxZ: -3.2,
  },
  {
    id: 'kavala_junction',
    name: 'Kavala Junction',
    malayalamName: 'കവല ജംഗ്ഷൻ',
    minX: -6.5,
    maxX: 6.5,
    minZ: -6.5,
    maxZ: 6.5,
  },
  {
    id: 'vayanashala',
    name: 'Vayanashala Reading Room',
    malayalamName: 'വായനശാല',
    minX: -24.0,
    maxX: -4.5,
    minZ: -44.0,
    maxZ: -21.0,
  },
  {
    id: 'festival_ground',
    name: 'Utsava Festival Ground',
    malayalamName: 'ഉത്സവ പറമ്പ്',
    minX: 5.0,
    maxX: 32.0,
    minZ: -52.0,
    maxZ: -27.0,
  },
  {
    id: 'small_market',
    name: 'Chanthapadi Market',
    malayalamName: 'ചെറിയ മാർക്കറ്റ്',
    minX: 22.0,
    maxX: 44.0,
    minZ: -22.0,
    maxZ: -3.5,
  },
  {
    id: 'football_ground',
    name: 'Panchayat Football Ground',
    malayalamName: 'ഫുട്ബോൾ ഗ്രൗണ്ട്',
    minX: 23.0,
    maxX: 52.0,
    minZ: 7.0,
    maxZ: 34.0,
  },
  {
    id: 'canal_riverside',
    name: 'Canal & Riverside',
    malayalamName: 'തോട് & കനാൽ കര',
    minX: -54.0,
    maxX: -25.0,
    minZ: -54.0,
    maxZ: 54.0,
  },
  {
    id: 'residential_streets',
    name: 'Residential Streets',
    malayalamName: 'വീട്ടുവഴികൾ',
    minX: -24.5,
    maxX: 22.5,
    minZ: 4.5,
    maxZ: 46.0,
  },
];

export function resolveTownZone(x: number, z: number): string {
  for (const zone of TOWN_ZONES) {
    if (x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ) {
      return `${zone.name} (${zone.malayalamName})`;
    }
  }
  return 'Kavala Town Roads';
}

export const LANDMARK_INTERACTABLES: readonly InteractableInfo[] = [
  {
    id: 'landmark_vayanashala',
    kind: 'landmark',
    label: 'Read Vayanashala Notice Board',
    position: [-14.5, 0, -29.6],
    radius: 3.1,
    inspectionMessage:
      'Vayanashala Bulletin: "Today\'s newspaper occupied by Unniyettan since 7:15 AM."',
  },
  {
    id: 'landmark_bus_stop',
    kind: 'bus_stop_board',
    label: 'KSRTC Bus Stop & Town Routes',
    position: [-10.5, 0, -5.2],
    radius: 2.8,
    inspectionMessage:
      'KSRTC Notice: "Fast-travel town shuttle ready! ₹10 per ride across Kavala landmarks."',
  },
  {
    id: 'landmark_market',
    kind: 'landmark',
    label: 'Inspect Market Banana & Spice Stall',
    position: [32.2, 0, -16.8],
    radius: 2.8,
    inspectionMessage:
      'Fresh Nendran bananas, peppercorns, and terracotta pots — "Today only, special price!"',
  },
  {
    id: 'landmark_canal_bridge',
    kind: 'landmark',
    label: 'Look Over the Canal Bridge',
    position: [-34.0, 0, 0],
    radius: 3.2,
    inspectionMessage:
      'Cool breeze over the duckweed canal! Two egrets are judging your sprinting posture.',
  },
];

export const VAYANASHALA_CARROM_POS: Vec3Tuple = [-17.4, 0, -30.2];
export const COMEDY_CHAIR_POS: Vec3Tuple = [-16.0, 0, -29.7];
export const FESTIVAL_MIC_POS: Vec3Tuple = [18.0, 0.5, -43.0];
export const MARKET_SHOP_POS: Vec3Tuple = [31.5, 0, -12.5];

export const WRONG_DELIVERY_HOUSES: readonly {
  readonly id: string;
  readonly name: string;
  readonly position: Vec3Tuple;
}[] = [
  { id: 'wrong_kuttan', name: 'Kuttan Tharavadu', position: [-13.5, 0, 8.2] },
  { id: 'wrong_lakshmi', name: 'Lakshmi Nivas', position: [-14.5, 0, 28.0] },
  { id: 'wrong_varghese', name: 'Varghese Villa', position: [10.5, 0, 28.0] },
];

export const SLIPPERY_MOSS_ZONES: readonly SlipperyMossZone[] = [
  { id: 'moss_kavala_se', position: [4.8, 0, 2.0], radius: 1.65 },
  { id: 'moss_teashop_road', position: [7.6, 0, -1.9], radius: 1.55 },
  { id: 'moss_west_road', position: [-17.5, 0, 0.9], radius: 1.65 },
  { id: 'moss_vayanashala_lane', position: [-6.5, 0, -23.8], radius: 1.55 },
];
