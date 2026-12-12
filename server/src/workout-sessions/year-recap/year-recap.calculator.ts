import { MuscleGroup } from '@workout-lists/constants/muscle-groups';
import { SESSION_STATUS } from '@workout-sessions/constants/session-status';
import {
  canonicalTimeZone,
  dayNumberOf,
  isoDateOf,
  LocalDateTime,
  toLocalDateTime,
  weekBounds,
  weekIndexInYear,
  weeksTouched,
} from '@workout-sessions/year-recap/local-time';
import {
  RECAP_DAY_START_HOUR,
  RECAP_MUSCLE_GROUPS,
  RECAP_PERSONAS,
  RECAP_RANKS,
  RECAP_RUNNERS_UP,
  RecapPersona,
  RecapRank,
  RecapVersion,
  STARTER_MAX_WORKOUTS,
} from '@workout-sessions/year-recap/year-recap.constants';

export type RecapExercise = {
  readonly name: string;
  readonly muscleGroup: string;
  readonly weight: number;
  readonly reps: number;
  readonly completedSets: number;
};

export type RecapSession = {
  readonly status: string;
  readonly startedAt: Date;
  readonly finishedAt: Date | null;
  readonly exercises: readonly RecapExercise[];
};

export type RecapOptions = {
  readonly year: number;
  readonly timeZone: string;
  readonly now: Date;
};

export type RecapWeeks = { active: number; total: number; activeWeekIndexes: number[] };
export type RecapTonnage = { kilograms: number; zeroWeightReps: number };
export type RecapFavourite = {
  name: string;
  workouts: number;
  sets: number;
  runnersUp: { name: string; workouts: number }[];
};
export type RecapMuscles = { groups: { group: MuscleGroup; sets: number }[]; coldest: MuscleGroup[] };
export type RecapProgress = {
  name: string;
  fromKilograms: number;
  toKilograms: number;
  fromMonth: number;
  toMonth: number;
  /** Max weight per month, January first; `null` for a month without the exercise. */
  monthlyMaxKilograms: (number | null)[];
};
export type RecapChronotype = {
  persona: RecapPersona;
  peakHour: number;
  /** 0 = Monday … 6 = Sunday. */
  favouriteWeekday: number;
  earliest: { date: string; hour: number; minute: number };
  startsByHour: number[];
};
export type RecapStreak = { weeks: number; from: string; to: string };
export type RecapRankProgress = { current: RecapRank | null; next: RecapRank | null; workoutsToNext: number | null };

export type YearRecapDetails = {
  weeks: RecapWeeks;
  tonnage: RecapTonnage | null;
  minutes: number;
  favourite: RecapFavourite | null;
  muscles: RecapMuscles | null;
  progress: RecapProgress | null;
  chronotype: RecapChronotype;
  streak: RecapStreak;
  rank: RecapRankProgress;
};

export type YearRecap = {
  year: number;
  version: RecapVersion;
  workouts: number;
  /** Every figure of the full version; `null` for the starter version and for none. */
  details: YearRecapDetails | null;
};

type CountedWorkout = {
  readonly start: LocalDateTime;
  readonly startedAt: Date;
  readonly finishedAt: Date;
  readonly doneExercises: readonly RecapExercise[];
};

type ExerciseKey = string;

const MONTHS = 12;
const HOURS = 24;
const WEEKDAYS = 7;
const MINUTES_PER_DAY = 1440;
const MS_PER_MINUTE = 60_000;

const exerciseKeyOf = (name: string): ExerciseKey => name.trim().toLocaleLowerCase();

const byName = (left: string, right: string): number => left.localeCompare(right);

/** Index of the largest count; ties go to the lower index. */
const indexOfMax = (counts: readonly number[]): number =>
  counts.reduce((best, count, index) => (count > (counts[best] ?? 0) ? index : best), 0);

const isInBand = (hour: number, band: (typeof RECAP_PERSONAS)[number]): boolean =>
  band.fromHour <= band.toHour
    ? hour >= band.fromHour && hour <= band.toHour
    : hour >= band.fromHour || hour <= band.toHour;

/** workout-session/recap-completed-only: completed workouts that started in the covered year, local time. */
const countedWorkoutsOf = (sessions: readonly RecapSession[], { year, timeZone }: RecapOptions): CountedWorkout[] => {
  const counted: CountedWorkout[] = [];
  for (const session of sessions) {
    if (session.status !== SESSION_STATUS.COMPLETED || !session.finishedAt) {
      continue;
    }
    const start = toLocalDateTime(session.startedAt, timeZone);
    if (start.year !== year) {
      continue;
    }
    counted.push({
      start,
      startedAt: session.startedAt,
      finishedAt: session.finishedAt,
      doneExercises: session.exercises.filter(exercise => exercise.completedSets > 0),
    });
  }
  return counted.sort((left, right) => left.startedAt.getTime() - right.startedAt.getTime());
};

const versionOf = (workouts: number): RecapVersion => {
  if (workouts === 0) {
    return 'none';
  }
  return workouts <= STARTER_MAX_WORKOUTS ? 'starter' : 'full';
};

