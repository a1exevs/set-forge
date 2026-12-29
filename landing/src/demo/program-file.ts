import type { WorkoutExercise } from '@set-forge/ui';

type ProgramFile = {
  formatVersion: 1;
  app: 'set-forge';
  exportedAt: string;
  workoutLists: { name: string; description: string; exercises: Omit<WorkoutExercise, 'id'>[] }[];
};

/** The program as the app exports a workout list, so the app imports it (workout-list/export-import). */
export const programFile = (name: string, program: WorkoutExercise[], now: Date): ProgramFile => ({
  formatVersion: 1,
  app: 'set-forge',
  exportedAt: now.toISOString(),
  workoutLists: [{ name, description: '', exercises: program.map(({ id: _id, ...exercise }) => exercise) }],
});

export function saveProgramFile(name: string, program: WorkoutExercise[]): void {
  const body = JSON.stringify(programFile(name, program, new Date()), null, 2);
  const url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'set-forge-workout.json';
  link.click();
  URL.revokeObjectURL(url);
}
