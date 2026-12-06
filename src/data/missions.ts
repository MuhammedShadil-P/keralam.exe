import type { MissionDefinition } from '../types/game';

export const FIRST_MISSION: MissionDefinition = {
  id: 'tea_shop_parcel',
  title: 'Chaya Kada Express',
  giverName: 'Kunjuettan',
  rewardMoney: 150,
  rewardReputation: 12,
  stageObjectives: {
    not_started: 'Talk to Kunjuettan outside the Chaya Kada (Tea Shop).',
    collect_parcel: 'Pick up the Mystery Parcel from the Tea Shop counter.',
    deliver_parcel: 'Deliver the parcel to Menon House (southeast tiled house).',
    completed: 'Mission complete! Check back with Kunjuettan or explore the village.',
  },
};
