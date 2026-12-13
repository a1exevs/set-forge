import { FC } from 'react';

import { cssVars } from '@shared/lib';

import classes from './recap-slide.module.scss';
import type { RecapMuscleBar, RecapMusclesView } from '../lib/recap-chart-slides';

type Props = {
  eyebrow: string;
  title: string;
  view: RecapMusclesView;
};

/** The muscle groups by their share of the sets, from the hottest to the coldest. */
const RecapMusclesSlide: FC<Props> = ({ eyebrow, title, view }) => (
  <div className={classes.slide}>
    <p className={classes.eyebrow}>{eyebrow}</p>
    <h2 className={classes.title}>{title}</h2>
    <p className={classes.hottest}>{view.hottest}</p>
    <div className={classes.spacer} />
    <ul className={classes.muscleBars}>
      {view.bars.map((bar: RecapMuscleBar) => (
        <li key={bar.group} className={classes.muscleRow} data-cold={bar.cold || undefined}>
          <span className={classes.muscleLabel}>{bar.label}</span>
          <span className={classes.muscleTrack}>
            <span
              className={classes.muscleFill}
              data-heat={bar.heat}
              style={cssVars({ '--recap-bar': String(bar.scale) })}
            />
          </span>
          <span className={classes.musclePercent}>{bar.percent}</span>
        </li>
      ))}
    </ul>
    {view.note && <p className={classes.note}>{view.note}</p>}
  </div>
);

export default RecapMusclesSlide;
