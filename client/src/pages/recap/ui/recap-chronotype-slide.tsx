import { FC } from 'react';

import { cssVars } from '@shared/lib';

import classes from './recap-slide.module.scss';
import { RECAP_HOUR_TICKS, type RecapChronotypeView, type RecapHourColumn } from '../lib/recap-chart-slides';

type Props = {
  eyebrow: string;
  view: RecapChronotypeView;
};

/** When the user comes to the forge: the persona, the habit and the starts of every hour of the day. */
const RecapChronotypeSlide: FC<Props> = ({ eyebrow, view }) => (
  <div className={classes.slide}>
    <p className={classes.eyebrow}>{eyebrow}</p>
    <h2 className={classes.persona}>{view.persona}</h2>
    <p className={classes.sub}>{view.habit}</p>
    <div className={classes.spacer} />
    <div className={classes.hours} aria-hidden="true">
      {view.columns.map((column: RecapHourColumn) => (
        <span
          key={column.hour}
          className={classes.hour}
          data-peak={column.peak || undefined}
          style={cssVars({ '--forge-bar': String(column.scale) })}
        />
      ))}
    </div>
    <div className={classes.hourTicks} aria-hidden="true">
      {RECAP_HOUR_TICKS.map((tick: string) => (
        <span key={tick}>{tick}</span>
      ))}
    </div>
    <p className={classes.note}>{view.earliest}</p>
  </div>
);

export default RecapChronotypeSlide;
