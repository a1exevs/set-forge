import { X } from 'lucide-react';
import { FC, ReactNode } from 'react';

import type { YearRecap } from '@entities/workout-session';
import { formatNumber, type Language, type LoadingPhase, type Translate } from '@shared/lib';
import { IconButton, Skeleton, StoryPlayer } from '@shared/ui';

import RecapCoverSlide from './recap-cover-slide';
import classes from './recap-page.module.scss';
import RecapSparks from './recap-sparks-logic-layer';
import RecapStarterSlide from './recap-starter-slide';
import RecapSummarySlide from './recap-summary-slide';
import type { RecapSummary } from '../lib/recap-summary';
import type { RecapSlide } from '../model/recap-slides';

type Props = {
  t: Translate;
  language: Language;
  /** The covered year, or `null` outside the recap window. */
  year: number | null;
  loadingPhase: LoadingPhase;
  isError: boolean;
  recap: YearRecap | null;
  slides: RecapSlide[];
  /** The figures of the summary card; `null` without the full version. */
  summary: RecapSummary | null;
  positionLabel: (current: number, total: number) => string;
  onClose: () => void;
};

const RecapPage: FC<Props> = ({
  t,
  language,
  year,
  loadingPhase,
  isError,
  recap,
  slides,
  summary,
  positionLabel,
  onClose,
}) => {
  const renderMessage = (title: string, hint: string): ReactNode => (
    <>
      <IconButton className={classes.close} aria-label={t('recap.close')} onClick={onClose}>
        <X size={20} aria-hidden="true" />
      </IconButton>
      <div className={classes.message}>
        <h1 className={classes.messageTitle}>{title}</h1>
        <p className={classes.messageHint}>{hint}</p>
      </div>
    </>
  );

  const renderSlide = (slide: RecapSlide, covered: YearRecap): ReactNode => {
    switch (slide.kind) {
      case 'cover':
        return (
          <RecapCoverSlide
            key={slide.kind}
            year={covered.year}
            title={t('recap.cover.title')}
            subtitle={t('recap.cover.subtitle')}
            hint={t('recap.cover.hint')}
          />
        );
      case 'starter':
        return (
          <RecapStarterSlide
            key={slide.kind}
            eyebrow={t('recap.starter.eyebrow')}
            title={t('recap.starter.title')}
            workouts={formatNumber(covered.workouts, language)}
            workoutsWord={t('recap.starter.workouts.word', { count: covered.workouts })}
            encouragement={t('recap.starter.encouragement')}
          />
        );
      case 'summary':
        return summary ? (
          <RecapSummarySlide key={slide.kind} eyebrow={t('recap.summary.eyebrow')} summary={summary} />
        ) : null;
      default:
        return null;
    }
  };

  const renderBody = (): ReactNode => {
    if (year === null) {
      return renderMessage(t('recap.unavailable.title'), t('recap.unavailable.hint'));
    }
    if (loadingPhase === 'skeleton') {
      return (
        <div role="status" aria-label={t('recap.loading')} className={classes.skeleton}>
          <Skeleton width="40%" height="0.75rem" />
          <Skeleton width="70%" height="1.5rem" />
          <Skeleton width="50%" height="4rem" />
        </div>
      );
    }
    if (isError) {
      return renderMessage(t('recap.error.title'), t('recap.error.hint'));
    }
    if (!recap) {
      return null;
    }
    if (slides.length === 0) {
      return renderMessage(t('recap.empty.title'), t('recap.empty.hint'));
    }
    return (
      <>
        <RecapSparks />
        <StoryPlayer
          label={t('recap.label')}
          closeLabel={t('recap.close')}
          previousLabel={t('recap.previous')}
          nextLabel={t('recap.next')}
          positionLabel={positionLabel}
          onClose={onClose}
        >
          {slides.map((slide: RecapSlide) => renderSlide(slide, recap))}
        </StoryPlayer>
      </>
    );
  };

  return (
    <main className={classes.page}>
      <div className={classes.frame}>{renderBody()}</div>
    </main>
  );
};

export default RecapPage;
