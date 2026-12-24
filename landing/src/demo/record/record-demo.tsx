import type { FC } from 'react';

import classes from './record-demo.module.css';
import RecordItem from './record-item-logic-layer';
import type { DemoTexts } from '../../texts/texts';
import type { FinishedWorkout } from '../demo-state';

type Props = {
  texts: DemoTexts;
  /** The finished workouts, the latest first. */
  records: FinishedWorkout[];
};

const RecordDemo: FC<Props> = ({ texts, records }) =>
  records.length === 0 ? (
    <p className={classes.waiting}>{texts.recordWaits}</p>
  ) : (
    <div className={classes.records}>
      {records.map((record: FinishedWorkout) => (
        <div key={record.finishedAt} className={classes.record}>
          <RecordItem record={record} />
        </div>
      ))}
    </div>
  );

export default RecordDemo;
