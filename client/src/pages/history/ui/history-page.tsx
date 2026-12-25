import { Link } from '@tanstack/react-router';
import { FC, JSX, RefObject } from 'react';

import { type ForgedItem, ForgedItemPicture, forgedItemTitle, metalLabel } from '@entities/forged-item';
import type { WorkoutSession } from '@entities/workout-session';
import { WorkoutRecord } from '@entities/workout-session-exercise';
import type { Language, LoadingPhase, Translate } from '@shared/lib';
import { BrandWordmark, ColdAnvil } from '@shared/ui';
import { MainTabsBar } from '@widgets/main-tabs-bar';

import HistoryPageSkeleton from './history-page-skeleton';
import classes from './history-page.module.css';

type Props = {
  t: Translate;
  language: Language;
  swipeRef: RefObject<HTMLDivElement | null>;
  sessions: WorkoutSession[];
  total: number;
  loadingPhase: LoadingPhase;
  isError: boolean;
  /** The next page is loading: placeholder rows close the list. */
  showNextPageSkeleton: boolean;
  expandedIds: Record<string, boolean>;
  onToggle: (id: string) => void;
  sentinelRef: RefObject<HTMLDivElement | null>;
  /** What the workout has forged, null for nothing; not known yet — undefined. */
  getForged: (session: WorkoutSession) => ForgedItem | null | undefined;
  formatSessionDate: (iso: string | null) => string;
  formatSummary: (session: WorkoutSession) => string;
};

const HistoryPage: FC<Props> = ({
  t,
  language,
  swipeRef,
  sessions,
  total,
  loadingPhase,
  isError,
  showNextPageSkeleton,
  expandedIds,
  onToggle,
  sentinelRef,
  getForged,
  formatSessionDate,
  formatSummary,
}) => {
  const renderBody = (): JSX.Element | null => {
    if (loadingPhase === 'skeleton') {
      return <HistoryPageSkeleton label={t('history.loading')} />;
    }
    if (loadingPhase === 'blank') {
      return null;
    }

    if (isError) {
      return (
        <div className={classes.stateMessage}>
          <p>{t('history.error')}</p>
          <p className={classes.emptyHint}>{t('history.errorHint')}</p>
        </div>
      );
    }

    if (sessions.length === 0) {
      return (
        <div className={classes.empty}>
          <ColdAnvil />
          <p>{t('history.empty')}</p>
          <p className={classes.emptyHint}>{t('history.emptyHint')}</p>
        </div>
      );
    }

    return (
      <>
        <div className={classes.list}>
          {sessions.map((session: WorkoutSession) => {
            const forged = getForged(session);
            return (
              <WorkoutRecord
                key={session.id}
                t={t}
                language={language}
                title={session.workoutListName}
                dateText={formatSessionDate(session.finishedAt ?? session.startedAt)}
                summaryText={formatSummary(session)}
                exercises={session.exercises}
                isOpen={Boolean(expandedIds[session.id])}
                onToggle={(): void => onToggle(session.id)}
                emblem={
                  forged === undefined ? undefined : forged ? (
                    <ForgedItemPicture item={forged.item} metal={forged.metal} stage={forged.stage} />
                  ) : (
                    <ColdAnvil />
                  )
                }
                emblemText={
                  forged === undefined
                    ? undefined
                    : forged
                      ? `${forgedItemTitle(forged, t)} · ${metalLabel(forged.metal, t)}`
                      : t('forgedItem.nothing')
                }
              />
            );
          })}
        </div>

        <div ref={sentinelRef} className={classes.sentinel} aria-hidden />
        {showNextPageSkeleton && (
          <HistoryPageSkeleton rows={2} label={t('history.loadingMore')} className={classes.nextPageSkeleton} />
        )}
      </>
    );
  };

  return (
    <div
      ref={swipeRef}
      className={loadingPhase === 'skeleton' ? `${classes.container} ${classes.containerLoading}` : classes.container}
    >
      <header className={classes.header}>
        <div className={classes.headerTop}>
          <BrandWordmark title={t('history.title')} home={{ as: Link, to: '/lists', label: t('common.backToHome') }} />
          {total > 0 && <span className={classes.count}>{t('history.count', { count: total })}</span>}
        </div>
      </header>

      <main className={classes.main} aria-busy={loadingPhase !== 'content'}>
        {renderBody()}
      </main>

      <MainTabsBar />
    </div>
  );
};

export default HistoryPage;
