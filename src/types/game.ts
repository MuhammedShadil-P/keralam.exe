export type Vec3Tuple = readonly [number, number, number];

export type TimeOfDay = 'day' | 'evening';

export type MissionStage =
  | 'not_started'
  | 'collect_parcel'
  | 'deliver_parcel'
  | 'completed';

export type InventoryItemId = 'tea_shop_parcel';

export interface InventoryItem {
  readonly id: InventoryItemId;
  readonly name: string;
  readonly description: string;
  readonly quantity: number;
}

export interface MissionDefinition {
  readonly id: string;
  readonly title: string;
  readonly giverName: string;
  readonly rewardMoney: number;
  readonly rewardReputation: number;
  readonly stageObjectives: Readonly<Record<MissionStage, string>>;
}

export type DialogueAction = 'accept_parcel_mission' | 'complete_delivery';

export interface DialogueChoice {
  readonly label: string;
  readonly nextNodeId: string | null;
  readonly action?: DialogueAction;
}

export interface DialogueNode {
  readonly id: string;
  readonly speaker: string;
  readonly speakerRole: string;
  readonly text: string;
  readonly choices: readonly DialogueChoice[];
}

export type DialogueTreeId =
  | 'kunjuettan_intro'
  | 'kunjuettan_waiting_pickup'
  | 'kunjuettan_carrying_parcel'
  | 'kunjuettan_after_delivery'
  | 'delivery_house_complete';

export interface BoxCollider {
  readonly id: string;
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
  readonly maxY?: number;
}

export interface CylinderCollider {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly radius: number;
}

export type InteractableKind = 'npc' | 'parcel' | 'delivery_door';

export interface InteractableInfo {
  readonly id: string;
  readonly kind: InteractableKind;
  readonly label: string;
  readonly position: Vec3Tuple;
  readonly radius: number;
}

export interface GameNotification {
  readonly id: number;
  readonly text: string;
  readonly tone: 'info' | 'success' | 'comedy';
}

export interface PlayerSnapshot {
  readonly position: Vec3Tuple;
  readonly isSprinting: boolean;
  readonly isGrounded: boolean;
}
