import { FC } from 'react';

import classes from './recap-slide.module.scss';

type Props = {
  year: number;
  title: string;
  subtitle: string;
  hint: string;
};

/** The opening slide: the year over an anvil strung with lights. */
const RecapCoverSlide: FC<Props> = ({ year, title, subtitle, hint }) => (
  <div className={`${classes.slide} ${classes.cover}`}>
    <svg className={classes.anvil} viewBox="0 0 200 130" aria-hidden="true">
      <path
        className={classes.anvilBody}
        d="M20 30 h120 c20 0 34 6 46 18 c-16 -2 -30 0 -42 4 v12 c0 8 -6 12 -14 12 h-6 l10 30 h22 v14 h-122 v-14 h22 l10 -30 h-6 c-10 0 -16 -6 -20 -14 l-20 -20 z"
      />
      <path className={classes.anvilEdge} d="M30 30 h110" />
      <path className={classes.anvilWire} d="M18 24 q60 26 140 2" />
      <circle className={classes.lightEmber} cx="30" cy="29" r="5" />
      <circle className={classes.lightFrost} cx="52" cy="34" r="5" />
      <circle className={classes.lightHeat} cx="76" cy="37" r="5" />
      <circle className={classes.lightEmber} cx="100" cy="37" r="5" />
      <circle className={classes.lightFrost} cx="124" cy="34" r="5" />
      <circle className={classes.lightHeat} cx="146" cy="28" r="5" />
    </svg>
    <p className={classes.year}>{year}</p>
    <h1 className={classes.title}>{title}</h1>
    <p className={classes.sub}>{subtitle}</p>
    <p className={classes.hint}>{hint}</p>
  </div>
);

export default RecapCoverSlide;
