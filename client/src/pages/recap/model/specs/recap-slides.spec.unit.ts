import type { YearRecap } from '@entities/workout-session';

import { buildRecapSlides } from '../recap-slides';

const recapOf = (version: YearRecap['version'], workouts: number): YearRecap => ({
  year: 2026,
  version,
  workouts,
  details: null,
});

type Details = NonNullable<YearRecap['details']>;

const DETAILS: Details = {
  weeks: { active: 2, total: 52, activeWeekIndexes: [0, 1] },
  tonnage: { kilograms: 12_000, zeroWeightReps: 0 },
  minutes: 300,
  favourite: { name: 'Bench Press', workouts: 3, sets: 9, runnersUp: [] },
  muscles: null,
  progress: null,
  chronotype: {
    persona: 'evening',
    peakHour: 19,
    favouriteWeekday: 3,
    earliest: { date: '2026-03-14', hour: 5, minute: 42 },
    startsByHour: [],
  },
  streak: { weeks: 2, from: '2026-01-05', to: '2026-01-18' },
  rank: { current: null, next: 'apprentice', workoutsToNext: 7 },
};

const fullRecap = (details: Details = DETAILS): YearRecap => ({ year: 2026, version: 'full', workouts: 3, details });

describe('buildRecapSlides', () => {
  it('has no slides when there is nothing to sum up', () => {
    expect(buildRecapSlides(recapOf('none', 0))).toEqual([]);
  });

  it('gives the starter version the cover and the starter slide', () => {
    expect(buildRecapSlides(recapOf('starter', 2))).toEqual([{ kind: 'cover' }, { kind: 'starter' }]);
  });

  it('opens the full version with the cover and closes it with the summary', () => {
    const slides = buildRecapSlides(recapOf('full', 25));
    expect(slides[0]).toEqual({ kind: 'cover' });
    expect(slides.at(-1)).toEqual({ kind: 'summary' });
  });

  it('plays the number slides of a full year in the order of AC-1', () => {
    expect(buildRecapSlides(fullRecap()).map(slide => slide.kind)).toEqual([
      'cover',
      'workouts',
      'tonnage',
      'time',
      'favourite',
      'chronotype',
      'streak',
      'rank',
      'summary',
    ]);
  });

  it('skips the tonnage, the time and the favourite when they have no data', () => {
    const bare = fullRecap({
      ...DETAILS,
      tonnage: { kilograms: 0, zeroWeightReps: 120 },
      minutes: 0,
      favourite: null,
    });
    expect(buildRecapSlides(bare).map(slide => slide.kind)).toEqual([
      'cover',
      'workouts',
      'chronotype',
      'streak',
      'rank',
      'summary',
    ]);
    expect(buildRecapSlides(fullRecap({ ...DETAILS, tonnage: null })).map(slide => slide.kind)).not.toContain(
      'tonnage',
    );
  });

  it('puts the muscle map and the progress between the favourite and the chronotype when they have data', () => {
    const charted = fullRecap({
      ...DETAILS,
      muscles: { groups: [{ group: 'chest', sets: 9 }], coldest: ['legs'] },
      progress: {
        name: 'Bench Press',
        fromKilograms: 60,
        toKilograms: 70,
        fromMonth: 1,
        toMonth: 3,
        monthlyMaxKilograms: [60, null, 70, null, null, null, null, null, null, null, null, null],
      },
    });
    expect(buildRecapSlides(charted).map(slide => slide.kind)).toEqual([
      'cover',
      'workouts',
      'tonnage',
      'time',
      'favourite',
      'muscles',
      'progress',
      'chronotype',
      'streak',
      'rank',
      'summary',
    ]);
  });
});
