import type { FC, PropsWithChildren } from 'react';

import classes from './plate.module.css';

type Props = PropsWithChildren<{
  as?: 'section' | 'header' | 'footer';
  /** `cold` and `surface` are the colors of the app, `hot` and `blue` have their own in both themes. */
  metal: 'cold' | 'hot' | 'blue' | 'surface';
  /** The id of the heading that names the plate. */
  labelledBy?: string;
}>;

const Plate: FC<Props> = ({ as: Tag = 'section', metal, labelledBy, children }) => (
  <Tag className={`${classes.plate} ${classes[metal]}`} aria-labelledby={labelledBy}>
    <div className={classes.column}>{children}</div>
  </Tag>
);

export default Plate;
