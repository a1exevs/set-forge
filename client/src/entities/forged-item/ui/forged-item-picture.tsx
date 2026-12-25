import type { FC } from 'react';

import MetalPiece from './metal-piece-logic-layer';
import classes from './metal-piece.module.css';
import type { ForgedItemId, ForgingPhase, Metal } from '../config/forged-items';
import { ITEM_SHAPES } from '../config/item-shapes';

type Props = {
  item: ForgedItemId;
  metal: Metal;
  phase?: ForgingPhase;
};

/** A forged item in the width of its parent. Decorative: its name stands next to it. */
const ForgedItemPicture: FC<Props> = ({ item, metal, phase = 'cold' }) => {
  if (phase === 'cooling' || phase === 'cold') {
    return (
      <MetalPiece metal={metal} viewBox="0 0 160 160" isCooling={phase === 'cooling'}>
        {ITEM_SHAPES[item]}
      </MetalPiece>
    );
  }
  return (
    <span className={classes.piece}>
      <svg
        className={`${classes.drawing} ${classes.hot} ${phase === 'ingot' ? '' : classes.rough} ${phase === 'closer' ? classes.closer : ''}`}
        viewBox="0 0 160 160"
        aria-hidden
      >
        {phase === 'ingot' ? <rect x="22" y="58" width="116" height="46" rx="7" /> : ITEM_SHAPES[item]}
      </svg>
    </span>
  );
};

export default ForgedItemPicture;
