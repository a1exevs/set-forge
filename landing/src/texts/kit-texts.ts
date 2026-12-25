import type { Language } from '@set-forge/ui/lib';

import enApp from '../../../client/src/app/i18n/en.json';
import ruApp from '../../../client/src/app/i18n/ru.json';

/** The texts of the kit's components on this page, by their dotted keys. */
export type KitTexts = Record<string, string>;

type Tree = { [key: string]: string | Tree };

const flatten = (tree: Tree, prefix = ''): KitTexts =>
  Object.entries(tree).reduce<KitTexts>(
    (texts, [key, value]) =>
      typeof value === 'string'
        ? { ...texts, [`${prefix}${key}`]: value }
        : { ...texts, ...flatten(value, `${prefix}${key}.`) },
    {},
  );

// Only what the demo shows: the texts travel to the browser with the page
const shownOnPage = (app: typeof enApp | typeof ruApp): KitTexts => {
  const { card } = app.workoutSession;
  const { titles, metals, stamps } = app.forgedItem;
  const { duration, ...history } = app.history;
  const summary = Object.fromEntries(Object.entries(history).filter(([key]) => /^(summary|exerciseLine)_/.test(key)));
  const { removeExercise, dragExercise, moveExerciseUp, moveExerciseDown, weightLabel, errors } = app.workoutListForm;

  return flatten({
    exercise: app.exercise,
    forgedItem: { titles, metals, stamps },
    muscleGroups: app.muscleGroups,
    workoutSession: { card },
    history: { ...summary, duration: { minutes: duration.minutes } },
    workoutListForm: { removeExercise, dragExercise, moveExerciseUp, moveExerciseDown, weightLabel, errors },
  });
};

/** The kit says on this page what it says in the app: one dictionary, picked at build. */
export const KIT_TEXTS: Record<Language, KitTexts> = { en: shownOnPage(enApp), ru: shownOnPage(ruApp) };
