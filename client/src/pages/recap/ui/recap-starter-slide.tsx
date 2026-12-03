import { FC } from 'react';

import classes from './recap-slide.module.scss';

type Props = {
  eyebrow: string;
  title: string;
  workouts: string;
  workoutsWord: string;
  encouragement: string;
};

/** The one figure of a short year: how many workouts, and a push for the next one. */
const RecapStarterSlide: FC<Props> = ({ eyebrow, title, workouts, workoutsWord, encouragement }) => (
  <div className={classes.slide}>
    <p className={classes.eyebrow}>{eyebrow}</p>
    <h2 className={classes.title}>{title}</h2>
    <p className={classes.big}>{workouts}</p>
    <p className={classes.sub}>{workoutsWord}</p>
    <div className={classes.spacer} />
    <p className={classes.note}>{encouragement}</p>
  </div>
);

export default RecapStarterSlide;
