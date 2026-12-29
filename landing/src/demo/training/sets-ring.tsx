import { cssVars } from '@set-forge/ui/lib';
import type { FC } from 'react';

import classes from './sets-ring.module.css';
import type { SetsProgress } from '../demo-state';

type Props = {
  progress: SetsProgress;
};

/** A drawing for the eye: the total beside it says the same in words. */
const SetsRing: FC<Props> = ({ progress: { done, count } }) => (
  <div className={classes.ring} aria-hidden="true" style={cssVars({ '--sets-ring-done': done / count })}>
    <svg className={classes.drawing} viewBox="0 0 80 80">
      <circle className={classes.track} cx="40" cy="40" r="35" pathLength="1" />
      <circle className={classes.done} cx="40" cy="40" r="35" pathLength="1" />
    </svg>
    <span className={classes.count}>{`${done}/${count}`}</span>
  </div>
);

export default SetsRing;