const lastDayOf = ({ year, timeZone, now }: RecapOptions): number =>
  Math.min(dayNumberOf(year, 12, 31), toLocalDateTime(now, timeZone).dayNumber);

const activeWeekIndexesOf = (workouts: readonly CountedWorkout[], year: number): number[] =>
  [...new Set(workouts.map(workout => weekIndexInYear(workout.start.dayNumber, year)))].sort((a, b) => a - b);

const weeksOf = (activeWeekIndexes: number[], year: number, lastDay: number): RecapWeeks => {
  const lastActive = activeWeekIndexes[activeWeekIndexes.length - 1] ?? -1;
  return {
    active: activeWeekIndexes.length,
    total: Math.max(weeksTouched(year, lastDay), lastActive + 1),
    activeWeekIndexes,
  };
};

const tonnageOf = (workouts: readonly CountedWorkout[]): RecapTonnage | null => {
  let kilograms = 0;
  let zeroWeightReps = 0;
  let hasWeighted = false;
  for (const exercise of workouts.flatMap(workout => workout.doneExercises)) {
    if (exercise.weight > 0) {
      hasWeighted = true;
      kilograms += exercise.weight * exercise.reps * exercise.completedSets;
    } else {
      zeroWeightReps += exercise.reps * exercise.completedSets;
    }
  }
  return hasWeighted ? { kilograms: Math.round(kilograms * 10) / 10, zeroWeightReps } : null;
};

const minutesOf = (workouts: readonly CountedWorkout[]): number =>
  Math.round(
    workouts.reduce((sum, workout) => sum + (workout.finishedAt.getTime() - workout.startedAt.getTime()), 0) /
      MS_PER_MINUTE,
  );

/** The latest spelling of every exercise, workouts in chronological order. */
const displayNamesOf = (workouts: readonly CountedWorkout[]): Map<ExerciseKey, string> => {
  const names = new Map<ExerciseKey, string>();
  for (const exercise of workouts.flatMap(workout => workout.doneExercises)) {
    names.set(exerciseKeyOf(exercise.name), exercise.name.trim());
  }
  return names;
};

const favouriteOf = (workouts: readonly CountedWorkout[], names: Map<ExerciseKey, string>): RecapFavourite | null => {
  const tally = new Map<ExerciseKey, { workouts: number; sets: number }>();
  for (const workout of workouts) {
    const seen = new Set<ExerciseKey>();
    for (const exercise of workout.doneExercises) {
      const key = exerciseKeyOf(exercise.name);
      const entry = tally.get(key) ?? { workouts: 0, sets: 0 };
      entry.sets += exercise.completedSets;
      if (!seen.has(key)) {
        entry.workouts += 1;
        seen.add(key);
      }
      tally.set(key, entry);
    }
  }
  const ranked = [...tally.entries()]
    .map(([key, entry]) => ({ name: names.get(key) ?? key, ...entry }))
    .sort((left, right) => right.workouts - left.workouts || right.sets - left.sets || byName(left.name, right.name));
  const [first, ...rest] = ranked;
  if (!first) {
    return null;
  }
  return {
    ...first,
    runnersUp: rest.slice(0, RECAP_RUNNERS_UP).map(({ name, workouts: count }) => ({ name, workouts: count })),
  };
};

const musclesOf = (workouts: readonly CountedWorkout[]): RecapMuscles | null => {
  const sets = new Map<string, number>(RECAP_MUSCLE_GROUPS.map(group => [group, 0]));
  for (const exercise of workouts.flatMap(workout => workout.doneExercises)) {
    const current = sets.get(exercise.muscleGroup);
    if (current !== undefined) {
      sets.set(exercise.muscleGroup, current + exercise.completedSets);
    }
  }
  const groups = RECAP_MUSCLE_GROUPS.map(group => ({ group, sets: sets.get(group) ?? 0 }));
  if (groups.every(entry => entry.sets === 0)) {
    return null;
  }
  // workout-session/recap-coldest-zone
  const fewest = Math.min(...groups.map(entry => entry.sets));
  const coldest = groups.every(entry => entry.sets === fewest)
    ? []
    : groups.filter(entry => entry.sets === fewest).map(entry => entry.group);
  return { groups: [...groups].sort((left, right) => right.sets - left.sets), coldest };
};

