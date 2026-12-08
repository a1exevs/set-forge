import type { MuscleGroup } from '@entities/workout-exercise/@x/workout-session';

type RecapVersion = 'full' | 'starter' | 'none';
type RecapRank = 'apprentice' | 'smith' | 'master-armourer' | 'forge-legend';
type RecapPersona = 'morning' | 'day' | 'evening' | 'night';

type RecapExerciseWorkouts = { name: string; workouts: number };

/** Every figure of the full version, as the server counted it in the device time zone. */
interface YearRecapDetails {
  weeks: { active: number; total: number; activeWeekIndexes: number[] };
  tonnage: { kilograms: number; zeroWeightReps: number } | null;
  minutes: number;
  favourite: (RecapExerciseWorkouts & { sets: number; runnersUp: RecapExerciseWorkouts[] }) | null;
  muscles: { groups: { group: MuscleGroup; sets: number }[]; coldest: MuscleGroup[] } | null;
  progress: {
    name: string;
    fromKilograms: number;
    toKilograms: number;
    fromMonth: number;
    toMonth: number;
    monthlyMaxKilograms: (number | null)[];
  } | null;
  chronotype: {
    persona: RecapPersona;
    peakHour: number;
    /** 0 = Monday … 6 = Sunday. */
    favouriteWeekday: number;
    earliest: { date: string; hour: number; minute: number };
    startsByHour: number[];
  };
  streak: { weeks: number; from: string; to: string };
  rank: { current: RecapRank | null; next: RecapRank | null; workoutsToNext: number | null };
}

export interface YearRecap {
  year: number;
  version: RecapVersion;
  workouts: number;
  details: YearRecapDetails | null;
}
