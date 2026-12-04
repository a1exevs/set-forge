import { FC } from 'react';

import classes from './recap-slide.module.scss';
import type { RecapSummary, RecapSummaryItem } from '../lib/recap-summary';

type Props = {
  eyebrow: string;
  summary: RecapSummary;
};

/** The last slide: the year on one card. */
const RecapSummarySlide: FC<Props> = ({ eyebrow, summary }) => (
  <div className={classes.slide}>
    <p className={classes.eyebrow}>{eyebrow}</p>
    <div className={classes.card}>
      <p className={classes.cardHeading}>{summary.heading}</p>
      <p className={classes.cardRank}>{summary.rank}</p>
      <dl className={classes.cardGrid}>
        {summary.items.map((item: RecapSummaryItem) => (
          <div key={item.key} className={classes.cardItem}>
            <dt className={classes.cardLabel}>{item.label}</dt>
            <dd className={classes.cardValue}>{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  </div>
);

export default RecapSummarySlide;
