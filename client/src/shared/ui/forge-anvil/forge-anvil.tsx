import { FC } from 'react';

import classes from './forge-anvil.module.scss';

type Props = {
  className?: string;
};

/** An anvil strung with lights, in the colours of the forge palette around it; decorative, hidden from readers. */
const ForgeAnvil: FC<Props> = ({ className }) => (
  <svg className={[classes.anvil, className].filter(Boolean).join(' ')} viewBox="0 0 200 130" aria-hidden="true">
    <path
      className={classes.body}
      d="M20 30 h120 c20 0 34 6 46 18 c-16 -2 -30 0 -42 4 v12 c0 8 -6 12 -14 12 h-6 l10 30 h22 v14 h-122 v-14 h22 l10 -30 h-6 c-10 0 -16 -6 -20 -14 l-20 -20 z"
    />
    <path className={classes.edge} d="M30 30 h110" />
    <path className={classes.wire} d="M18 24 q60 26 140 2" />
    <circle className={classes.ember} cx="30" cy="29" r="5" />
    <circle className={classes.frost} cx="52" cy="34" r="5" />
    <circle className={classes.heat} cx="76" cy="37" r="5" />
    <circle className={classes.ember} cx="100" cy="37" r="5" />
    <circle className={classes.frost} cx="124" cy="34" r="5" />
    <circle className={classes.heat} cx="146" cy="28" r="5" />
  </svg>
);

export default ForgeAnvil;