const progressOf = (workouts: readonly CountedWorkout[], names: Map<ExerciseKey, string>): RecapProgress | null => {
  const monthly = new Map<ExerciseKey, (number | null)[]>();
  for (const workout of workouts) {
    for (const exercise of workout.doneExercises) {
      if (exercise.weight <= 0) {
        continue;
      }
      const key = exerciseKeyOf(exercise.name);
      const months = monthly.get(key) ?? Array.from<number | null>({ length: MONTHS }).fill(null);
      const index = workout.start.month - 1;
      months[index] = Math.max(months[index] ?? 0, exercise.weight);
      monthly.set(key, months);
    }
  }
  const candidates: RecapProgress[] = [];
  for (const [key, months] of monthly) {
    const doneMonths = months.flatMap((value, index) => (value === null ? [] : [index + 1]));
    const fromMonth = doneMonths[0] ?? 0;
    const toMonth = doneMonths[doneMonths.length - 1] ?? 0;
    const fromKilograms = months[fromMonth - 1] ?? 0;
    const toKilograms = months[toMonth - 1] ?? 0;
    if (fromMonth === toMonth || toKilograms <= fromKilograms) {
      continue;
    }
    candidates.push({
      name: names.get(key) ?? key,
      fromKilograms,
      toKilograms,
      fromMonth,
      toMonth,
      monthlyMaxKilograms: months,
    });
  }
  const growth = (entry: RecapProgress): number => entry.toKilograms - entry.fromKilograms;
  const ratio = (entry: RecapProgress): number => growth(entry) / entry.fromKilograms;
  candidates.sort(
    (left, right) => growth(right) - growth(left) || ratio(right) - ratio(left) || byName(left.name, right.name),
  );
  return candidates[0] ?? null;
};

const chronotypeOf = (workouts: readonly CountedWorkout[]): RecapChronotype => {
  const startsByHour = Array.from<number>({ length: HOURS }).fill(0);
  const byWeekday = Array.from<number>({ length: WEEKDAYS }).fill(0);
  let earliest: CountedWorkout | undefined;
  const minuteOfRecapDay = ({ start }: CountedWorkout): number =>
    (start.hour * 60 + start.minute - RECAP_DAY_START_HOUR * 60 + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  for (const workout of workouts) {
    startsByHour[workout.start.hour] = (startsByHour[workout.start.hour] ?? 0) + 1;
    byWeekday[workout.start.weekday] = (byWeekday[workout.start.weekday] ?? 0) + 1;
    if (!earliest || minuteOfRecapDay(workout) < minuteOfRecapDay(earliest)) {
      earliest = workout;
    }
  }
  const byBand = RECAP_PERSONAS.map(band =>
    startsByHour.reduce((sum, count, hour) => (isInBand(hour, band) ? sum + count : sum), 0),
  );
  const start = earliest?.start;
  return {
    persona: RECAP_PERSONAS[indexOfMax(byBand)]?.key ?? RECAP_PERSONAS[0].key,
    peakHour: indexOfMax(startsByHour),
    favouriteWeekday: indexOfMax(byWeekday),
    earliest: { date: start ? isoDateOf(start.dayNumber) : '', hour: start?.hour ?? 0, minute: start?.minute ?? 0 },
    startsByHour,
  };
};

/** The longest run of consecutive active weeks; ties go to the earlier run. */
const streakOf = (activeWeekIndexes: readonly number[], year: number, lastDay: number): RecapStreak => {
  let best = { from: activeWeekIndexes[0] ?? 0, length: 0 };
  let runFrom = best.from;
  activeWeekIndexes.forEach((week, index) => {
    if (index === 0 || week !== (activeWeekIndexes[index - 1] ?? week) + 1) {
      runFrom = week;
    }
    const length = week - runFrom + 1;
    if (length > best.length) {
      best = { from: runFrom, length };
    }
  });
  const firstDay = weekBounds(best.from, year).first;
  const lastWeekEnd = weekBounds(best.from + best.length - 1, year).last;
  return {
    weeks: best.length,
    from: isoDateOf(firstDay),
    to: isoDateOf(Math.max(firstDay, Math.min(lastWeekEnd, lastDay))),
  };
};

const rankOf = (workouts: number): RecapRankProgress => {
  const reached = RECAP_RANKS.filter(rank => workouts >= rank.minWorkouts);
  const next = RECAP_RANKS.find(rank => workouts < rank.minWorkouts);
  return {
    current: reached[reached.length - 1]?.key ?? null,
    next: next?.key ?? null,
    workoutsToNext: next ? next.minWorkouts - workouts : null,
  };
};

/** Every figure of the recap of `options.year`; sessions of other years and statuses are ignored. */
export const calculateYearRecap = (sessions: readonly RecapSession[], requested: RecapOptions): YearRecap => {
  // Resolved once: a zone the runtime names otherwise would miss the formatter cache on every session
  const options: RecapOptions = { ...requested, timeZone: canonicalTimeZone(requested.timeZone) };
  const workouts = countedWorkoutsOf(sessions, options);
  const version = versionOf(workouts.length);
  if (version !== 'full') {
    return { year: options.year, version, workouts: workouts.length, details: null };
  }
  const lastDay = lastDayOf(options);
  const activeWeekIndexes = activeWeekIndexesOf(workouts, options.year);
  const names = displayNamesOf(workouts);
  return {
    year: options.year,
    version,
    workouts: workouts.length,
    details: {
      weeks: weeksOf(activeWeekIndexes, options.year, lastDay),
      tonnage: tonnageOf(workouts),
      minutes: minutesOf(workouts),
      favourite: favouriteOf(workouts, names),
      muscles: musclesOf(workouts),
      progress: progressOf(workouts, names),
      chronotype: chronotypeOf(workouts),
      streak: streakOf(activeWeekIndexes, options.year, lastDay),
      rank: rankOf(workouts.length),
    },
  };
};
