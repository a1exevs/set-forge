import { ButtonLink, ColdAnvil } from '@set-forge/ui';
import type { FC, Ref } from 'react';

import classes from './record-demo.module.css';
import RecordItem from './record-item-logic-layer';
import { APP_PATHS } from '../../config/app-paths';
import type { DemoTexts } from '../../texts/texts';
import type { FinishedWorkout } from '../demo-state';

type Props = {
  texts: DemoTexts;
  /** The finished workouts, the latest first. */
  records: FinishedWorkout[];
  /** The record that has met the visitor's eyes: it goes into the water then, not out of sight. */
  seenAt: number | null;
  latestRef: Ref<HTMLDivElement>;
  /** The line about the year recap, or null outside its window. */
  recapText: string | null;
};

const RecordDemo: FC<Props> = ({ texts, records, seenAt, latestRef, recapText }) => (
  <div className={classes.records}>
    {records.length === 0 && (
      <div className={classes.waiting}>
        <ColdAnvil />
        <p>{texts.recordWaits}</p>
      </div>
    )}
    {records.map((record: FinishedWorkout, index: number) => (
      <div
        key={record.finishedAt}
        ref={index === 0 ? latestRef : undefined}
        className={`${classes.record} ${record.finishedAt === seenAt ? classes.quenched : index === 0 ? classes.hot : ''}`}
      >
        <RecordItem record={record} />
      </div>
    ))}
    {records.length > 0 && (
      <div className={classes.guest}>
        <ButtonLink href={APP_PATHS.signUp}>{texts.keep}</ButtonLink>
      </div>
    )}
    {recapText !== null && (
      <div className={classes.member}>
        <a className={classes.recap} href={APP_PATHS.recap}>
          {recapText}
        </a>
      </div>
    )}
  </div>
);

export default RecordDemo;
