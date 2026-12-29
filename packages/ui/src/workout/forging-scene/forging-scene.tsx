import type { FC, RefObject } from 'react';

import { FORGING_PHASES, type ForgingStep } from '../forging';
import classes from './forging-scene.module.css';
import type { Translate } from '../../lib/translate';
import ForgedItemPicture from '../forged-item/forged-item-picture';
import StampPicture from '../forged-item/stamp-picture';
import type { ForgedItem } from '../forged-items';

type Props = {
  t: Translate;
  forged: ForgedItem;
  step: ForgingStep;
  /** The last strike has fallen. */
  isOver: boolean;
  itemRef: RefObject<HTMLDivElement | null>;
  stampRef: RefObject<HTMLDivElement | null>;
};

/** An item under the hammer and its stamp, on a dark ground. Decorative: the words about it stand next to it. */
const ForgingScene: FC<Props> = ({ t, forged: { item, metal, stage, stamp }, step, isOver, itemRef, stampRef }) => (
  <div className={`${classes.scene} ${step !== 'ingot' && step !== 'done' ? classes[step] : ''}`}>
    <div ref={itemRef} className={classes.item}>
      <ForgedItemPicture item={item} metal={metal} stage={stage} phase={FORGING_PHASES[step]} />
    </div>
    {stamp && (
      <div ref={stampRef} className={classes.stampPlace}>
        {isOver && (
          <div className={step === 'stamped' ? classes.stamp : ''}>
            <StampPicture t={t} stamp={stamp} metal={metal} isCooling={step === 'stamped'} />
          </div>
        )}
      </div>
    )}
  </div>
);

export default ForgingScene;
