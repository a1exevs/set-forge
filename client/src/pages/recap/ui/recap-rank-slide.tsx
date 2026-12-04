import { FC } from 'react';

import classes from './recap-slide.module.scss';
import type { RecapRankStep, RecapRankView } from '../lib/recap-number-slides';

type Props = {
  eyebrow: string;
  view: RecapRankView;
};

/** The rank of the year on the ladder of all ranks, and how far the next one is. */
const RecapRankSlide: FC<Props> = ({ eyebrow, view }) => (
  <div className={classes.slide}>
    <p className={classes.eyebrow}>{eyebrow}</p>
    <h2 className={classes.title}>{view.title}</h2>
    <ol className={classes.ranks}>
      {view.ladder.map((step: RecapRankStep) => (
        <li
          key={step.rank}
          className={classes.rank}
          data-state={step.state}
          aria-current={step.state === 'current' || undefined}
        >
          <span className={classes.rankDot} />
          <span className={classes.rankLabel}>{step.label}</span>
          <span className={classes.rankFrom}>{step.from}</span>
        </li>
      ))}
    </ol>
    <div className={classes.spacer} />
    <p className={classes.sub}>{view.next}</p>
  </div>
);

export default RecapRankSlide;
