import { FC } from 'react';

import { cssVars, type Snowflake } from '@shared/lib';

import classes from './snowfall.module.scss';

type Props = {
  flakes: Snowflake[];
};

/** Snow behind the page: a fixed layer under the content that takes no presses; still under reduced motion. */
const Snowfall: FC<Props> = ({ flakes }) => (
  <div className={classes.snowfall} aria-hidden="true">
    {flakes.map((flake: Snowflake, index: number) => (
      <span
        key={index}
        className={classes.flake}
        style={cssVars({
          '--snow-left': `${flake.left}%`,
          '--snow-size': `${flake.size}px`,
          '--snow-duration': `${flake.duration}s`,
          '--snow-delay': `${flake.delay}s`,
          '--snow-sway': `${flake.sway}px`,
          '--snow-opacity': String(flake.opacity),
        })}
      />
    ))}
  </div>
);

export default Snowfall;
