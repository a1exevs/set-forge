import { type ForgedItem, ForgingScene, type ForgingStep } from '@set-forge/ui';
import type { Translate } from '@set-forge/ui/lib';
import type { FC, RefObject } from 'react';

import classes from './forging-demo.module.css';
import ForgingGround from './forging-ground';
import ForgingWords from './forging-words';

type Props = {
  t: Translate;
  forged: ForgedItem;
  step: ForgingStep;
  isOver: boolean;
  itemRef: RefObject<HTMLDivElement | null>;
  stampRef: RefObject<HTMLDivElement | null>;
  titleRef: RefObject<HTMLParagraphElement | null>;
};

/** What the workout of the page has forged, on the dark ground its metals are drawn for. */
const ForgingDemo: FC<Props> = ({ t, forged, step, isOver, itemRef, stampRef, titleRef }) => (
  <ForgingGround>
    <ForgingScene t={t} forged={forged} step={step} isOver={isOver} itemRef={itemRef} stampRef={stampRef} />
    <div className={isOver ? undefined : classes.notYet}>
      <ForgingWords t={t} forged={forged} titleRef={titleRef} />
    </div>
  </ForgingGround>
);

export default ForgingDemo;
