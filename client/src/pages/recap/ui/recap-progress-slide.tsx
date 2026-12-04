import { FC } from 'react';

import RecapCountUp from './recap-count-up-logic-layer';
import classes from './recap-slide.module.scss';
import {
  RECAP_PROGRESS_CHART,
  type RecapChartPoint,
  type RecapMonthTick,
  type RecapProgressView,
} from '../lib/recap-chart-slides';

type Props = {
  eyebrow: string;
  view: RecapProgressView;
};

/** The exercise that grew most, from its first month to its last, with the line of its monthly best. */
const RecapProgressSlide: FC<Props> = ({ eyebrow, view }) => (
  <div className={classes.slide}>
    <p className={classes.eyebrow}>{eyebrow}</p>
    <h2 className={classes.title}>{view.title}</h2>
    <p className={classes.progressFigure}>
      <span className={classes.progressFrom}>{view.from}</span>
      <span className={classes.progressTo}>
        <RecapCountUp value={view.to.value} format={view.to.format} /> {view.to.unit}
      </span>
    </p>
    <p className={classes.sub}>{view.growth}</p>
    <div className={classes.spacer} />
    <svg
      className={classes.progressChart}
      viewBox={`0 0 ${RECAP_PROGRESS_CHART.width} ${RECAP_PROGRESS_CHART.height}`}
      aria-hidden="true"
    >
      <path className={classes.progressLine} d={view.path} pathLength={1} />
      {view.points.map((point: RecapChartPoint) => (
        <circle key={point.x} className={classes.progressPoint} cx={point.x} cy={point.y} r={3} />
      ))}
      <circle className={classes.progressLast} cx={view.last.x} cy={view.last.y} r={5} />
      {view.months.map((month: RecapMonthTick) => (
        <text
          key={month.x}
          className={classes.progressMonth}
          x={month.x}
          y={RECAP_PROGRESS_CHART.label}
          textAnchor="middle"
        >
          {month.label}
        </text>
      ))}
    </svg>
  </div>
);

export default RecapProgressSlide;
