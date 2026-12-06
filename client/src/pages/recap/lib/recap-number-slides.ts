import type { YearRecap } from '@entities/workout-session';
import { formatDate, formatNumber, type Language, type Translate } from '@shared/lib';

import {
  compareWith,
  RECAP_FILM_MINUTES,
  RECAP_MAX_FILM_REELS,
  RECAP_MAX_TONNAGE_ICONS,
  RECAP_TONNAGE_ICON,
  RECAP_TONNAGE_UNIT_KILOGRAMS,
  type RecapComparison,
} from './recap-comparisons';
import { hoursOf, RECAP_RANK_THRESHOLDS, RECAP_RANKS, recapRankLabel, roundForDisplay, tonnesOf } from './recap-format';

type RecapDetails = NonNullable<YearRecap['details']>;
type RecapRank = (typeof RECAP_RANKS)[number];

/** A big number of a slide: counted up from zero, drawn through `format`, with its unit beside it. */
export type RecapFigure = { value: number; format: (value: number) => string; unit: string };

export type RecapWorkoutsView = {
  workouts: RecapFigure;
  weeks: string;
  /** One cell per week of the covered year, `true` for a week with a workout. */
  weekCells: boolean[];
  months: string[];
};

type RecapComparisonView = { text: string; icons: number[]; overflow: string | null };

export type RecapTonnageView = {
  tonnes: RecapFigure;
  bodyweight: string | null;
  comparison: RecapComparisonView;
  icon: 'bell' | 'whale';
};

export type RecapTimeView = { hours: RecapFigure; comparison: RecapComparisonView };

export type RecapStat = { key: string; value: string; label: string };

export type RecapRunnerUp = { name: string; workouts: string };

export type RecapFavouriteView = { name: string; stats: RecapStat[]; runnersUp: RecapRunnerUp[] };

export type RecapRankStep = { rank: RecapRank; label: string; from: string; state: 'passed' | 'current' | 'ahead' };

export type RecapRankView = { title: string; current: string | null; ladder: RecapRankStep[]; next: string };

export type RecapNumberSlides = {
  workouts: RecapWorkoutsView;
  /** `null` without a weighted exercise: the slide is skipped (AC-9 of #173). */
  tonnage: RecapTonnageView | null;
  time: RecapTimeView | null;
  favourite: RecapFavouriteView | null;
  rank: RecapRankView;
};

// The months under the weeks grid: the edges and the quarters of the year
const GRID_MONTHS = [0, 3, 6, 9, 11];
const PERCENT = 100;
// A share stays a share: never 0% of a unit that is there, never 100% of one that is not whole
const SHARE_PERCENT_RANGE = { min: 1, max: 99 };

/** Whether the tonnage shows a figure above zero once rounded: a smaller one is no data (AC-9 of #173). */
export const recapHasTonnage = (details: RecapDetails): boolean =>
  details.tonnage !== null && roundForDisplay(tonnesOf(details.tonnage.kilograms)) > 0;

/** Whether the time in the gym shows a figure above zero once rounded (AC-9 of #173). */
export const recapHasTime = (details: RecapDetails): boolean => roundForDisplay(hoursOf(details.minutes)) > 0;

export const recapHasFavourite = (details: RecapDetails): boolean => details.favourite !== null;

const figureFormat =
  (language: Language, round: (value: number) => number): ((value: number) => string) =>
  (value: number): string =>
    formatNumber(round(value), language);

const comparisonView = (
  comparison: RecapComparison,
  text: (ratio: number) => string,
  share: (percent: number) => string,
  language: Language,
): RecapComparisonView => ({
  // Below one unit a share reads better than "0.2 whales"
  text:
    comparison.ratio < 1
      ? share(
          Math.min(SHARE_PERCENT_RANGE.max, Math.max(SHARE_PERCENT_RANGE.min, Math.round(comparison.ratio * PERCENT))),
        )
      : text(comparison.ratio),
  icons: comparison.icons,
  overflow: comparison.overflow > 0 ? `+${formatNumber(comparison.overflow, language)}` : null,
});

const workoutsView = (recap: YearRecap, details: RecapDetails, t: Translate, language: Language): RecapWorkoutsView => {
  const active = new Set(details.weeks.activeWeekIndexes);
  return {
    workouts: {
      value: recap.workouts,
      format: figureFormat(language, Math.round),
      unit: t('recap.workouts.unit', { count: recap.workouts }),
    },
    weeks: t('recap.workouts.weeks', {
      count: details.weeks.active,
      total: formatNumber(details.weeks.total, language),
    }),
    weekCells: Array.from({ length: details.weeks.total }, (_, week: number) => active.has(week)),
    months: GRID_MONTHS.map((month: number) =>
      formatDate(new Date(Date.UTC(recap.year, month, 15)).toISOString(), language, { month: 'short' }),
    ),
  };
};

