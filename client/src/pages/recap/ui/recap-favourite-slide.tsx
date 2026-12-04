import { FC } from 'react';

import classes from './recap-slide.module.scss';
import type { RecapFavouriteView, RecapRunnerUp, RecapStat } from '../lib/recap-number-slides';

type Props = {
  eyebrow: string;
  title: string;
  runnersUpTitle: string;
  view: RecapFavouriteView;
};

/** The exercise of the year with its figures, and the ones that came after it. */
const RecapFavouriteSlide: FC<Props> = ({ eyebrow, title, runnersUpTitle, view }) => (
  <div className={classes.slide}>
    <p className={classes.eyebrow}>{eyebrow}</p>
    <h2 className={classes.title}>{title}</h2>
    <p className={classes.favouriteName}>{view.name}</p>
    <dl className={classes.stats}>
      {view.stats.map((stat: RecapStat) => (
        <div key={stat.key} className={classes.stat}>
          <dt className={classes.statLabel}>{stat.label}</dt>
          <dd className={classes.statValue}>{stat.value}</dd>
        </div>
      ))}
    </dl>
    <div className={classes.spacer} />
    {view.runnersUp.length > 0 && (
      <>
        <p className={classes.sub}>{runnersUpTitle}</p>
        <ol className={classes.runnersUp}>
          {view.runnersUp.map((runnerUp: RecapRunnerUp) => (
            <li key={runnerUp.name} className={classes.runnerUp}>
              <span className={classes.runnerUpName}>{runnerUp.name}</span>
              <span className={classes.runnerUpCount}>{runnerUp.workouts}</span>
            </li>
          ))}
        </ol>
      </>
    )}
  </div>
);

export default RecapFavouriteSlide;
