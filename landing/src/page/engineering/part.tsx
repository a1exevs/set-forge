import type { FC, PropsWithChildren } from 'react';

import classes from './part.module.css';
import { type PartId, partSourceUrl } from '../../config/part-sources';
import type { EngineeringTexts } from '../../texts/texts';

type Props = PropsWithChildren<{
  id: PartId;
  texts: EngineeringTexts;
}>;

/** A part of the page that says what it is made of while the engineering view is on. */
const Part: FC<Props> = ({ id, texts, children }) => (
  <div className={classes.part}>
    <p className={classes.note}>
      {texts.parts[id]}{' '}
      <a className={classes.source} href={partSourceUrl(id)}>
        {texts.source}
      </a>
    </p>
    {children}
  </div>
);

export default Part;
