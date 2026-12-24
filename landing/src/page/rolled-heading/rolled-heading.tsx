import { cssVars } from '@set-forge/ui/lib';
import type { FC } from 'react';

import classes from './rolled-heading.module.css';
import type { RolledLine } from '../../texts/texts';

type Props = {
  id: string;
  /** The tall line, metal before the strike. */
  billet: RolledLine;
  /** The flat line, metal after it. */
  sheet: RolledLine;
};

const RolledHeading: FC<Props> = ({ id, billet, sheet }) => (
  <h1 id={id} className={classes.heading}>
    <span className={`${classes.line} ${classes.billet}`} style={cssVars({ '--rolled-heading-fit': billet.fit })}>
      {billet.text}
    </span>{' '}
    <span className={`${classes.line} ${classes.sheet}`} style={cssVars({ '--rolled-heading-fit': sheet.fit })}>
      {sheet.text}
    </span>
  </h1>
);

export default RolledHeading;
