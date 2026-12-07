// Calendar math in the user's device time zone: a local date is kept as a day number — days since 1970-01-01 of
// that calendar date — so weeks and streaks are plain integer arithmetic.

const MS_PER_DAY = 86_400_000;
const DAYS_PER_WEEK = 7;
/** 1970-01-01 was a Thursday: day number 0 is weekday 3 with Monday as 0. */
const EPOCH_WEEKDAY = 3;

export type LocalDateTime = {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
  /** Days since 1970-01-01 of the local calendar date. */
  readonly dayNumber: number;
  /** 0 = Monday … 6 = Sunday. */
  readonly weekday: number;
};

export type LocalDate = {
  readonly year: number;
  readonly month: number;
  readonly day: number;
};

// Keyed by the canonical name only: a zone is valid in any casing, so raw keys would grow the cache unbounded
const formatters = new Map<string, Intl.DateTimeFormat>();

const formatterFor = (timeZone: string): Intl.DateTimeFormat => {
  const cached = formatters.get(timeZone);
  if (cached) {
    return cached;
  }
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  });
  const canonical = formatter.resolvedOptions().timeZone;
  const known = formatters.get(canonical);
  if (known) {
    return known;
  }
  formatters.set(canonical, formatter);
  return formatter;
};

/** The canonical name of a valid zone (`asia/kolkata`, `Asia/Kolkata` → the runtime's own name for it). */
export const canonicalTimeZone = (timeZone: string): string => formatterFor(timeZone).resolvedOptions().timeZone;

export const dayNumberOf = (year: number, month: number, day: number): number =>
  Math.floor(Date.UTC(year, month - 1, day) / MS_PER_DAY);

export const weekdayOf = (dayNumber: number): number =>
  (((dayNumber + EPOCH_WEEKDAY) % DAYS_PER_WEEK) + DAYS_PER_WEEK) % DAYS_PER_WEEK;

export const localDateOf = (dayNumber: number): LocalDate => {
  const date = new Date(dayNumber * MS_PER_DAY);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
};

/** `YYYY-MM-DD` of a day number. */
export const isoDateOf = (dayNumber: number): string => new Date(dayNumber * MS_PER_DAY).toISOString().slice(0, 10);

export const toLocalDateTime = (instant: Date, timeZone: string): LocalDateTime => {
  const parts: Record<string, number> = {};
  for (const part of formatterFor(timeZone).formatToParts(instant)) {
    if (part.type !== 'literal') {
      parts[part.type] = Number(part.value);
    }
  }
  const year = parts.year ?? 0;
  const month = parts.month ?? 1;
  const day = parts.day ?? 1;
  const dayNumber = dayNumberOf(year, month, day);
  return {
    year,
    month,
    day,
    hour: parts.hour ?? 0,
    minute: parts.minute ?? 0,
    dayNumber,
    weekday: weekdayOf(dayNumber),
  };
};

const mondayOf = (dayNumber: number): number => dayNumber - weekdayOf(dayNumber);

/**
 * The index of the Monday week of `dayNumber` among the weeks that touch `year`: the week holding 1 January is 0,
 * even when it starts in December of the year before.
 */
export const weekIndexInYear = (dayNumber: number, year: number): number =>
  (mondayOf(dayNumber) - mondayOf(dayNumberOf(year, 1, 1))) / DAYS_PER_WEEK;

/** The number of Monday weeks that touch 1 January … `lastDayNumber` of `year`; 0 when the period is empty. */
export const weeksTouched = (year: number, lastDayNumber: number): number => {
  if (lastDayNumber < dayNumberOf(year, 1, 1)) {
    return 0;
  }
  return weekIndexInYear(lastDayNumber, year) + 1;
};

/** The first and the last day of a week of `year`, clamped to the year itself. */
export const weekBounds = (weekIndex: number, year: number): { first: number; last: number } => {
  const firstDayOfYear = dayNumberOf(year, 1, 1);
  const monday = mondayOf(firstDayOfYear) + weekIndex * DAYS_PER_WEEK;
  return {
    first: Math.max(monday, firstDayOfYear),
    last: Math.min(monday + DAYS_PER_WEEK - 1, dayNumberOf(year, 12, 31)),
  };
};

/**
 * The UTC instants that surely hold every local moment of `year` in any accepted zone: a day each way, as a fixed
 * offset may reach ±23:59, past the ±14 h of the named zones.
 */
export const utcSearchRangeOf = (year: number): { from: Date; to: Date } => ({
  from: new Date(Date.UTC(year, 0, 1) - MS_PER_DAY),
  to: new Date(Date.UTC(year + 1, 0, 1) + MS_PER_DAY),
});
