import type { WorkoutExercise } from '@set-forge/ui';

import { type DemoAction, type DemoState, liftedTotal, minutesOf, reduceDemo, startDemo } from '../demo-state';

const program: WorkoutExercise[] = [
  { id: 'bench', name: 'Bench Press', muscleGroup: 'chest', weight: 60, reps: 10, sets: 1 },
  { id: 'row', name: 'Barbell Row', muscleGroup: 'back', weight: 50, reps: 8, sets: 2 },
];
const run = (...actions: DemoAction[]): DemoState => actions.reduce(reduceDemo, startDemo(program));
const log = (id: string, at = 0): DemoAction => ({ type: 'logSet', id, at });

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

  it('ends with the last set and starts again from the program', () => {
    const almost = run(log('bench', 0), log('row', 60_000));
    expect(almost.finishedAt).toBeNull();

    const finished = reduceDemo(almost, log('row', 180_000));
    expect(finished.finishedAt).toBe(180_000);
    expect(finished.history.map(minutesOf)).toEqual([3]);
    expect(reduceDemo(finished, { type: 'restart' })).toEqual({ ...startDemo(program), history: finished.history });
  });
});
