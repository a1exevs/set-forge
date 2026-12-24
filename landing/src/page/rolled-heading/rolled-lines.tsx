import { cssVars } from '@set-forge/ui/lib';
import type { FC } from 'react';

import classes from './rolled-heading.module.css';
import type { RolledLine } from '../../texts/texts';

type Props = {
  /** The tall line, metal before the strike. */
  billet: RolledLine;
  /** The flat line, metal after it. */
  sheet: RolledLine;
};

const RolledLines: FC<Props> = ({ billet, sheet }) => (
  <>
    <span className={`${classes.line} ${classes.billet}`} style={cssVars({ '--rolled-heading-fit': billet.fit })}>
      {billet.text}
    </span>{' '}
    <span className={`${classes.line} ${classes.sheet}`} style={cssVars({ '--rolled-heading-fit': sheet.fit })}>
      {sheet.text}
    </span>
  </>
);

export default RolledLines;
