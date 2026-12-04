import { FC } from 'react';

import { cssVars } from '@shared/lib';

import RecapCountUp from './recap-count-up-logic-layer';
import classes from './recap-slide.module.scss';
import type { RecapTimeView } from '../lib/recap-number-slides';

type Props = {
  eyebrow: string;
  title: string;
  view: RecapTimeView;
};

/** The hours in the gym, counted in screenings of a film of the interface language. */
const RecapTimeSlide: FC<Props> = ({ eyebrow, title, view }) => (
  <div className={classes.slide}>
    <p className={classes.eyebrow}>{eyebrow}</p>
    <h2 className={classes.title}>{title}</h2>
    <p className={classes.figure}>
      <RecapCountUp className={classes.big} value={view.hours.value} format={view.hours.format} />
      <span className={classes.figureUnit}>{view.hours.unit}</span>
    </p>
    <div className={classes.spacer} />
    <div className={classes.reels} aria-hidden="true">
      {view.comparison.icons.map((share: number, index: number) => (
        <span key={index} className={classes.reel} style={cssVars({ '--forge-share': String(share) })} />
      ))}
    </div>
    {view.comparison.overflow && (
      <p className={classes.overflow} aria-hidden="true">
        {view.comparison.overflow}
      </p>
    )}
    <p className={classes.note}>{view.comparison.text}</p>
  </div>
);

export default RecapTimeSlide;
