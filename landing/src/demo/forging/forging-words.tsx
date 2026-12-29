import { type ForgedItem, forgedItemTitle, metalLabel } from '@set-forge/ui';
import type { Translate } from '@set-forge/ui/lib';
import type { FC, Ref } from 'react';

import classes from './forging-words.module.css';

type Props = {
  t: Translate;
  forged: ForgedItem;
  titleRef?: Ref<HTMLParagraphElement>;
};

/** The name of the item and its metal. */
const ForgingWords: FC<Props> = ({ t, forged, titleRef }) => (
  <div>
    <p ref={titleRef} className={classes.title} tabIndex={-1}>
      {forgedItemTitle(forged, t)}
    </p>
    <p className={classes.metal}>{metalLabel(forged.metal, t)}</p>
  </div>
);

export default ForgingWords;
