import type {
  DamageControlStage,
  KavalaTitleDef,
  KavalaTitleId,
  MissionStage,
} from '../types/game';

export const KAVALA_TITLES: readonly KavalaTitleDef[] = [
  {
    id: 'parcel_king',
    label: 'Parcel King',
    malayalamSubtitle: 'പാഴ്സൽ രാജാവ്',
    requirementText: 'Deliver the Mystery Parcel cleanly to Menon House.',
  },
  {
    id: 'chaya_champion',
    label: 'Chaya Champion',
    malayalamSubtitle: 'ചായ ചാമ്പ്യൻ',
    requirementText: 'Order 3+ teas/kattans at Chandran\'s Tea Shop with no unpaid debt.',
  },
  {
    id: 'kavala_detective',
    label: 'Kavala Detective',
    malayalamSubtitle: 'കവല ഡിറ്റക്ടീവ്',
    requirementText: 'Uncover 3 eavesdrop clues or solve the Kavala loudspeaker mystery.',
  },
  {
    id: 'parambu_messi',
    label: 'Parambu Messi',
    malayalamSubtitle: 'പറമ്പ് മെസ്സി',
    requirementText: 'Score a goal at Panchayat Football Ground.',
  },
  {
    id: 'current_kambi',
    label: 'Current Kambi',
    malayalamSubtitle: 'കറന്റ് കമ്പി',
    requirementText: 'Help light the Utsava Festival Ground lamps or reach 40+ Fame.',
  },
  {
    id: 'panchayat_problem_solver',
    label: 'Panchayat Problem Solver',
    malayalamSubtitle: 'പഞ്ചായത്ത് സമാധാനക്കാരൻ',
    requirementText: 'Clear your name in the Damage Control loudspeaker mission.',
  },
];

export const KAVALA_TITLE_MAP: Readonly<Record<KavalaTitleId, KavalaTitleDef>> = Object.fromEntries(
  KAVALA_TITLES.map((t) => [t.id, t]),
) as Readonly<Record<KavalaTitleId, KavalaTitleDef>>;

export interface TitleEvaluationInput {
  readonly missionStage: MissionStage;
  readonly damageControlStage: DamageControlStage;
  readonly teaPurchasedCount: number;
  readonly unpaidTeaCount: number;
  readonly discoveredClueIds: readonly string[];
  readonly footballGoalsScored: number;
  readonly festivalTasksCompleted: number;
  readonly fame: number;
}

export function evaluateUnlockedTitles(input: TitleEvaluationInput): readonly KavalaTitleId[] {
  const unlocked: KavalaTitleId[] = [];

  if (input.missionStage === 'completed') {
    unlocked.push('parcel_king');
  }
  if (input.teaPurchasedCount >= 3 && input.unpaidTeaCount === 0) {
    unlocked.push('chaya_champion');
  }
  if (input.discoveredClueIds.length >= 3 || input.damageControlStage === 'completed') {
    unlocked.push('kavala_detective');
  }
  if (input.footballGoalsScored >= 1) {
    unlocked.push('parambu_messi');
  }
  if (input.festivalTasksCompleted >= 1 || input.fame >= 40) {
    unlocked.push('current_kambi');
  }
  if (input.damageControlStage === 'completed') {
    unlocked.push('panchayat_problem_solver');
  }

  return unlocked;
}
