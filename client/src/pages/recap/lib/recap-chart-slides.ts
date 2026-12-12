import { type MuscleGroup, muscleGroupLabel } from '@entities/workout-exercise';
import type { YearRecap } from '@entities/workout-session';
import { formatDate, formatNumber, type Language, type Translate } from '@shared/lib';

import { roundWeight, sharePercent } from './recap-format';
import type { RecapFigure } from './recap-number-slides';

type RecapDetails = NonNullable<YearRecap['details']>;
type RecapPersona = RecapDetails['chronotype']['persona'];

export type RecapMuscleBar = {
  group: MuscleGroup;
  label: string;
  percent: string;
  /** The bar's length against the biggest group, 0–1. */
  scale: number;
  /** 0 for the most sets, one step up for each fewer count; groups with as many sets share it. */
  heat: number;
  cold: boolean;
};

/** `note` names the coldest groups; none when no group is colder than the rest. */
export type RecapMusclesView = { hottest: string; bars: RecapMuscleBar[]; note: string | null };

export type RecapChartPoint = { x: number; y: number };

export type RecapMonthTick = { x: number; label: string };

export type RecapProgressView = {
  title: string;
  from: string;
  to: RecapFigure;
  growth: string;
  /** The line over the months with the exercise, in the coordinates of `RECAP_PROGRESS_CHART`. */
  path: string;
  points: RecapChartPoint[];
  last: RecapChartPoint;
  /** The initial of every month, January first, placed at its x. */
  months: RecapMonthTick[];
};

export type RecapHourColumn = { hour: number; scale: number; peak: boolean };

export type RecapChronotypeView = { persona: string; habit: string; columns: RecapHourColumn[]; earliest: string };

export type RecapStreakView = {
  weeks: RecapFigure;
  period: string;
  links: number;
  /** The x of the first link's centre: a short chain sits in the middle of the box. */
  firstX: number;
  overflow: string | null;
};

export type RecapChartSlides = {
  /** `null` with only cardio sets: the slide is skipped (AC-9 of #173). */
  muscles: RecapMusclesView | null;
  /** `null` without an exercise that grew: the slide is skipped (AC-9 of #173). */
  progress: RecapProgressView | null;
  chronotype: RecapChronotypeView;
  streak: RecapStreakView;
};

/** The drawing box of the progress line, in SVG units. */
export const RECAP_PROGRESS_CHART = { width: 320, height: 150, left: 12, right: 308, top: 16, bottom: 112, label: 138 };

/** The hours named under the columns of the chronotype. */
export const RECAP_HOUR_TICKS = ['00', '06', '12', '18', '23'];

const RECAP_MAX_CHAIN_LINKS = 16;

/** The chain's drawing box, in SVG units: wide enough for the longest chain, so every chain keeps its link size. */
export const RECAP_CHAIN = { step: 21, height: 40, width: 44 + 21 * (RECAP_MAX_CHAIN_LINKS - 1) };

const MONTHS = 12;
const PERCENT = 100;
// A column of an hour with a start is never drawn flat
const MIN_COLUMN_SCALE = 0.04;
// A known Monday: the weekdays of the recap count from Monday
const MONDAY = { year: 2026, month: 0, day: 5 };

/** Whether the muscle map has anything to show: a set outside cardio. */
export const recapHasMuscles = (details: RecapDetails): boolean => details.muscles !== null;

/** Whether the progress slide has anything to show: an exercise whose weight grew (AC-15 of #173). */
export const recapHasProgress = (details: RecapDetails): boolean => details.progress !== null;

// Local noon: an ISO date read as midnight UTC would show the day before west of Greenwich
const localIso = (year: number, month: number, day: number, hour = 12, minute = 0): string =>
  new Date(year, month, day, hour, minute).toISOString();

const dateOf = (isoDate: string): { year: number; month: number; day: number } => {
  const [year = 0, month = 1, day = 1] = isoDate.split('-').map(Number);
  return { year, month: month - 1, day };
};

const timeOf = (hour: number, minute: number, language: Language): string =>
  formatDate(localIso(MONDAY.year, MONDAY.month, MONDAY.day, hour, minute), language, {
    hour: 'numeric',
    minute: '2-digit',
  });

const longDateOf = (isoDate: string, language: Language): string => {
  const { year, month, day } = dateOf(isoDate);
  return formatDate(localIso(year, month, day), language, { day: 'numeric', month: 'long' });
};

const monthNameOf = (month: number, year: number, language: Language): string =>
  formatDate(localIso(year, month, 15), language, { month: 'long' });

const personaLabel = (persona: RecapPersona, t: Translate): string => {
  switch (persona) {
    case 'morning':
      return t('recap.chronotype.persona.morning');
    case 'day':
      return t('recap.chronotype.persona.day');
    case 'evening':
      return t('recap.chronotype.persona.evening');
    case 'night':
      return t('recap.chronotype.persona.night');
    default:
      return persona;
  }
};

