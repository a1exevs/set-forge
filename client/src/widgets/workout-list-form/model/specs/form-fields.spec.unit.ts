import { exerciseFieldPath, isFormFieldPath, reindexExerciseErrors } from '../form-fields';

describe('form fields', () => {
  it('builds the request path of an exercise field', () => {
    expect(exerciseFieldPath(2, 'sets')).toBe('exercises.2.sets');
  });

  it.each(['name', 'description', 'exercises.0.name', 'exercises.12.muscleGroup', exerciseFieldPath(1, 'weight')])(
    'knows %s as a field of the form',
    (path: string) => {
      expect(isFormFieldPath(path)).toBe(true);
    },
  );

  it.each([
    'id',
    'exercises',
    'exercises.0',
    'exercises.0.id',
    'exercises.x.name',
    'exercises.0.name.first',
    'items.0.name',
  ])('has no field for %s', (path: string) => {
    expect(isFormFieldPath(path)).toBe(false);
  });

  describe('reindex exercise errors', () => {
    const errors = {
      name: 'Must be a string',
      'exercises.0.sets': 'sets of the first',
      'exercises.1.name': 'name of the second',
      'exercises.2.weight': 'weight of the third',
    };

    it('moves each exercise error with its exercise', () => {
      expect(reindexExerciseErrors(errors, [1, 2, 0])).toEqual({
        name: 'Must be a string',
        'exercises.0.name': 'name of the second',
        'exercises.1.weight': 'weight of the third',
        'exercises.2.sets': 'sets of the first',
      });
    });

    it('drops the errors of an exercise left out and shifts the ones after it', () => {
      expect(reindexExerciseErrors(errors, [0, 2])).toEqual({
        name: 'Must be a string',
        'exercises.0.sets': 'sets of the first',
        'exercises.1.weight': 'weight of the third',
      });
    });

    it('keeps every error in place when the order is unchanged and grows at the end', () => {
      expect(reindexExerciseErrors(errors, [0, 1, 2, 3])).toEqual(errors);
    });
  });
});
