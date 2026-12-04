import { FC } from 'react';

import RecapCountUp from './recap-count-up-logic-layer';
import classes from './recap-slide.module.scss';
import type { RecapWorkoutsView } from '../lib/recap-number-slides';

type Props = {
  eyebrow: string;
  title: string;
  view: RecapWorkoutsView;
};

/** How many workouts the year held, and the weeks the fire burned in, one cell per week. */
const RecapWorkoutsSlide: FC<Props> = ({ eyebrow, title, view }) => (
  <div className={classes.slide}>
    <p className={classes.eyebrow}>{eyebrow}</p>
    <h2 className={classes.title}>{title}</h2>
    <p className={classes.figure}>
      <RecapCountUp className={classes.big} value={view.workouts.value} format={view.workouts.format} />
      <span className={classes.figureUnit}>{view.workouts.unit}</span>
    </p>
    <p className={classes.sub}>{view.weeks}</p>
    <div className={classes.spacer} />
    <div className={classes.weeks} aria-hidden="true">
      {view.weekCells.map((lit: boolean, week: number) => (
        <span key={week} className={lit ? classes.weekLit : classes.week} />
      ))}
    </div>
    <div className={classes.months} aria-hidden="true">
      {view.months.map((month: string) => (
        <span key={month}>{month}</span>
      ))}
    </div>
  </div>
);

export default RecapWorkoutsSlide;
