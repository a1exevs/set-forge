import { t, tRu } from 'tests/common/translate';

import type { WorkoutSession } from '../../model/workout-session';
import { formatDuration } from '../format-duration';

const buildSession = (overrides: Partial<WorkoutSession> = {}): WorkoutSession => ({
  id: 'sess-1',
  workoutListId: 'list-1',
  workoutListName: 'Push Day',
  status: 'completed',
  startedAt: '2026-06-03T12:00:00.000Z',
  finishedAt: '2026-06-03T13:00:00.000Z',
  historyNumber: null,
  exercises: [
    {
      id: 'ex-1',
      sourceExerciseId: 'tpl-1',
      name: 'Bench Press',
      muscleGroup: 'chest',
      weight: 60,
      reps: 10,
      sets: 3,
      completedSets: 3,
    },
    {
      id: 'ex-2',
      sourceExerciseId: 'tpl-2',
      name: 'Squat',
      muscleGroup: 'legs',
      weight: 80,
      reps: 8,
      sets: 3,
      completedSets: 1,
    },
  ],
  ...overrides,
});

describe('formatDuration', () => {
  it('returns null when finishedAt is missing', () => {
    expect(formatDuration(buildSession({ finishedAt: null }), t)).toBeNull();
  });

  it('formats sub-hour durations in minutes', () => {
    expect(
      formatDuration(
        buildSession({
          startedAt: '2026-06-03T12:00:00.000Z',
          finishedAt: '2026-06-03T12:45:00.000Z',
        }),
        t,
      ),
    ).toBe('45 min');
  });

  it('formats whole-hour durations without trailing minutes', () => {
    expect(formatDuration(buildSession(), t)).toBe('1 h');
  });

  it('formats hour and minute durations', () => {
    expect(
      formatDuration(
        buildSession({
          startedAt: '2026-06-03T12:00:00.000Z',
          finishedAt: '2026-06-03T13:30:00.000Z',
        }),
        t,
      ),
    ).toBe('1 h 30 min');
  });

  it('says the duration in the language', () => {
    const session = buildSession({ startedAt: '2026-06-03T12:00:00.000Z', finishedAt: '2026-06-03T13:30:00.000Z' });

    expect(formatDuration(session, tRu)).toBe('1 ч 30 мин');
  });
});
