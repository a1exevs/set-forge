import type { WorkoutExercise } from '@set-forge/ui';
import type { Language } from '@set-forge/ui/lib';

import { en } from './en';
import { ru } from './ru';
import { bindShortWords } from '../lib/bind-short-words';

/** English names the texts; a language that misses one does not compile. */
export type Texts = Omit<typeof en, 'exercises' | 'spare'> & {
  /** The program the demo starts with. */
  exercises: WorkoutExercise[];
  /** The exercises the visitor may add to it. */
  spare: WorkoutExercise[];
};

export type DemoTexts = Texts['demo'];
export type EngineeringTexts = Texts['engineering'];

export type SectionTexts = {
  /** The state of the metal, on the sections that are a step of the forging. */
  temperature?: string;
  heading: string;
  text?: string;
};

/** A line of the rolled heading; `fit` is its width in its own em, measured in the browser. */
export type RolledLine = Texts['billet'];

/** The names of the demo go into the saved file, and the title and the description out of the page: they stay plain. */
function withBoundWords({ title, description, exercises, spare, demo, ...rest }: Texts): Texts {
  return {
    ...bindShortWords(rest),
    title,
    description,
    exercises,
    spare,
    demo: { ...bindShortWords(demo), programName: demo.programName },
  };
}

export const TEXTS: Record<Language, Texts> = { en, ru: withBoundWords(ru) };
