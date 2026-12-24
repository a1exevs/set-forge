import { FC } from 'react';

import classes from './heat-bar.module.css';
import { cssVars } from '../../lib/css-vars';

type Props = {
  /** In percent; the bar shows it by its length and its heat. */
  progress: number;
  size?: 'sm' | 'md';
};

/** Progress as metal in the fire. Decorative: whoever draws it says the same in words. */
const HeatBar: FC<Props> = ({ progress, size = 'md' }) => (
  <div className={`${classes.track} ${classes[size]}`} aria-hidden="true">
    <div
      className={`${classes.metal} ${progress >= 100 ? classes.cooled : ''}`}
      style={cssVars({ '--heat-bar-progress': `${progress}%` })}
    />
  </div>
);

export default HeatBar;
