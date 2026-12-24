import { X } from 'lucide-react';
import { FC, ReactNode } from 'react';

import type { YearRecap } from '@entities/workout-session';
import { formatNumber, type Language, type LoadingPhase, type Translate } from '@shared/lib';
import { IconButton, Skeleton, StoryPlayer } from '@shared/ui';

import RecapChronotypeSlide from './recap-chronotype-slide';
import RecapCoverSlide from './recap-cover-slide';
import RecapFavouriteSlide from './recap-favourite-slide';
import RecapMusclesSlide from './recap-muscles-slide';
import classes from './recap-page.module.css';
import RecapProgressSlide from './recap-progress-slide';
import RecapRankSlide from './recap-rank-slide';
import RecapSparks from './recap-sparks-logic-layer';
import RecapStarterSlide from './recap-starter-slide';
import RecapStreakSlide from './recap-streak-slide';
import RecapSummarySlide from './recap-summary-slide-logic-layer';
import RecapTimeSlide from './recap-time-slide';
import RecapTonnageSlide from './recap-tonnage-slide';
import RecapWorkoutsSlide from './recap-workouts-slide';
import type { RecapChartSlides } from '../lib/recap-chart-slides';
import type { RecapNumberSlides } from '../lib/recap-number-slides';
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
  /** The figures of the number slides; `null` without the full version. */
  numbers: RecapNumberSlides | null;
  /** The figures and the geometry of the chart slides; `null` without the full version. */
  charts: RecapChartSlides | null;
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
  numbers,
  charts,
  positionLabel,
  onClose,
}) => {
  const renderMessage = (title: string, hint: string): ReactNode => (
    <>
      <div className={classes.close}>
        <IconButton variant="inherit" aria-label={t('recap.close')} onClick={onClose}>
          <X size={20} aria-hidden="true" />
        </IconButton>
      </div>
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
      case 'workouts':
        return numbers ? (
          <RecapWorkoutsSlide
            key={slide.kind}
            eyebrow={t('recap.workouts.eyebrow')}
            title={t('recap.workouts.title')}
            view={numbers.workouts}
          />
        ) : null;
      case 'tonnage':
        return numbers?.tonnage ? (
          <RecapTonnageSlide
            key={slide.kind}
            eyebrow={t('recap.tonnage.eyebrow')}
            title={t('recap.tonnage.title')}
            view={numbers.tonnage}
          />
        ) : null;
      case 'time':
        return numbers?.time ? (
          <RecapTimeSlide
            key={slide.kind}
            eyebrow={t('recap.time.eyebrow')}
            title={t('recap.time.title')}
            view={numbers.time}
          />
        ) : null;
      case 'favourite':
        return numbers?.favourite ? (
          <RecapFavouriteSlide
            key={slide.kind}
            eyebrow={t('recap.favourite.eyebrow')}
            title={t('recap.favourite.title')}
            runnersUpTitle={t('recap.favourite.runnersUpTitle')}
            view={numbers.favourite}
          />
        ) : null;
      case 'muscles':
        return charts?.muscles ? (
          <RecapMusclesSlide
            key={slide.kind}
            eyebrow={t('recap.muscles.eyebrow')}
            title={t('recap.muscles.title')}
            view={charts.muscles}
          />
        ) : null;
      case 'progress':
        return charts?.progress ? (
          <RecapProgressSlide key={slide.kind} eyebrow={t('recap.progress.eyebrow')} view={charts.progress} />
        ) : null;
      case 'chronotype':
        return charts ? (
          <RecapChronotypeSlide key={slide.kind} eyebrow={t('recap.chronotype.eyebrow')} view={charts.chronotype} />
        ) : null;
      case 'streak':
        return charts ? (
          <RecapStreakSlide
            key={slide.kind}
            eyebrow={t('recap.streak.eyebrow')}
            title={t('recap.streak.title')}
            view={charts.streak}
          />
        ) : null;
      case 'rank':
        return numbers ? (
          <RecapRankSlide key={slide.kind} eyebrow={t('recap.rank.eyebrow')} view={numbers.rank} />
        ) : null;
      case 'summary':
        return summary ? <RecapSummarySlide key={slide.kind} summary={summary} year={covered.year} /> : null;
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
