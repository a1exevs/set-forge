import type { ComponentProps, FC, PropsWithChildren } from 'react';

import classes from './section.module.css';
import type { SectionTexts } from '../../texts/texts';
import Plate from '../plate/plate';

type Props = PropsWithChildren<{
  id: string;
  metal: ComponentProps<typeof Plate>['metal'];
  texts: SectionTexts;
  /** A section that ends in an action, not in a demo: the action follows the words instead of standing alone beside them. */
  isCall?: boolean;
}>;

const Section: FC<Props> = ({ id, metal, texts, isCall = false, children }) => (
  <Plate metal={metal} labelledBy={id}>
    <div className={`${classes.layout} ${isCall ? classes.call : ''}`}>
      <div className={classes.words}>
        <p className={classes.temperature}>{texts.temperature}</p>
        <h2 id={id} className={classes.heading}>
          {texts.heading}
        </h2>
        <p className={classes.text}>{texts.text}</p>
      </div>
      {children}
    </div>
  </Plate>
);

export default Section;
