import type { ReactElement } from 'react';

import type { StampId } from './forged-items';
import { Around } from './shape-parts';

type StampShape = {
  shape: ReactElement;
  /** The middle and the size of the words. */
  y: number;
  fontSize: number;
};

/** The drawings of the stamps, 240 by 100. */
export const STAMP_SHAPES: Record<StampId, StampShape> = {
  forged: {
    y: 50,
    fontSize: 31,
    shape: (
      <>
        <rect x="10" y="14" width="220" height="72" rx="8" />
        <rect data-part="relief" x="18" y="22" width="204" height="56" rx="4" />
      </>
    ),
  },
  hardened: {
    y: 50,
    fontSize: 28,
    shape: (
      <>
        <path d="M34 10H206L234 50 206 90H34L6 50Z" />
        <path data-part="relief" d="M39 19H201L223 50 201 81H39L17 50Z" />
      </>
    ),
  },
  honest: {
    y: 43,
    fontSize: 24,
    shape: (
      <>
        <path d="M2 24H40V88H2L18 56ZM238 24H200V88H238L222 56Z" />
        <path d="M26 10H214V74H26Z" />
        <path data-part="relief" d="M34 18H206V66H34ZM26 74 40 86M214 74 200 86" />
      </>
    ),
  },
  power: {
    y: 45,
    fontSize: 30,
    shape: (
      <>
        <path d="M52 6H188V42C188 70 160 88 120 98 80 88 52 70 52 42Z" />
        <path data-part="relief" d="M61 15H179V42C179 64 154 80 120 88 86 80 61 64 61 42Z" />
      </>
    ),
  },
  brand: {
    y: 48,
    fontSize: 40,
    shape: (
      <>
        <circle cx="120" cy="50" r="49" />
        <circle data-part="relief" cx="120" cy="50" r="42" />
        <circle data-part="relief" cx="120" cy="50" r="38" />
        <path data-part="ink" d="M104 73H136V77H104Z" />
      </>
    ),
  },
  heat: {
    y: 50,
    fontSize: 20,
    shape: (
      <>
        <Around count={12} x={120} y={50}>
          <path d="M120 0 134 20H106Z" />
        </Around>
        <circle cx="120" cy="50" r="36" />
        <circle data-part="relief" cx="120" cy="50" r="30" />
      </>
    ),
  },
  forever: {
    y: 50,
    fontSize: 32,
    shape: (
      <>
        <ellipse cx="120" cy="50" rx="114" ry="44" />
        <ellipse data-part="relief" cx="120" cy="50" rx="104" ry="35" />
      </>
    ),
  },
  solid: {
    y: 50,
    fontSize: 27,
    shape: (
      <>
        <path d="M120 0 236 50 120 100 4 50Z" />
        <path data-part="relief" d="M120 11 210 50 120 89 30 50Z" />
      </>
    ),
  },
  handmade: {
    y: 50,
    fontSize: 20,
    shape: (
      <>
        <path d="M10 12H230V32A18 18 0 0 0 230 68V88H10V68A18 18 0 0 0 10 32Z" />
        <path data-part="relief" d="M36 20H204M36 80H204" />
      </>
    ),
  },
  done: {
    y: 42,
    fontSize: 28,
    shape: (
      <>
        <path d="M4 14H236V34C200 38 190 46 190 58V68L214 78V94H26V78L50 68V58C50 44 26 38 4 14Z" />
        <path data-part="relief" d="M62 80H178" />
      </>
    ),
  },
};
