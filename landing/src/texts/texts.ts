import type { WorkoutExercise } from '@set-forge/ui';
import type { Language } from '@set-forge/ui/lib';

import { en } from './en';
import { ru } from './ru';

/** English names the texts; a language that misses one does not compile. */
export type Texts = Omit<typeof en, 'exercises' | 'spare'> & {
  /** The program the demo starts with. */
  exercises: WorkoutExercise[];
  /** The exercises the visitor may add to it. */
  spare: WorkoutExercise[];
};

export type DemoTexts = Texts['demo'];
export type EngineeringTexts = Texts['engineering'];

export type SectionTexts = Texts['program'];

/** A line of the rolled heading; `fit` is its width in its own em, measured in the browser. */
export type RolledLine = Texts['billet'];

export const TEXTS: Record<Language, Texts> = { en, ru };