const musclesView = (
  recap: YearRecap,
  details: RecapDetails,
  t: Translate,
  language: Language,
): RecapMusclesView | null => {
  const { muscles } = details;
  if (!muscles) {
    return null;
  }
  const total = muscles.groups.reduce((sum: number, entry) => sum + entry.sets, 0);
  const biggest = muscles.groups[0]?.sets ?? 0;
  const counts = [...new Set(muscles.groups.map(entry => entry.sets))];
  // The groups come most sets first, so do the distinct counts; a label keeps its capital only to open a line
  const labels = (groups: MuscleGroup[], atStart = false): string =>
    new Intl.ListFormat(language, { type: 'conjunction' }).format(
      groups.map((group: MuscleGroup, index: number) =>
        atStart && index === 0 ? muscleGroupLabel(group, t) : muscleGroupLabel(group, t).toLocaleLowerCase(language),
      ),
    );
  const hottest = muscles.groups.filter(entry => entry.sets === counts[0]).map(entry => entry.group);
  const bars = muscles.groups.map(
    (entry): RecapMuscleBar => ({
      group: entry.group,
      label: muscleGroupLabel(entry.group, t),
      percent: `${formatNumber(total > 0 ? sharePercent(entry.sets / total) : 0, language)}%`,
      scale: biggest > 0 ? entry.sets / biggest : 0,
      heat: counts.indexOf(entry.sets),
      cold: muscles.coldest.includes(entry.group),
    }),
  );
  return {
    // workout-session/recap-hottest-zone
    hottest: counts.length > 1 ? labels(hottest, true) : t('recap.muscles.even'),
    bars,
    note:
      muscles.coldest.length > 0
        ? t('recap.muscles.cold', {
            count: muscles.coldest.length,
            groups: labels(muscles.coldest),
            year: recap.year + 1,
          })
        : null,
  };
};

const progressView = (
  recap: YearRecap,
  details: RecapDetails,
  t: Translate,
  language: Language,
): RecapProgressView | null => {
  const { progress } = details;
  if (!progress) {
    return null;
  }
  const chart = RECAP_PROGRESS_CHART;
  const done = progress.monthlyMaxKilograms.flatMap((kilograms: number | null, month: number) =>
    kilograms === null ? [] : [{ month, kilograms }],
  );
  const values = done.map(entry => entry.kilograms);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const xOf = (month: number): number => chart.left + ((chart.right - chart.left) * month) / (MONTHS - 1);
  const yOf = (kilograms: number): number =>
    high === low
      ? (chart.top + chart.bottom) / 2
      : chart.bottom - ((kilograms - low) / (high - low)) * (chart.bottom - chart.top);
  const points = done.map(entry => ({ x: xOf(entry.month), y: yOf(entry.kilograms) }));
  const growth = progress.toKilograms - progress.fromKilograms;
  const weight = (value: number): string => formatNumber(roundWeight(value), language);
  return {
    title: t('recap.progress.title', { name: progress.name }),
    from: weight(progress.fromKilograms),
    to: { value: progress.toKilograms, format: weight, unit: t('recap.progress.unit') },
    growth: t('recap.progress.growth', {
      kilograms: weight(growth),
      // A growth that is there never reads +0%; it may pass 100%, so only the floor is set
      percent: formatNumber(Math.max(1, Math.round((growth / progress.fromKilograms) * PERCENT)), language),
      from: monthNameOf(progress.fromMonth - 1, recap.year, language),
      to: monthNameOf(progress.toMonth - 1, recap.year, language),
    }),
    path: points.map((point, index: number) => `${index === 0 ? 'M' : 'L'}${point.x} ${point.y}`).join(' '),
    points,
    last: points[points.length - 1] ?? { x: chart.right, y: chart.top },
    months: Array.from({ length: MONTHS }, (_, month: number) => ({
      x: xOf(month),
      label: formatDate(localIso(recap.year, month, 15), language, { month: 'narrow' }),
    })),
  };
};

const chronotypeView = (details: RecapDetails, t: Translate, language: Language): RecapChronotypeView => {
  const { chronotype } = details;
  const most = Math.max(0, ...chronotype.startsByHour);
  const weekday = formatDate(localIso(MONDAY.year, MONDAY.month, MONDAY.day + chronotype.favouriteWeekday), language, {
    weekday: 'long',
  });
  return {
    persona: personaLabel(chronotype.persona, t),
    habit: t('recap.chronotype.habit', {
      time: timeOf(chronotype.peakHour, 0, language),
      weekday,
    }),
    columns: chronotype.startsByHour.map(
      (starts: number, hour: number): RecapHourColumn => ({
        hour,
        scale: most > 0 && starts > 0 ? Math.max(MIN_COLUMN_SCALE, starts / most) : 0,
        peak: hour === chronotype.peakHour,
      }),
    ),
    earliest: t('recap.chronotype.earliest', {
      time: timeOf(chronotype.earliest.hour, chronotype.earliest.minute, language),
      date: longDateOf(chronotype.earliest.date, language),
    }),
  };
};

const streakView = (details: RecapDetails, t: Translate, language: Language): RecapStreakView => {
  const { weeks, from, to } = details.streak;
  const links = Math.min(weeks, RECAP_MAX_CHAIN_LINKS);
  return {
    weeks: {
      value: weeks,
      format: (value: number): string => formatNumber(Math.round(value), language),
      unit: t('recap.streak.unit', { count: weeks }),
    },
    period: t('recap.streak.period', { from: longDateOf(from, language), to: longDateOf(to, language) }),
    links,
    firstX: (RECAP_CHAIN.width - (links - 1) * RECAP_CHAIN.step) / 2,
    overflow: weeks > RECAP_MAX_CHAIN_LINKS ? `+${formatNumber(weeks - RECAP_MAX_CHAIN_LINKS, language)}` : null,
  };
};

/** The figures and the chart geometry of the chart slides, ready to show, from the full version of a recap. */
export function buildRecapChartSlides(
  recap: YearRecap,
  details: RecapDetails,
  t: Translate,
  language: Language,
): RecapChartSlides {
  return {
    muscles: musclesView(recap, details, t, language),
    progress: progressView(recap, details, t, language),
    chronotype: chronotypeView(details, t, language),
    streak: streakView(details, t, language),
  };
}
