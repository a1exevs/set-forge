import { FC } from 'react';

import classes from './recap-count-up.module.scss';

type Props = {
  /** The number as it is drawn right now. */
  shown: string;
  /** The number it settles on: the only one a screen reader reads. */
  final: string;
  className?: string;
};

/** A number counting up, read out once as its final value. */
const RecapCountUp: FC<Props> = ({ shown, final, className }) => (
  <span className={className}>
    <span aria-hidden="true">{shown}</span>
    <span className={classes.final}>{final}</span>
  </span>
);

export default RecapCountUp;
