import type { FC, PropsWithChildren } from 'react';

import { cssVars } from '@shared/lib';

import classes from './metal-piece.module.css';
import type { Metal } from '../config/forged-items';

type PaintProps = {
  id: string;
  metal: Metal;
  /** The sheen alone: words are not read on a pattern. */
  isSmooth: boolean;
};

/** How the light lies on a metal; damask and meteoric iron have a pattern of their own. */
const MetalPaint: FC<PaintProps> = ({ id, metal, isSmooth }) => {
  if (metal === 'damask' && !isSmooth) {
    return (
      <pattern id={id} width="44" height="22" patternUnits="userSpaceOnUse">
        <rect className={classes.ground} width="44" height="22" />
        <path
          className={classes.vein}
          strokeWidth={1.7}
          d="M0 3C8-3 14 9 22 3S36-3 44 3M0 9C7 4 15 15 22 9S37 3 44 9M0 15C9 9 13 21 22 15S35 9 44 15M0 21C8 16 14 27 22 21S36 15 44 21"
        />
        <path className={classes.shade} strokeWidth={1.6} d="M0 12C8 6 14 18 22 12S36 6 44 12" />
      </pattern>
    );
  }
  if (metal === 'meteoric' && !isSmooth) {
    return (
      <pattern id={id} width="52" height="45" patternUnits="userSpaceOnUse">
        <rect className={classes.ground} width="52" height="45" />
        <path
          className={classes.vein}
          strokeWidth={2.6}
          d="M0 11H30M20 33H52M0 45 26 0M22 45 38 17M52 45 30 7M14 45 0 21"
        />
        <path className={classes.vein} strokeWidth={1.2} d="M8 22H52M0 39H18M8 45 34 0M40 45 52 24M44 45 18 0" />
      </pattern>
    );
  }
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="70" y2="90" spreadMethod="reflect">
      <stop className={classes.dark} />
      <stop className={classes.light} offset="0.75" />
      <stop className={classes.light} offset="1" />
    </linearGradient>
  );
};

type Props = PropsWithChildren<{
  /** The id of the paint, one on the page. */
  paintId: string;
  metal: Metal;
  viewBox: string;
  isSmooth?: boolean;
  /** The heat goes and the metal comes through. */
  isCooling?: boolean;
}>;

/** A drawing made of a metal. Decorative: the words about it stand next to it. */
const MetalPiece: FC<Props> = ({ paintId, metal, viewBox, isSmooth = false, isCooling = false, children }) => {
  return (
    <span className={`${classes.piece} ${classes[metal]}`} style={cssVars({ '--metal-paint': `url(#${paintId})` })}>
      {isCooling && (
        <svg className={`${classes.drawing} ${classes.hot} ${classes.cooling}`} viewBox={viewBox} aria-hidden>
          {children}
        </svg>
      )}
      <svg
        className={`${classes.drawing} ${classes.painted} ${isCooling ? classes.appearing : ''}`}
        viewBox={viewBox}
        aria-hidden
      >
        <defs>
          <MetalPaint id={paintId} metal={metal} isSmooth={isSmooth} />
        </defs>
        {children}
      </svg>
    </span>
  );
};

export default MetalPiece;
