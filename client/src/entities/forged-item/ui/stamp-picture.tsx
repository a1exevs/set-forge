import type { FC } from 'react';

import type { Translate } from '@shared/lib';

import MetalPiece from './metal-piece-logic-layer';
import classes from './metal-piece.module.css';
import type { Metal, StampId } from '../config/forged-items';
import { STAMP_SHAPES } from '../config/stamp-shapes';
import { stampWords } from '../lib/forged-item-labels';

type Props = {
  t: Translate;
  stamp: StampId;
  metal: Metal;
  isCooling?: boolean;
};

/** The mark of the smith, in the metal of the item. */
const StampPicture: FC<Props> = ({ t, stamp, metal, isCooling }) => {
  const { shape, y, fontSize } = STAMP_SHAPES[stamp];

  return (
    <MetalPiece metal={metal} viewBox="0 0 240 100" isSmooth isCooling={isCooling}>
      {shape}
      <text
        data-part="ink"
        className={classes.words}
        x="120"
        y={y}
        fontSize={fontSize}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {stampWords(stamp, t)}
      </text>
    </MetalPiece>
  );
};

export default StampPicture;
