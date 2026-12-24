import type { FC, PropsWithChildren } from 'react';

import classes from './plate.module.css';

type Props = PropsWithChildren<{
  as?: 'section' | 'footer';
  /** The temperature of the metal, which is its color. */
  metal: 'steel' | 'cold' | 'hot' | 'quenched' | 'blue' | 'scale';
  /** The id of the heading that names the plate. */
  labelledBy?: string;
}>;

const Plate: FC<Props> = ({ as: Tag = 'section', metal, labelledBy, children }) => (
  <Tag className={`${classes.plate} ${classes[metal]}`} aria-labelledby={labelledBy}>
    <div className={classes.column}>{children}</div>
  </Tag>
);

export default Plate;
