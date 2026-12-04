import { FC, RefObject } from 'react';

import type { Progress } from '@shared/lib';
import { Button } from '@shared/ui';

import classes from './recap-slide.module.scss';
import type { RecapSummary, RecapSummaryItem } from '../lib/recap-summary';

type Props = {
  eyebrow: string;
  summary: RecapSummary;
  /** The card element: the poster reads the palette of the theme from it. */
  cardRef: RefObject<HTMLDivElement>;
  saveLabel: string;
  /** `null` where the device cannot share files: Share is hidden and Save stays (AC-3 of #174). */
  shareLabel: string | null;
  saveProgress: Progress;
  shareProgress: Progress;
  onSave: () => void;
  onShare: () => void;
};

/** The last slide: the year on one card, saved or shared as an image. The image repeats it: `lib/recap-poster.ts`. */
const RecapSummarySlide: FC<Props> = ({
  eyebrow,
  summary,
  cardRef,
  saveLabel,
  shareLabel,
  saveProgress,
  shareProgress,
  onSave,
  onShare,
}) => (
  <div className={classes.slide}>
    <p className={classes.eyebrow}>{eyebrow}</p>
    <div ref={cardRef} className={classes.card}>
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
    <div className={classes.spacer} />
    <div className={classes.actions}>
      <Button className={classes.saveButton} variant="secondary" progress={saveProgress} onClick={onSave}>
        {saveLabel}
      </Button>
      {shareLabel && (
        <Button className={classes.shareButton} progress={shareProgress} onClick={onShare}>
          {shareLabel}
        </Button>
      )}
    </div>
  </div>
);

export default RecapSummarySlide;
