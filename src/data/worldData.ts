import type { BoxCollider, CylinderCollider, Vec3Tuple } from '../types/game';

export const VILLAGE_HALF_SIZE = 40;

export const PLAYER_SPAWN_POSITION: Vec3Tuple = [0, 0, 12];
export const PLAYER_SPAWN_YAW = 0; // Facing North (-Z) toward the junction

export const TEA_SHOP_POS: Vec3Tuple = [9.5, 0, -10.2];
export const PARCEL_COUNTER_POS: Vec3Tuple = [10.8, 0.98, -7.5];
export const PARCEL_INTERACT_POS: Vec3Tuple = [10.8, 0, -6.4];

export const KUNJUETTAN_POS: Vec3Tuple = [7.6, 0, -6.5];

export const BUS_STOP_POS: Vec3Tuple = [-10.5, 0, -7.2];

export const MENON_HOUSE_POS: Vec3Tuple = [13.5, 0, 11.5];
export const DELIVERY_DOOR_POS: Vec3Tuple = [13.5, 0, 6.9];

export const WEST_HOUSE_POS: Vec3Tuple = [-13.5, 0, 12.0];
export const NORTH_HOUSE_POS: Vec3Tuple = [-10.5, 0, -21.5];

export interface CoconutTreeData {
  readonly id: string;
  readonly position: Vec3Tuple;
  readonly height: number;
  readonly leanX: number;
  readonly leanZ: number;
  readonly rotationY: number;
}

export const COCONUT_TREES: readonly CoconutTreeData[] = [
  { id: 'tree_1', position: [15.8, 0, -6.5], height: 7.4, leanX: 0.45, leanZ: 0.25, rotationY: 0.4 },
  { id: 'tree_2', position: [17.5, 0, -14.0], height: 8.2, leanX: -0.35, leanZ: 0.3, rotationY: 1.8 },
  { id: 'tree_3', position: [4.8, 0, -16.5], height: 6.9, leanX: 0.25, leanZ: -0.3, rotationY: 2.5 },
  { id: 'tree_4', position: [-6.0, 0, -14.2], height: 7.8, leanX: -0.4, leanZ: 0.18, rotationY: 0.9 },
  { id: 'tree_5', position: [-17.5, 0, -11.5], height: 8.5, leanX: 0.3, leanZ: 0.4, rotationY: 3.1 },
  { id: 'tree_6', position: [-21.0, 0, 5.8], height: 7.1, leanX: 0.45, leanZ: -0.2, rotationY: 1.2 },
  { id: 'tree_7', position: [-7.2, 0, 7.0], height: 7.6, leanX: -0.28, leanZ: -0.35, rotationY: 4.1 },
  { id: 'tree_8', position: [-22.5, 0, 17.5], height: 8.4, leanX: 0.32, leanZ: 0.28, rotationY: 2.2 },
  { id: 'tree_9', position: [6.2, 0, 18.0], height: 7.9, leanX: -0.25, leanZ: 0.38, rotationY: 5.0 },
  { id: 'tree_10', position: [21.5, 0, 16.5], height: 8.8, leanX: -0.42, leanZ: -0.24, rotationY: 0.7 },
  { id: 'tree_11', position: [22.0, 0, 5.2], height: 7.2, leanX: 0.35, leanZ: 0.22, rotationY: 3.7 },
  { id: 'tree_12', position: [-5.5, 0, 23.0], height: 8.1, leanX: 0.22, leanZ: -0.4, rotationY: 1.5 },
  { id: 'tree_13', position: [12.0, 0, -24.0], height: 8.6, leanX: -0.38, leanZ: 0.3, rotationY: 2.9 },
  { id: 'tree_14', position: [-24.0, 0, -23.0], height: 7.5, leanX: 0.4, leanZ: 0.25, rotationY: 4.8 },
  { id: 'tree_15', position: [26.0, 0, -20.0], height: 8.0, leanX: -0.3, leanZ: -0.35, rotationY: 0.2 },
  { id: 'tree_16', position: [27.0, 0, 25.0], height: 8.7, leanX: -0.4, leanZ: 0.2, rotationY: 3.3 },
  { id: 'tree_17', position: [-28.0, 0, 26.0], height: 7.9, leanX: 0.32, leanZ: -0.28, rotationY: 1.9 },
  { id: 'tree_18', position: [5.5, 0, 29.0], height: 7.3, leanX: 0.26, leanZ: 0.32, rotationY: 5.4 },
];

export const STREET_LAMP_POSITIONS: readonly Vec3Tuple[] = [
  [-4.4, 0, -4.4],
  [4.4, 0, 4.4],
  [5.2, 0, -5.2],
  [9.0, 0, 4.4],
  [-5.2, 0, 14.5],
];

export const BOX_COLLIDERS: readonly BoxCollider[] = [
  // Tea Shop building & front counter
  { id: 'tea_shop_main', minX: 6.1, maxX: 12.9, minZ: -12.7, maxZ: -7.1, maxY: 3.6 },
  // Bus Stop shelter
  { id: 'bus_stop_shelter', minX: -13.2, maxX: -7.8, minZ: -8.5, maxZ: -6.0, maxY: 2.7 },
  // Menon House (Delivery target)
  { id: 'menon_house_body', minX: 9.4, maxX: 17.6, minZ: 8.1, maxZ: 15.0, maxY: 4.6 },
  // Menon House left & right compound walls (front gate opens at x: 11.4..15.6)
  { id: 'menon_wall_left', minX: 8.2, maxX: 11.3, minZ: 6.1, maxZ: 6.5, maxY: 1.3 },
  { id: 'menon_wall_right', minX: 15.7, maxX: 18.8, minZ: 6.1, maxZ: 6.5, maxY: 1.3 },
  // West House (Kuttan's Tharavadu)
  { id: 'west_house_body', minX: -17.6, maxX: -9.4, minZ: 8.6, maxZ: 15.4, maxY: 4.6 },
  // North House
  { id: 'north_house_body', minX: -14.2, maxX: -6.8, minZ: -25.2, maxZ: -17.8, maxY: 4.6 },
  // Junction Signpost
  { id: 'junction_signpost', minX: -4.85, maxX: -4.15, minZ: 4.15, maxZ: 4.85, maxY: 2.3 },
];

export const CYLINDER_COLLIDERS: readonly CylinderCollider[] = [
  // Kunjuettan NPC
  { id: 'npc_kunjuettan', x: KUNJUETTAN_POS[0], z: KUNJUETTAN_POS[2], radius: 0.45 },
  // Street lamps
  ...STREET_LAMP_POSITIONS.map((pos, index) => ({
    id: `lamp_${index}`,
    x: pos[0],
    z: pos[2],
    radius: 0.25,
  })),
  // Coconut tree trunks
  ...COCONUT_TREES.map((tree) => ({
    id: tree.id,
    x: tree.position[0],
    z: tree.position[2],
    radius: 0.38,
  })),
];