const tonnageView = (details: RecapDetails, t: Translate, language: Language): RecapTonnageView | null => {
  if (!details.tonnage || !recapHasTonnage(details)) {
    return null;
  }
  const { kilograms, zeroWeightReps } = details.tonnage;
  const tonnes = roundForDisplay(tonnesOf(kilograms));
  const unitKilograms = RECAP_TONNAGE_UNIT_KILOGRAMS[language];
  const unitTonnes = formatNumber(Math.round(tonnesOf(unitKilograms)), language);
  return {
    tonnes: {
      value: tonnesOf(kilograms),
      format: figureFormat(language, roundForDisplay),
      unit: t('recap.tonnage.unit', { count: tonnes }),
    },
    bodyweight:
      zeroWeightReps > 0
        ? t('recap.tonnage.bodyweight', { count: zeroWeightReps, value: formatNumber(zeroWeightReps, language) })
        : null,
    comparison: comparisonView(
      compareWith(kilograms, unitKilograms, RECAP_MAX_TONNAGE_ICONS),
      (ratio: number) => {
        const rounded = roundForDisplay(ratio);
        return t('recap.tonnage.comparison', {
          count: rounded,
          value: formatNumber(rounded, language),
          weight: unitTonnes,
        });
      },
      (percent: number) => t('recap.tonnage.comparisonShare', { percent, weight: unitTonnes }),
      language,
    ),
    icon: RECAP_TONNAGE_ICON[language],
  };
};

const timeView = (details: RecapDetails, t: Translate, language: Language): RecapTimeView | null => {
  if (!recapHasTime(details)) {
    return null;
  }
  const hours = roundForDisplay(hoursOf(details.minutes));
  return {
    hours: {
      value: hoursOf(details.minutes),
      format: figureFormat(language, roundForDisplay),
      unit: t('recap.time.unit', { count: hours }),
    },
    comparison: comparisonView(
      compareWith(details.minutes, RECAP_FILM_MINUTES[language], RECAP_MAX_FILM_REELS),
      (ratio: number) => {
        const rounded = roundForDisplay(ratio);
        return t('recap.time.comparison', { count: rounded, value: formatNumber(rounded, language) });
      },
      (percent: number) => t('recap.time.comparisonShare', { percent }),
      language,
    ),
  };
};

const favouriteView = (details: RecapDetails, t: Translate, language: Language): RecapFavouriteView | null => {
  const { favourite } = details;
  if (!favourite) {
    return null;
  }
  return {
    name: favourite.name,
    stats: [
      {
        key: 'workouts',
        value: formatNumber(favourite.workouts, language),
        label: t('recap.favourite.workouts', { count: favourite.workouts }),
      },
      {
        key: 'sets',
        value: formatNumber(favourite.sets, language),
        label: t('recap.favourite.sets', { count: favourite.sets }),
      },
    ],
    runnersUp: favourite.runnersUp.map(({ name, workouts }) => ({
      name,
      workouts: t('recap.favourite.runnerUp', { count: workouts, value: formatNumber(workouts, language) }),
    })),
  };
};

const rankView = (details: RecapDetails, t: Translate, language: Language): RecapRankView => {
  const { current, next, workoutsToNext } = details.rank;
  const currentIndex = current ? RECAP_RANKS.indexOf(current) : -1;
  const ladder = RECAP_RANKS.map((rank: RecapRank, index: number): RecapRankStep => {
    let state: RecapRankStep['state'] = 'ahead';
    if (index < currentIndex) {
      state = 'passed';
    } else if (index === currentIndex) {
      state = 'current';
    }
    return {
      rank,
      label: recapRankLabel(rank, t),
      from: t('recap.rank.from', { value: formatNumber(RECAP_RANK_THRESHOLDS[rank], language) }),
      state,
    };
  });
  const left = workoutsToNext ?? 0;
  return {
    title: current ? t('recap.rank.title') : t('recap.rank.noRankTitle'),
    current: current ? recapRankLabel(current, t) : null,
    ladder,
    next: next
      ? t('recap.rank.toNext', { count: left, value: formatNumber(left, language), rank: recapRankLabel(next, t) })
      : t('recap.rank.top'),
  };
};

/** The figures of the number slides, ready to show, from the full version of a recap. */
export function buildRecapNumberSlides(
  recap: YearRecap,
  details: RecapDetails,
  t: Translate,
  language: Language,
): RecapNumberSlides {
  return {
    workouts: workoutsView(recap, details, t, language),
    tonnage: tonnageView(details, t, language),
    time: timeView(details, t, language),
    favourite: favouriteView(details, t, language),
    rank: rankView(details, t, language),
  };
}
