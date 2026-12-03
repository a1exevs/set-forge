import type { YearRecap } from '@entities/workout-session';
import { formatNumber, type Language, type Translate } from '@shared/lib';

type RecapDetails = NonNullable<YearRecap['details']>;
type RecapRank = NonNullable<RecapDetails['rank']['current']>;

export type RecapSummaryItem = { key: string; label: string; value: string };

export type RecapSummary = {
  heading: string;
  /** The rank of the year, or how many workouts are left to the first one (D-2 of the task). */
  rank: string;
  /** A figure without data is left out. */
  items: RecapSummaryItem[];
};

const KILOGRAMS_PER_TONNE = 1000;
const MINUTES_PER_HOUR = 60;
// Below ten a decimal still says something; above it the whole number reads better
const ONE_DECIMAL_BELOW = 10;

const roundForDisplay = (value: number): number =>
  value < ONE_DECIMAL_BELOW ? Math.round(value * 10) / 10 : Math.round(value);

const recapRankLabel = (rank: RecapRank, t: Translate): string => {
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

/** The figures of the summary card, ready to show, from the full version of a recap. */
export function buildRecapSummary(
  recap: YearRecap,
  details: RecapDetails,
  t: Translate,
  language: Language,
): RecapSummary {
  const number = (value: number): string => formatNumber(value, language);
  const items: RecapSummaryItem[] = [
    { key: 'workouts', label: t('recap.summary.workouts'), value: number(recap.workouts) },
  ];

  if (details.tonnage && details.tonnage.kilograms > 0) {
    const tonnes = roundForDisplay(details.tonnage.kilograms / KILOGRAMS_PER_TONNE);
    items.push({
      key: 'tonnage',
      label: t('recap.summary.tonnage'),
      value: t('recap.summary.tonnes', { value: number(tonnes) }),
    });
  }
  if (details.minutes > 0) {
    const hours = roundForDisplay(details.minutes / MINUTES_PER_HOUR);
    items.push({
      key: 'time',
      label: t('recap.summary.time'),
      value: t('recap.summary.hours', { value: number(hours) }),
    });
  }
  if (details.streak.weeks > 0) {
    items.push({
      key: 'streak',
      label: t('recap.summary.streak'),
      value: t('recap.summary.weeks', { count: details.streak.weeks }),
    });
  }
  if (details.favourite) {
    items.push({ key: 'favourite', label: t('recap.summary.favourite'), value: details.favourite.name });
  }
  if (details.progress) {
    items.push({
      key: 'growth',
      label: t('recap.summary.growth'),
      value: t('recap.summary.growthValue', {
        name: details.progress.name,
        kilograms: number(details.progress.toKilograms - details.progress.fromKilograms),
      }),
    });
  }

  const { current, workoutsToNext } = details.rank;
  const rank = current ? recapRankLabel(current, t) : t('recap.summary.toApprentice', { count: workoutsToNext ?? 0 });

  return { heading: t('recap.summary.heading', { year: recap.year }), rank, items };
}
