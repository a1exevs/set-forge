import type { FC } from 'react';

import { stampWords } from '../forged-item-labels';
import type { Metal, StampId } from '../forged-items';
import MetalPiece from './metal-piece-logic-layer';
import classes from './metal-piece.module.css';
import type { Translate } from '../../lib/translate';
import { STAMP_SHAPES } from '../stamp-shapes';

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
