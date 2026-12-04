import { MUSCLE_GROUPS, MuscleGroup } from '@workout-lists/constants/muscle-groups';

export const RECAP_VERSIONS = ['full', 'starter', 'none'] as const;
export type RecapVersion = (typeof RECAP_VERSIONS)[number];

/** The most workouts of a year that still get the starter version instead of the full one. */
export const STARTER_MAX_WORKOUTS = 2;

/** Ranks of the year in ascending order, each from its number of completed workouts. */
export const RECAP_RANKS = [
  { key: 'apprentice', minWorkouts: 10 },
  { key: 'smith', minWorkouts: 50 },
  { key: 'master-armourer', minWorkouts: 120 },
  { key: 'forge-legend', minWorkouts: 200 },
] as const;
export type RecapRank = (typeof RECAP_RANKS)[number]['key'];
export const RECAP_RANK_KEYS: RecapRank[] = RECAP_RANKS.map(rank => rank.key);

/** Time-of-day bands by the local start hour, in tie-break order; night wraps past midnight. */
export const RECAP_PERSONAS = [
  { key: 'morning', fromHour: 5, toHour: 10 },
  { key: 'day', fromHour: 11, toHour: 16 },
  { key: 'evening', fromHour: 17, toHour: 21 },
  { key: 'night', fromHour: 22, toHour: 4 },
] as const;
export type RecapPersona = (typeof RECAP_PERSONAS)[number]['key'];
export const RECAP_PERSONA_KEYS: RecapPersona[] = RECAP_PERSONAS.map(persona => persona.key);

/** The local hour a recap day starts at when picking the earliest workout: the morning band's first hour. */
export const RECAP_DAY_START_HOUR = RECAP_PERSONAS[0].fromHour;

/** Muscle groups of the muscle map, in tie-break order: every group but cardio. */
export const RECAP_MUSCLE_GROUPS: MuscleGroup[] = MUSCLE_GROUPS.filter(group => group !== 'cardio');

/** How many exercises follow the favourite one. */
export const RECAP_RUNNERS_UP = 3;
