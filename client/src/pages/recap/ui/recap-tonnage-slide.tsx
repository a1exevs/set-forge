import { FC } from 'react';

import { cssVars } from '@shared/lib';

import RecapCountUp from './recap-count-up-logic-layer';
import classes from './recap-slide.module.scss';
import type { RecapTonnageView } from '../lib/recap-number-slides';

type Props = {
  eyebrow: string;
  title: string;
  view: RecapTonnageView;
};

type TonnageIconProps = { kind: RecapTonnageView['icon'] };

const TonnageIcon: FC<TonnageIconProps> = ({ kind }) =>
  kind === 'bell' ? (
    <svg className={classes.bell} viewBox="0 0 60 52">
      <path className={classes.bellBody} d="M30 6 c-13 0 -19 11 -19 27 l-7 12 h52 l-7 -12 c0 -16 -6 -27 -19 -27z" />
      <rect className={classes.bellBody} x="26" y="1" width="8" height="7" rx="2" />
      <circle className={classes.lightHeat} cx="30" cy="47" r="4" />
      <path className={classes.bellRim} d="M14 40 h32" />
    </svg>
  ) : (
    <svg className={classes.whale} viewBox="0 4 80 42">
      <path
        className={classes.whaleBody}
        d="M4 28 c4 -12 26 -18 46 -12 c8 2 14 7 18 10 l9 -9 l-2 13 l3 12 l-10 -7 c-8 8 -32 12 -48 6 c-9 -3 -15 -7 -16 -13z"
      />
      <circle className={classes.whaleEye} cx="16" cy="27" r="2" />
      <path className={classes.whaleSpout} d="M22 14 c-2 -5 -6 -7 -9 -7 M22 14 c1 -5 4 -8 8 -9" />
    </svg>
  );

/** The tonnage of the year, weighed in the unit of the interface language. */
const RecapTonnageSlide: FC<Props> = ({ eyebrow, title, view }) => (
  <div className={classes.slide}>
    <p className={classes.eyebrow}>{eyebrow}</p>
    <h2 className={classes.title}>{title}</h2>
    <p className={classes.figure}>
      <RecapCountUp className={classes.big} value={view.tonnes.value} format={view.tonnes.format} />
      <span className={classes.figureUnit}>{view.tonnes.unit}</span>
    </p>
    {view.bodyweight && <p className={classes.sub}>{view.bodyweight}</p>}
    <div className={classes.spacer} />
    <div className={classes.icons} aria-hidden="true">
      {view.comparison.icons.map((share: number, index: number) => (
        <span key={index} className={classes.icon} style={cssVars({ '--recap-share': String(share) })}>
          <span className={classes.iconOutline}>
            <TonnageIcon kind={view.icon} />
          </span>
          <span className={classes.iconFill}>
            <TonnageIcon kind={view.icon} />
          </span>
        </span>
      ))}
      {view.comparison.overflow && <span className={classes.overflow}>{view.comparison.overflow}</span>}
    </div>
    <p className={classes.note}>{view.comparison.text}</p>
  </div>
);

export default RecapTonnageSlide;
