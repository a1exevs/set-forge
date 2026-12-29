'use client';

import type { WorkoutExercise } from '@set-forge/ui';
import type { Language, Translate } from '@set-forge/ui/lib';
import { createContext, type Dispatch, type FC, type PropsWithChildren, useContext, useMemo, useReducer } from 'react';

import { type DemoAction, type DemoState, type HeadStart, reduceDemo, startDemo } from './demo-state';
import { createTranslate } from '../lib/translate';
import type { KitTexts } from '../texts/kit-texts';
import type { DemoTexts } from '../texts/texts';

type Demo = {
  state: DemoState;
  dispatch: Dispatch<DemoAction>;
  t: Translate;
  language: Language;
  texts: DemoTexts;
};

const DemoContext = createContext<Demo | null>(null);

export function useDemo(): Demo {
  const demo = useContext(DemoContext);
  if (!demo) {
    throw new Error('useDemo is called outside DemoProvider');
  }
  return demo;
}

type Props = PropsWithChildren<{
  language: Language;
  texts: DemoTexts;
  kitTexts: KitTexts;
  program: WorkoutExercise[];
  spare: WorkoutExercise[];
  headStart: HeadStart;
}>;

/** One program for the whole page: built in one section, trained in the next, saved in the last. */
const DemoProvider: FC<Props> = ({ language, texts, kitTexts, program, spare, headStart, children }) => {
  const [state, dispatch] = useReducer(reduceDemo, { program, spare, headStart }, startDemo);
  const demo = useMemo(
    () => ({ state, dispatch, t: createTranslate(language, kitTexts), language, texts }),
    [state, language, kitTexts, texts],
  );

  return <DemoContext value={demo}>{children}</DemoContext>;
};

export default DemoProvider;
