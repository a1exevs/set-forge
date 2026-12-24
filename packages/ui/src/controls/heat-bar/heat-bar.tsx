import { FC } from 'react';

import classes from './heat-bar.module.css';
import { cssVars } from '../../lib/css-vars';

type Props = {
  /** In percent; the bar shows it by its length and its heat. */
  progress: number;
  size?: 'sm' | 'md';
  /** The work is over, even if not all of it was done: the metal is cold. */
  isOver?: boolean;
};

/** Progress as metal in the fire. Decorative: whoever draws it says the same in words. */
const HeatBar: FC<Props> = ({ progress, size = 'md', isOver = false }) => (
  <div className={`${classes.track} ${classes[size]}`} aria-hidden="true">
    <div
      className={`${classes.metal} ${isOver || progress >= 100 ? classes.cooled : ''}`}
      style={cssVars({ '--heat-bar-progress': `${progress}%` })}
    />
  </div>
);

export default HeatBar;
