import { t, tRu } from 'tests/common/translate';

import type { YearRecap } from '@entities/workout-session';

import { buildRecapSummary, type RecapSummary } from '../recap-summary';

type Details = NonNullable<YearRecap['details']>;

const DETAILS: Details = {
  weeks: { active: 41, total: 52, activeWeekIndexes: [] },
  tonnage: { kilograms: 412_300, zeroWeightReps: 24 },
  minutes: 7_860,
  favourite: { name: 'Bench Press', workouts: 96, sets: 1_240, runnersUp: [] },
  muscles: null,
  progress: {
    name: 'Barbell Squat',
    fromKilograms: 80,
    toKilograms: 105,
    fromMonth: 0,
    toMonth: 11,
    monthlyMaxKilograms: [],
  },
  chronotype: {
    persona: 'evening',
    peakHour: 19,
    favouriteWeekday: 3,
    earliest: { date: '2026-03-14', hour: 5, minute: 42 },
    startsByHour: [],
  },
  streak: { weeks: 14, from: '2026-09-07', to: '2026-12-13' },
  rank: { current: 'master-armourer', next: 'forge-legend', workoutsToNext: 52 },
};

const recapOf = (workouts: number): YearRecap => ({ year: 2026, version: 'full', workouts, details: DETAILS });

const valuesOf = (summary: RecapSummary): Record<string, string> =>
  Object.fromEntries(summary.items.map(item => [item.key, item.value]));

describe('buildRecapSummary', () => {
  it('gives every figure of a full year, rounded for the card', () => {
    const summary = buildRecapSummary(recapOf(148), DETAILS, t, 'en');
    expect(summary.heading).toBe('Forge 2026');
    expect(summary.rank).toBe('Master armourer');
    expect(valuesOf(summary)).toEqual({
      workouts: '148',
      tonnage: '412 t',
      time: '131 h',
      streak: '14 weeks',
      favourite: 'Bench Press',
      growth: 'Barbell Squat +25 kg',
    });
  });

  it('keeps one decimal below ten in the language of the interface', () => {
    const details: Details = { ...DETAILS, tonnage: { kilograms: 3_960, zeroWeightReps: 0 }, minutes: 210 };
    const values = valuesOf(buildRecapSummary(recapOf(25), details, tRu, 'ru'));
    expect(values.tonnage).toBe('4 т');
    expect(values.time).toBe('3,5 ч');
  });

  it('leaves out the figures without data', () => {
    const details: Details = {
      ...DETAILS,
      tonnage: { kilograms: 0, zeroWeightReps: 40 },
      favourite: null,
      progress: null,
    };
    expect(Object.keys(valuesOf(buildRecapSummary(recapOf(25), details, t, 'en')))).toEqual([
      'workouts',
      'time',
      'streak',
    ]);
  });

  it('tells the growth to the hundredth, as the progress slide does', () => {
    const progress = { ...DETAILS.progress, fromKilograms: 61.25, toKilograms: 63.5 } as Details['progress'];
    expect(valuesOf(buildRecapSummary(recapOf(25), { ...DETAILS, progress }, t, 'en')).growth).toBe(
      'Barbell Squat +2.25 kg',
    );
  });

  it('leaves out the tonnage and the time while their rounded figure is 0, as the slides do', () => {
    const keys = (kilograms: number, minutes: number): string[] =>
      Object.keys(
        valuesOf(
          buildRecapSummary(recapOf(25), { ...DETAILS, tonnage: { kilograms, zeroWeightReps: 0 }, minutes }, t, 'en'),
        ),
      );

    expect(keys(49, 2)).not.toEqual(expect.arrayContaining(['tonnage']));
    expect(keys(49, 2)).not.toEqual(expect.arrayContaining(['time']));
    expect(keys(50, 3)).toEqual(expect.arrayContaining(['tonnage', 'time']));
  });

  it('counts the workouts left to Apprentice below the first rank', () => {
    const details: Details = { ...DETAILS, rank: { current: null, next: 'apprentice', workoutsToNext: 6 } };
    expect(buildRecapSummary(recapOf(4), details, t, 'en').rank).toBe('6 workouts to Apprentice');
    expect(buildRecapSummary(recapOf(4), details, tRu, 'ru').rank).toBe('6 тренировок до Подмастерья');
  });
});
