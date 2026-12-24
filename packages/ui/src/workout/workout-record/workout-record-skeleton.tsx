import { FC } from 'react';

import classes from './workout-record.module.css';
import Skeleton from '../../controls/skeleton/skeleton';

/** The shape of a closed record while it loads: a title, two meta lines, a chevron. */
const WorkoutRecordSkeleton: FC = () => (
  <div className={classes.record}>
    <div className={`${classes.header} ${classes.headerSkeleton}`}>
      <div className={classes.info}>
        <div className={classes.title}>
          <Skeleton width="50%" height="1.35rem" />
        </div>
        <div className={classes.meta}>
          <Skeleton width="6rem" height="1rem" />
          <Skeleton width="9rem" height="1rem" />
        </div>
      </div>
      <Skeleton variant="circle" width="1.25rem" height="1.25rem" />
    </div>
  </div>
);

export default WorkoutRecordSkeleton;
