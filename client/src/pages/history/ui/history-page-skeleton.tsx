import { FC } from 'react';

import { WorkoutRecordSkeleton } from '@entities/workout-session-exercise';

import classes from './history-page.module.css';

type Props = {
  /** Ten fill the first screen while the first page loads; two close the list while the next one does. */
  rows?: number;
  label: string;
  className?: string;
};

/** The shape of the history rows while they load. */
const HistoryPageSkeleton: FC<Props> = ({ rows = 10, label, className }) => (
  <div role="status" aria-label={label} className={className ? `${classes.list} ${className}` : classes.list}>
    {Array.from({ length: rows }, (_: unknown, index: number) => (
      <WorkoutRecordSkeleton key={index} />
    ))}
  </div>
);

export default HistoryPageSkeleton;
