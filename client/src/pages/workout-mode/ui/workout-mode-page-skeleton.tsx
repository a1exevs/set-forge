import { Link } from '@tanstack/react-router';
import { FC } from 'react';

import { HOME_PATH } from '@shared/config';
import type { Translate } from '@shared/lib';
import { Skeleton } from '@shared/ui';

import classes from './workout-mode-page.module.css';

/**
 * The workout screen while the list and the active session load: the shape of the preview, clipped to the first
 * screen so it never scrolls. The preview opens every new workout without a shift; a resumed one moves up once.
 */
type Props = {
  t: Translate;
};

const WorkoutModePageSkeleton: FC<Props> = ({ t }) => (
  <div className={`${classes.container} ${classes.containerLoading}`}>
    <header className={classes.header}>
      <div className={classes.headerTop}>
        <Link to={HOME_PATH} className={classes.backButton}>
          ← {t('common.back')}
        </Link>
      </div>
      <div className={classes.titleSkeleton}>
        <Skeleton width="12rem" height="1.5rem" />
      </div>
    </header>
    <div className={classes.progressBar}>
      <div className={classes.overallProgress}>
        <div className={classes.progressInfo}>
          <Skeleton width="6rem" height="1.3125rem" />
          <Skeleton width="2.5rem" height="1.3125rem" />
        </div>
        <Skeleton variant="rect" height="8px" radius="lg" />
      </div>
    </div>

    <main className={classes.main}>
      <div role="status" aria-label={t('workoutMode.loading')} className={classes.previewStart}>
        <p className={classes.previewHint}>
          <Skeleton text={t('workoutMode.previewHint')} />
        </p>
        <div className={classes.actionBar}>
          <div className={classes.actionButtonSkeleton}>
            <Skeleton variant="rect" height="3.35rem" radius="lg" />
          </div>
        </div>
        <div className={`${classes.exerciseList} ${classes.previewExerciseList}`}>
          {Array.from({ length: 5 }, (_: unknown, index: number) => (
            <div key={index} className={classes.exerciseCardSkeleton}>
              <div className={classes.exerciseHeaderSkeleton}>
                <div className={classes.exerciseInfoSkeleton}>
                  <Skeleton width="55%" height="1.35rem" />
                  <Skeleton variant="rect" width="4rem" height="1.675rem" />
                </div>
              </div>
              <div className={classes.exerciseDetailsSkeleton}>
                {Array.from({ length: 3 }, (__: unknown, detail: number) => (
                  <div key={detail} className={classes.detailSkeleton}>
                    <Skeleton width="3rem" height="1.125rem" />
                    <Skeleton width="2.5rem" height="1.6875rem" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  </div>
);

export default WorkoutModePageSkeleton;
