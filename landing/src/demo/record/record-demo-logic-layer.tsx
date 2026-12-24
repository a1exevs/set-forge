import { resolveRecapYear } from '@set-forge/ui';
import { type FC, useSyncExternalStore } from 'react';

import { recapLine } from './recap-line';
import RecordDemo from './record-demo';
import { useDemo } from '../demo-provider';

const RecordDemoLogicLayer: FC = () => {
  const { state, texts } = useDemo();
  // The page is built once: the season is known only in the browser
  const recapYear = useSyncExternalStore<number | null>(
    () => () => undefined,
    () => resolveRecapYear(new Date()),
    () => null,
  );

  return (
    <RecordDemo
      texts={texts}
      records={state.history}
      recapText={recapYear === null ? null : recapLine(texts.recap, recapYear)}
    />
  );
};

export default RecordDemoLogicLayer;
