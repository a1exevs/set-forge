import type { WorkoutExercise } from '@set-forge/ui';

import {
  type DemoAction,
  type DemoState,
  isWorkoutBehind,
  liftedTotal,
  minutesOf,
  reduceDemo,
  setsProgress,
  startDemo,
} from '../demo-state';

const program: WorkoutExercise[] = [
  { id: 'bench', name: 'Bench Press', muscleGroup: 'chest', weight: 60, reps: 10, sets: 1 },
  { id: 'row', name: 'Barbell Row', muscleGroup: 'back', weight: 50, reps: 8, sets: 2 },
];
const spare: WorkoutExercise[] = [
  { id: 'press', name: 'Press', muscleGroup: 'shoulders', weight: 30, reps: 8, sets: 3 },
];
const run = (...actions: DemoAction[]): DemoState => actions.reduce(reduceDemo, startDemo({ program, spare }));
const log = (id: string, at = 0): DemoAction => ({ type: 'logSet', id, at, place: 'training' });

describe('the demo workout', () => {
  it('follows the program until the first set, then keeps its own exercises', () => {
    const before = run({ type: 'move', from: 0, to: 1 }, { type: 'change', id: 'bench', numbers: { weight: 70 } });
    expect(before.workout.map(({ id, weight }) => [id, weight])).toEqual([
      ['row', 50],
      ['bench', 70],
    ]);

    const during = run(log('row'), { type: 'change', id: 'row', numbers: { weight: 90 } });
    expect(during.program[1]?.weight).toBe(90);
    expect(during.workout[1]).toMatchObject({ weight: 50, completedSets: 1 });
  });

  it('adds weight by reps with every set and never logs more sets than planned', () => {
    expect(liftedTotal(run(log('bench'), log('row')).workout)).toBe(1000);
    expect(run(log('bench'), log('bench')).workout[0]?.completedSets).toBe(1);
  });

  it('opens with the sets logged ahead, keeps them while the program changes and starts again from zero', () => {
    const opened = startDemo({ program, spare, headStart: { row: 5 } });
    expect(opened.workout.map(({ completedSets }) => completedSets)).toEqual([0, 1]);
    expect(opened.startedAt).toBeNull();

    const changed = reduceDemo(opened, { type: 'change', id: 'row', numbers: { sets: 4 } });
    expect(changed.workout[1]).toMatchObject({ sets: 4, completedSets: 3 });
    expect(isWorkoutBehind(changed)).toBe(false);

    expect(liftedTotal(reduceDemo(opened, { type: 'restart' }).workout)).toBe(0);
  });

  it('counts the logged sets of all the planned ones', () => {
    expect(setsProgress(run(log('bench'), log('row')).workout)).toEqual({ done: 2, count: 3 });
  });

  it('ends with the last set and starts again from the program', () => {
    const almost = run(log('bench', 0), log('row', 60_000));
    expect(almost.finishedAt).toBeNull();

    const finished = reduceDemo(almost, log('row', 180_000));
    expect(finished).toMatchObject({ finishedAt: 180_000, finishedIn: 'training' });
    expect(finished.history.map(minutesOf)).toEqual([3]);
    expect(reduceDemo(finished, { type: 'restart' })).toEqual({
      ...startDemo({ program, spare }),
      history: finished.history,
    });
  });

  it('keeps at least one exercise in the program and remembers the ones taken out', () => {
    const state = run({ type: 'add', id: 'press' }, { type: 'remove', id: 'bench' }, { type: 'remove', id: 'row' });
    expect(state.program.map(({ id }) => id)).toEqual(['press']);
    expect(state.spare.map(({ id }) => id)).toEqual(['bench', 'row']);
    expect(reduceDemo(state, { type: 'remove', id: 'press' })).toBe(state);
  });

  // The rule of the app: workout-session/resync-keeps-progress
  it('re-forges a running workout, keeping the sets of the exercises that stay', () => {
    const changed = run(
      log('row', 0),
      log('row', 1),
      { type: 'change', id: 'row', numbers: { sets: 1 } },
      { type: 'add', id: 'press' },
      { type: 'remove', id: 'bench' },
    );
    expect(isWorkoutBehind(changed)).toBe(true);

    const reforged = reduceDemo(changed, { type: 'reforge', at: 2 });
    expect(reforged.workout.map(({ id, completedSets }) => [id, completedSets])).toEqual([
      ['row', 1],
      ['press', 0],
    ]);
    expect(isWorkoutBehind(reforged)).toBe(false);
    expect(reforged.finishedAt).toBeNull();
  });

  it('ends a workout that has no sets left after the change', () => {
    const state = run(log('bench'), { type: 'remove', id: 'row' }, { type: 'reforge', at: 5 });
    expect(state).toMatchObject({ finishedAt: 5, finishedIn: null });
    expect(state.history).toHaveLength(1);
  });
});
