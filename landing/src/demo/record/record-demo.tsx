import type { FC } from 'react';

import classes from './record-demo.module.css';
import RecordItem from './record-item-logic-layer';
import { APP_PATHS } from '../../config/app-paths';
import type { DemoTexts } from '../../texts/texts';
import type { FinishedWorkout } from '../demo-state';

type Props = {
  texts: DemoTexts;
  /** The finished workouts, the latest first. */
  records: FinishedWorkout[];
  /** The line about the year recap, or null outside its window. */
  recapText: string | null;
};

const RecordDemo: FC<Props> = ({ texts, records, recapText }) => (
  <div className={classes.records}>
    {records.length === 0 && <p className={classes.waiting}>{texts.recordWaits}</p>}
    {records.map((record: FinishedWorkout) => (
      <div key={record.finishedAt} className={classes.record}>
        <RecordItem record={record} />
      </div>
    ))}
    {recapText !== null && (
      <a className={classes.recap} href={APP_PATHS.recap}>
        {recapText}
      </a>
    )}
  </div>
);

export default RecordDemo;
