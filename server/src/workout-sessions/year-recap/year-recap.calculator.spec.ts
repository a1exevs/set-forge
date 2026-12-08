import { SESSION_STATUS } from '@workout-sessions/constants/session-status';
import {
  calculateYearRecap,
  RecapExercise,
  RecapOptions,
  RecapSession,
  YearRecapDetails,
} from '@workout-sessions/year-recap/year-recap.calculator';

const exercise = (overrides: Partial<RecapExercise> = {}): RecapExercise => ({
  name: 'Bench',
  muscleGroup: 'chest',
  weight: 60,
  reps: 10,
  completedSets: 3,
  ...overrides,
});

const workout = (
  startedAt: string,
  exercises: RecapExercise[] = [exercise()],
  minutes = 60,
  status: string = SESSION_STATUS.COMPLETED,
): RecapSession => {
  const start = new Date(startedAt);
  return {
    status,
    startedAt: start,
    finishedAt: status === SESSION_STATUS.COMPLETED ? new Date(start.getTime() + minutes * 60_000) : null,
    exercises,
  };
};

const options = (overrides: Partial<RecapOptions> = {}): RecapOptions => ({
  year: 2026,
  timeZone: 'UTC',
  now: new Date('2027-01-05T12:00:00.000Z'),
  ...overrides,
});

const details = (sessions: RecapSession[], overrides: Partial<RecapOptions> = {}): YearRecapDetails => {
  const recap = calculateYearRecap(sessions, options(overrides));
  if (!recap.details) {
    throw new Error(`expected the full version, got ${recap.version}`);
  }
  return recap.details;
};

/** Three plain workouts in March, enough for the full version. */
const baseline = (): RecapSession[] => [
  workout('2026-03-02T18:00:00.000Z'),
  workout('2026-03-04T18:00:00.000Z'),
  workout('2026-03-06T18:00:00.000Z'),
];

