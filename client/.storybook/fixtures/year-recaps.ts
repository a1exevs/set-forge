import type { YearRecap } from '@entities/workout-session';

type YearRecapDetails = NonNullable<YearRecap['details']>;

/** Every figure of a full year, for stories that change one of them. */
export const mockFullYearRecapDetails: YearRecapDetails = {
  weeks: {
    active: 41,
    total: 52,
    activeWeekIndexes: [
      0, 1, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 20, 21, 22, 23, 24, 25, 27, 28, 29, 32, 33, 34, 35, 36, 37, 38,
      39, 40, 41, 42, 43, 45, 46, 47, 48, 49, 50,
    ],
  },
  tonnage: { kilograms: 412_300, zeroWeightReps: 2_140 },
  minutes: 7_860,
  favourite: {
    name: 'Bench Press',
    workouts: 96,
    sets: 1_240,
    runnersUp: [
      { name: 'Barbell Squat', workouts: 81 },
      { name: 'Lat Pulldown', workouts: 77 },
      { name: 'Pull-ups', workouts: 64 },
    ],
  },
  muscles: {
    groups: [
      { group: 'chest', sets: 540 },
      { group: 'back', sets: 460 },
      { group: 'arms', sets: 380 },
      { group: 'shoulders', sets: 300 },
      { group: 'core', sets: 180 },
      { group: 'legs', sets: 140 },
    ],
    coldest: ['legs'],
  },
  progress: {
    name: 'Barbell Squat',
    fromKilograms: 80,
    toKilograms: 105,
    fromMonth: 0,
    toMonth: 11,
    monthlyMaxKilograms: [80, 82.5, 85, 85, 87.5, 90, 90, 92.5, 95, 97.5, 100, 105],
  },
  chronotype: {
    persona: 'evening',
    peakHour: 19,
    favouriteWeekday: 3,
    earliest: { date: '2026-03-14', hour: 5, minute: 42 },
    startsByHour: [0, 0, 0, 0, 0, 1, 3, 6, 5, 3, 2, 3, 5, 4, 2, 2, 4, 9, 16, 24, 17, 9, 4, 1],
  },
  streak: { weeks: 14, from: '2026-09-07', to: '2026-12-13' },
  rank: { current: 'master-armourer', next: 'forge-legend', workoutsToNext: 52 },
};

export const mockFullYearRecap: YearRecap = {
  year: 2026,
  version: 'full',
  workouts: 148,
  details: mockFullYearRecapDetails,
};

export const mockStarterYearRecap: YearRecap = { year: 2026, version: 'starter', workouts: 2, details: null };

export const mockEmptyYearRecap: YearRecap = { year: 2026, version: 'none', workouts: 0, details: null };
