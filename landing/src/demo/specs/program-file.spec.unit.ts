import { programFile } from '../program-file';

describe('programFile', () => {
  // The format the server exports and imports: workout-list/export-import
  it('gives the program as one list of the app, without the ids of the page', () => {
    const file = programFile(
      'Upper body',
      [{ id: 'bench', name: 'Bench press', muscleGroup: 'chest', weight: 62.5, reps: 8, sets: 3 }],
      new Date('2026-12-24T10:00:00Z'),
    );

    expect(file).toEqual({
      formatVersion: 1,
      app: 'set-forge',
      exportedAt: '2026-12-24T10:00:00.000Z',
      workoutLists: [
        {
          name: 'Upper body',
          description: '',
          exercises: [{ name: 'Bench press', muscleGroup: 'chest', weight: 62.5, reps: 8, sets: 3 }],
        },
      ],
    });
  });
});
