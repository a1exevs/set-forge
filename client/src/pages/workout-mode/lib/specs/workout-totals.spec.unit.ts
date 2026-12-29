import { getLiftedWeight, getLoggedSets } from '../workout-totals';

const BENCH = { weight: 62.5, reps: 5, completedSets: 3 };
const SQUAT = { weight: 100, reps: 5, completedSets: 2 };

describe('workout totals', () => {
  it('count the logged sets only', () => {
    expect(getLoggedSets([BENCH, SQUAT])).toBe(5);
    expect(getLiftedWeight([BENCH, SQUAT])).toBe(1938);
  });
});
