import { cssVars } from '@set-forge/ui/lib';
import type { FC } from 'react';

import classes from './sets-ring.module.css';
import type { SetsProgress } from '../demo-state';

type Props = {
  progress: SetsProgress;
  /** The same in words. */
  label: string;
};

const SetsRing: FC<Props> = ({ progress: { done, count }, label }) => (
  <div className={classes.ring} role="img" aria-label={label} style={cssVars({ '--sets-ring-done': done / count })}>
    <svg className={classes.drawing} viewBox="0 0 80 80" aria-hidden="true">
      <circle className={classes.track} cx="40" cy="40" r="35" pathLength="1" />
      <circle className={classes.done} cx="40" cy="40" r="35" pathLength="1" />
    </svg>
    <span className={classes.count}>{`${done}/${count}`}</span>
  </div>
);

export default SetsRing;
