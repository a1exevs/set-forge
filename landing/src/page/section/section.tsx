import type { ComponentProps, FC, PropsWithChildren } from 'react';

import classes from './section.module.css';
import type { SectionTexts } from '../../texts/texts';
import Plate from '../plate/plate';

type Props = PropsWithChildren<{
  id: string;
  metal: ComponentProps<typeof Plate>['metal'];
  texts: SectionTexts;
  /** `call` ends in an action under its words, not in a demo beside them; `aside` is a strip out of the story. */
  kind?: 'demo' | 'call' | 'aside';
}>;

const Section: FC<Props> = ({ id, metal, texts, kind = 'demo', children }) => (
  <Plate metal={metal} labelledBy={id}>
    <div className={`${classes.layout} ${kind === 'demo' ? '' : classes[kind]}`}>
      <div className={classes.words}>
        {texts.temperature && <p className={classes.temperature}>{texts.temperature}</p>}
        <h2 id={id} className={classes.heading}>
          {texts.heading}
        </h2>
        {texts.text && <p className={classes.text}>{texts.text}</p>}
      </div>
      {children}
    </div>
  </Plate>
);

export default Section;
