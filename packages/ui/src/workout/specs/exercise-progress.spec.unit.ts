import { getExerciseInTurn, getExerciseProgress, hasRemainingSets, isExerciseComplete } from '../exercise-progress';
import type { WorkoutSessionExercise } from '../workout-session-exercise';

describe('exercise-progress', () => {
  // @invariant workout-session/exercise-complete
  describe('isExerciseComplete', () => {
    it('is complete when every set is done', () => {
      expect(isExerciseComplete({ sets: 3, completedSets: 3 })).toBe(true);
    });

    it('stays complete when completed sets exceed a reduced plan', () => {
      expect(isExerciseComplete({ sets: 2, completedSets: 3 })).toBe(true);
    });

    it('is not complete while sets remain', () => {
      expect(isExerciseComplete({ sets: 3, completedSets: 2 })).toBe(false);
    });

    it('is never complete without planned sets', () => {
      expect(isExerciseComplete({ sets: 0, completedSets: 0 })).toBe(false);
    });
  });

  describe('getExerciseInTurn', () => {
    const inTurn = (...completed: number[]): string | null =>
      getExerciseInTurn(
        completed.map(
          (completedSets, index): WorkoutSessionExercise => ({
            id: `sx-${index}`,
            sourceExerciseId: `ex-${index}`,
            name: 'Squat',
            muscleGroup: 'legs',
            weight: 100,
            reps: 5,
            sets: 3,
            completedSets,
          }),
        ),
      );

    it('is the exercise in work, else the first one with sets left, else none', () => {
      expect(inTurn(0, 1, 0)).toBe('sx-1');
      expect(inTurn(3, 0, 0)).toBe('sx-1');
      expect(inTurn(3, 3)).toBeNull();
    });
  });

  describe('hasRemainingSets', () => {
    it('allows another set until the plan is reached', () => {
      expect(hasRemainingSets({ sets: 3, completedSets: 2 })).toBe(true);
      expect(hasRemainingSets({ sets: 3, completedSets: 3 })).toBe(false);
      expect(hasRemainingSets({ sets: 0, completedSets: 0 })).toBe(false);
    });
  });

  describe('getExerciseProgress', () => {
    it('returns the completed share in percent', () => {
      expect(getExerciseProgress({ sets: 4, completedSets: 1 })).toBe(25);
    });

    it('caps at 100 and is 0 without planned sets', () => {
      expect(getExerciseProgress({ sets: 2, completedSets: 3 })).toBe(100);
      expect(getExerciseProgress({ sets: 0, completedSets: 0 })).toBe(0);
    });
  });
});
