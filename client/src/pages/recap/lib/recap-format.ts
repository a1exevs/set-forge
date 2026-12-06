import type { YearRecap } from '@entities/workout-session';
import type { Translate } from '@shared/lib';

type RecapRank = NonNullable<NonNullable<YearRecap['details']>['rank']['current']>;

const KILOGRAMS_PER_TONNE = 1000;
const MINUTES_PER_HOUR = 60;
const PERCENT = 100;
// Below ten a decimal still says something; above it the whole number reads better
const ONE_DECIMAL_BELOW = 10;

/** A figure of the recap rounded the same way on every slide and on the card. */
export const roundForDisplay = (value: number): number =>
  value < ONE_DECIMAL_BELOW ? Math.round(value * 10) / 10 : Math.round(value);

/** A weight of the recap as the user enters it — to the hundredth (61.25) — the same on the slides and on the card. */
export const roundWeight = (kilograms: number): number => Math.round(kilograms * 100) / 100;

/** A part of a whole in whole percent: 0 only for none and 100 only for all, so a part that is there never reads 0%. */
export const sharePercent = (fraction: number): number => {
  if (fraction <= 0) {
    return 0;
  }
  if (fraction >= 1) {
    return PERCENT;
  }
  return Math.min(PERCENT - 1, Math.max(1, Math.round(fraction * PERCENT)));
};

export const tonnesOf = (kilograms: number): number => kilograms / KILOGRAMS_PER_TONNE;

export const hoursOf = (minutes: number): number => minutes / MINUTES_PER_HOUR;

/** Every rank in the order of its threshold, the lowest first. */
export const RECAP_RANKS: readonly RecapRank[] = ['apprentice', 'smith', 'master-armourer', 'forge-legend'];

/**
 * The completed workouts of the covered year that bring each rank (AC-11 of #173), for the ladder only: the rank
 * itself comes from the server, whose year-recap constants are the source of these numbers.
 */
export const RECAP_RANK_THRESHOLDS: Record<RecapRank, number> = {
  apprentice: 10,
  smith: 50,
  'master-armourer': 120,
  'forge-legend': 200,
};

export const recapRankLabel = (rank: RecapRank, t: Translate): string => {
  switch (rank) {
    case 'apprentice':
      return t('recap.ranks.apprentice');
    case 'smith':
      return t('recap.ranks.smith');
    case 'master-armourer':
      return t('recap.ranks.masterArmourer');
    case 'forge-legend':
      return t('recap.ranks.forgeLegend');
    default:
      return rank;
  }
};
