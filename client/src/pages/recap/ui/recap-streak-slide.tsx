import { FC } from 'react';

import { cssVars } from '@shared/lib';

import RecapCountUp from './recap-count-up-logic-layer';
import classes from './recap-slide.module.scss';
import { RECAP_CHAIN, type RecapStreakView } from '../lib/recap-chart-slides';

type Props = {
  eyebrow: string;
  title: string;
  view: RecapStreakView;
};

/** The longest run of weeks in a row, one chain link a week. */
const RecapStreakSlide: FC<Props> = ({ eyebrow, title, view }) => (
  <div className={classes.slide}>
    <p className={classes.eyebrow}>{eyebrow}</p>
    <h2 className={classes.title}>{title}</h2>
    <p className={classes.figure}>
      <RecapCountUp className={classes.big} value={view.weeks.value} format={view.weeks.format} />
      <span className={classes.figureUnit}>{view.weeks.unit}</span>
    </p>
    <p className={classes.sub}>{view.period}</p>
    <div className={classes.spacer} />
    <svg className={classes.chain} viewBox={`0 0 ${RECAP_CHAIN.width} ${RECAP_CHAIN.height}`} aria-hidden="true">
      {Array.from({ length: view.links }, (_, link: number) =>
        link % 2 === 0 ? (
          <rect
            key={link}
            className={classes.chainLink}
            style={cssVars({ '--recap-index': String(link) })}
            x={view.firstX + link * RECAP_CHAIN.step - 16}
            y={RECAP_CHAIN.height / 2 - 9}
            width={32}
            height={18}
            rx={9}
          />
        ) : (
          <rect
            key={link}
            className={classes.chainLinkCross}
            style={cssVars({ '--recap-index': String(link) })}
            x={view.firstX + link * RECAP_CHAIN.step - 5}
            y={RECAP_CHAIN.height / 2 - 16}
            width={10}
            height={32}
            rx={5}
          />
        ),
      )}
    </svg>
    {view.overflow && (
      <p className={classes.overflow} aria-hidden="true">
        {view.overflow}
      </p>
    )}
  </div>
);

export default RecapStreakSlide;