describe('calculateYearRecap', () => {
  it('should build one formatter per request for a zone the runtime names otherwise', () => {
    const sessions = Array.from({ length: 30 }, (_, index: number) =>
      workout(`2026-03-${String(index + 1).padStart(2, '0')}T18:00:00.000Z`),
    );
    const constructed = jest.spyOn(Intl, 'DateTimeFormat');
    try {
      const recap = calculateYearRecap(sessions, options({ timeZone: 'Asia/Kolkata' }));

      expect(recap.workouts).toBe(30);
      expect(constructed).toHaveBeenCalledTimes(1);
      expect(recap).toEqual(calculateYearRecap(sessions, options({ timeZone: 'Asia/Calcutta' })));
    } finally {
      constructed.mockRestore();
    }
  });

  describe('counted workouts', () => {
    // @invariant workout-session/recap-completed-only
    it('should count only completed workouts that started in the covered year', () => {
      const recap = calculateYearRecap(
        [
          ...baseline(),
          workout('2026-05-01T10:00:00.000Z', [exercise()], 60, SESSION_STATUS.ACTIVE),
          workout('2025-12-31T23:00:00.000Z'),
          workout('2027-01-01T08:00:00.000Z'),
        ],
        options(),
      );

      expect(recap.workouts).toBe(3);
    });

    // @invariant workout-session/recap-completed-only
    it('should decide the year by the local start in the device time zone', () => {
      const newYearsEve = workout('2025-12-31T22:00:00.000Z');

      expect(calculateYearRecap([newYearsEve], options({ timeZone: 'UTC' })).workouts).toBe(0);
      expect(calculateYearRecap([newYearsEve], options({ timeZone: 'Europe/Moscow' })).workouts).toBe(1);
    });
  });

  describe('version', () => {
    it('should give none without workouts, the starter version for one or two, the full one from three', () => {
      const [first, second] = baseline();

      expect(calculateYearRecap([], options())).toEqual({ year: 2026, version: 'none', workouts: 0, details: null });
      expect(calculateYearRecap(first ? [first] : [], options())).toMatchObject({ version: 'starter', details: null });
      expect(calculateYearRecap(first && second ? [first, second] : [], options())).toMatchObject({
        version: 'starter',
        workouts: 2,
      });
      expect(calculateYearRecap(baseline(), options()).version).toBe('full');
    });
  });

  describe('weeks', () => {
    it('should count active weeks of the 53 a full 2026 touches', () => {
      const weeks = details([...baseline(), workout('2026-01-02T09:00:00.000Z')]).weeks;

      expect(weeks).toEqual({ active: 2, total: 53, activeWeekIndexes: [0, 9] });
    });

    it('should count the weeks only up to today while the year is running', () => {
      const weeks = details(baseline(), { now: new Date('2026-12-16T09:00:00.000Z') }).weeks;

      expect(weeks.total).toBe(51);
    });

    it('should take the week of a workout by its local date', () => {
      const sundayNightInUtc = workout('2026-03-01T22:30:00.000Z');

      expect(details([...baseline(), sundayNightInUtc], { timeZone: 'UTC' }).weeks.activeWeekIndexes).toEqual([8, 9]);
      expect(details([...baseline(), sundayNightInUtc], { timeZone: 'Europe/Moscow' }).weeks.activeWeekIndexes).toEqual(
        [9],
      );
    });
  });

  describe('tonnage', () => {
    it('should add weight × reps × completed sets and put zero-weight exercises into reps', () => {
      const tonnage = details([
        ...baseline(),
        workout('2026-04-01T18:00:00.000Z', [
          exercise({ weight: 2.5, reps: 12, completedSets: 2 }),
          exercise({ name: 'Pull-up', weight: 0, reps: 8, completedSets: 3 }),
          exercise({ name: 'Skipped', weight: 100, reps: 5, completedSets: 0 }),
        ]),
      ]).tonnage;

      expect(tonnage).toEqual({ kilograms: 3 * 1800 + 60, zeroWeightReps: 24 });
    });

    it('should skip the tonnage without a weighted exercise', () => {
      const bodyweight = [exercise({ name: 'Pull-up', weight: 0 })];
      const sessions = baseline().map(session => ({ ...session, exercises: bodyweight }));

      expect(details(sessions).tonnage).toBeNull();
    });
  });

  describe('time in the gym', () => {
    it('should sum the length of every workout without a cap', () => {
      const forgotten = workout('2026-04-01T18:00:00.000Z', [exercise()], 3 * 24 * 60);

      expect(details([...baseline(), forgotten]).minutes).toBe(3 * 60 + 3 * 24 * 60);
    });
  });

  describe('favourite exercise', () => {
    it('should rank by workouts done, match names loosely and show the latest spelling', () => {
      const favourite = details([
        workout('2026-02-01T10:00:00.000Z', [exercise({ name: 'bench press ' }), exercise({ name: 'Squat' })]),
        workout('2026-02-03T10:00:00.000Z', [exercise({ name: 'Bench Press' }), exercise({ name: 'Row' })]),
        workout('2026-02-05T10:00:00.000Z', [
          exercise({ name: 'Bench press', completedSets: 2 }),
          exercise({ name: 'Bench press', completedSets: 1 }),
          exercise({ name: 'Plank', completedSets: 0 }),
        ]),
      ]).favourite;

      expect(favourite).toEqual({
        name: 'Bench press',
        workouts: 3,
        sets: 9,
        runnersUp: [
          { name: 'Row', workouts: 1 },
          { name: 'Squat', workouts: 1 },
        ],
      });
    });

    it('should break a tie in workouts by sets', () => {
      const favourite = details([
        workout('2026-02-01T10:00:00.000Z', [exercise({ name: 'Row', completedSets: 1 }), exercise({ name: 'Dip' })]),
        workout('2026-02-03T10:00:00.000Z', [exercise({ name: 'Row', completedSets: 1 }), exercise({ name: 'Dip' })]),
        workout('2026-02-05T10:00:00.000Z', [exercise({ name: 'Curl' })]),
      ]).favourite;

      expect(favourite?.name).toBe('Dip');
      expect(favourite?.runnersUp.map(entry => entry.name)).toEqual(['Row', 'Curl']);
    });

    it('should keep three exercises after the favourite one', () => {
      const names = ['A', 'B', 'C', 'D', 'E'];
      const sessions = baseline().map(session => ({
        ...session,
        exercises: names.map(name => exercise({ name })),
      }));

      expect(details(sessions).favourite?.runnersUp).toHaveLength(3);
    });
  });

  describe('muscle map', () => {
    // @invariant workout-session/recap-coldest-zone
    it('should share sets among the muscle groups without cardio, every group tied at the fewest is the coldest', () => {
      const muscles = details([
        workout('2026-02-01T10:00:00.000Z', [
          exercise({ muscleGroup: 'chest', completedSets: 4 }),
          exercise({ name: 'Run', muscleGroup: 'cardio', weight: 0, completedSets: 9 }),
        ]),
        workout('2026-02-03T10:00:00.000Z', [exercise({ name: 'Row', muscleGroup: 'back', completedSets: 2 })]),
        workout('2026-02-05T10:00:00.000Z', [exercise({ name: 'Curl', muscleGroup: 'arms', completedSets: 2 })]),
      ]).muscles;

      expect(muscles).toEqual({
        groups: [
          { group: 'chest', sets: 4 },
          { group: 'back', sets: 2 },
          { group: 'arms', sets: 2 },
          { group: 'legs', sets: 0 },
          { group: 'shoulders', sets: 0 },
          { group: 'core', sets: 0 },
        ],
        coldest: ['legs', 'shoulders', 'core'],
      });
    });

    // @invariant workout-session/recap-coldest-zone
    it('should name the one coldest group when no other has as few sets', () => {
      const exercises = [
        exercise({ muscleGroup: 'chest' }),
        exercise({ name: 'Row', muscleGroup: 'back' }),
        exercise({ name: 'Squat', muscleGroup: 'legs' }),
        exercise({ name: 'Press', muscleGroup: 'shoulders', completedSets: 1 }),
        exercise({ name: 'Curl', muscleGroup: 'arms' }),
        exercise({ name: 'Plank', muscleGroup: 'core', completedSets: 2 }),
      ];
      const sessions = baseline().map(session => ({ ...session, exercises }));

      expect(details(sessions).muscles?.coldest).toEqual(['shoulders']);
    });

    // @invariant workout-session/recap-coldest-zone
    it('should name every untrained group as the coldest when only one was trained', () => {
      const curls = [exercise({ name: 'Curl', muscleGroup: 'arms' })];
      const sessions = baseline().map(session => ({ ...session, exercises: curls }));

      expect(details(sessions).muscles?.coldest).toEqual(['chest', 'back', 'legs', 'shoulders', 'core']);
    });

    // @invariant workout-session/recap-coldest-zone
    it('should name no coldest group when every group has as many sets', () => {
      const groups = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core'] as const;
      const exercises = groups.map(muscleGroup => exercise({ name: muscleGroup, muscleGroup }));
      const muscles = details(baseline().map(session => ({ ...session, exercises }))).muscles;

      expect(muscles?.groups).toHaveLength(groups.length);
      expect(muscles?.coldest).toEqual([]);
    });

    it('should skip the muscle map when only cardio was done', () => {
      const cardio = [exercise({ name: 'Run', muscleGroup: 'cardio', weight: 0 })];
      const sessions = baseline().map(session => ({ ...session, exercises: cardio }));

      expect(details(sessions).muscles).toBeNull();
    });
  });

  describe('best progress', () => {
    it('should pick the largest growth in kilograms between the first and the last month', () => {
      const progress = details([
        workout('2026-01-10T10:00:00.000Z', [
          exercise({ name: 'Squat', weight: 80 }),
          exercise({ name: 'Curl', weight: 10 }),
        ]),
        workout('2026-01-20T10:00:00.000Z', [exercise({ name: 'Squat', weight: 82.5 })]),
        workout('2026-06-10T10:00:00.000Z', [exercise({ name: 'Squat', weight: 95 })]),
        workout('2026-12-10T10:00:00.000Z', [
          exercise({ name: 'Squat', weight: 105 }),
          exercise({ name: 'Curl', weight: 20 }),
        ]),
      ]).progress;

      expect(progress).toEqual({
        name: 'Squat',
        fromKilograms: 82.5,
        toKilograms: 105,
        fromMonth: 1,
        toMonth: 12,
        monthlyMaxKilograms: [82.5, null, null, null, null, 95, null, null, null, null, null, 105],
      });
    });

    it('should skip the slide when no exercise was done in two months', () => {
      expect(details(baseline()).progress).toBeNull();
    });

    it('should skip the slide when no weight grew', () => {
      const progress = details([
        workout('2026-01-10T10:00:00.000Z', [exercise({ weight: 60 })]),
        workout('2026-02-10T10:00:00.000Z', [exercise({ weight: 60 })]),
        workout('2026-03-10T10:00:00.000Z', [exercise({ weight: 55 })]),
      ]).progress;

      expect(progress).toBeNull();
    });

    it('should ignore zero-weight and not-done exercises', () => {
      const progress = details([
        workout('2026-01-10T10:00:00.000Z', [exercise({ name: 'Dip', weight: 0 })]),
        workout('2026-02-10T10:00:00.000Z', [exercise({ name: 'Dip', weight: 10 })]),
        workout('2026-03-10T10:00:00.000Z', [exercise({ name: 'Dip', weight: 30, completedSets: 0 })]),
      ]).progress;

      expect(progress).toBeNull();
    });
  });

  describe('chronotype', () => {
    it('should name the persona by the busiest band, the peak hour and weekday apart', () => {
      const chronotype = details([
        workout('2026-03-02T12:00:00.000Z'),
        workout('2026-03-09T12:00:00.000Z'),
        workout('2026-03-03T18:00:00.000Z'),
        workout('2026-03-04T19:00:00.000Z'),
        workout('2026-03-05T20:00:00.000Z'),
      ]).chronotype;

      expect(chronotype.persona).toBe('evening');
      expect(chronotype.peakHour).toBe(12);
      expect(chronotype.favouriteWeekday).toBe(0);
      expect(chronotype.startsByHour).toHaveLength(24);
      expect(chronotype.startsByHour[12]).toBe(2);
    });

    it('should break ties toward the earlier band, hour and weekday', () => {
      const chronotype = details([
        workout('2026-03-03T07:00:00.000Z'),
        workout('2026-03-04T13:00:00.000Z'),
        workout('2026-03-05T23:00:00.000Z'),
        workout('2026-03-06T18:00:00.000Z'),
      ]).chronotype;

      expect(chronotype.persona).toBe('morning');
      expect(chronotype.peakHour).toBe(7);
      expect(chronotype.favouriteWeekday).toBe(1);
    });

    it('should count a start past midnight as night and not as the earliest workout', () => {
      const chronotype = details([
        workout('2026-03-02T00:30:00.000Z'),
        workout('2026-03-03T01:00:00.000Z'),
        workout('2026-03-14T05:42:00.000Z'),
      ]).chronotype;

      expect(chronotype.persona).toBe('night');
      expect(chronotype.earliest).toEqual({ date: '2026-03-14', hour: 5, minute: 42 });
    });

    it('should read the hour in the device time zone', () => {
      expect(details(baseline(), { timeZone: 'Asia/Tokyo' }).chronotype.peakHour).toBe(3);
    });
  });

  describe('longest streak', () => {
    it('should find the longest run of consecutive weeks with its dates', () => {
      const streak = details([
        workout('2026-01-01T10:00:00.000Z'),
        workout('2026-01-07T10:00:00.000Z'),
        workout('2026-01-14T10:00:00.000Z'),
        workout('2026-02-02T10:00:00.000Z'),
        workout('2026-02-09T10:00:00.000Z'),
      ]).streak;

      expect(streak).toEqual({ weeks: 3, from: '2026-01-01', to: '2026-01-18' });
    });

    it('should prefer the earlier run on a tie and end a running week at today', () => {
      const streak = details(
        [
          workout('2026-03-02T10:00:00.000Z'),
          workout('2026-03-09T10:00:00.000Z'),
          workout('2026-12-07T10:00:00.000Z'),
          workout('2026-12-14T10:00:00.000Z'),
        ],
        { now: new Date('2026-12-16T09:00:00.000Z') },
      ).streak;

      expect(streak).toEqual({ weeks: 2, from: '2026-03-02', to: '2026-03-15' });
      expect(
        details(
          [
            workout('2026-11-30T10:00:00.000Z'),
            workout('2026-12-07T10:00:00.000Z'),
            workout('2026-12-14T10:00:00.000Z'),
          ],
          { now: new Date('2026-12-16T09:00:00.000Z') },
        ).streak,
      ).toEqual({ weeks: 3, from: '2026-11-30', to: '2026-12-16' });
    });
  });

  describe('rank', () => {
    const workouts = (count: number): RecapSession[] =>
      Array.from({ length: count }, (_, index) =>
        workout(new Date(Date.UTC(2026, 0, 1, 10) + index * 86_400_000).toISOString()),
      );

    it.each([
      [3, { current: null, next: 'apprentice', workoutsToNext: 7 }],
      [10, { current: 'apprentice', next: 'smith', workoutsToNext: 40 }],
      [119, { current: 'smith', next: 'master-armourer', workoutsToNext: 1 }],
      [200, { current: 'forge-legend', next: null, workoutsToNext: null }],
    ])('should give %i workouts the rank of the year and what is left to the next', (count, expected) => {
      expect(details(workouts(count)).rank).toEqual(expected);
    });
  });
});
