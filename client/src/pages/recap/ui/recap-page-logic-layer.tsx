import { useRouter } from '@tanstack/react-router';
import { FC, useCallback, useEffect, useMemo } from 'react';

import type { YearRecap } from '@entities/workout-session';
import { HOME_PATH } from '@shared/config';
import { useLoadingPhase, useT } from '@shared/lib';

import RecapPage from './recap-page';
import { buildRecapChartSlides } from '../lib/recap-chart-slides';
import { buildRecapNumberSlides } from '../lib/recap-number-slides';
import { buildRecapSummary } from '../lib/recap-summary';
import { buildRecapSlides } from '../model/recap-slides';

type Props = {
  year: number | null;
  recap: YearRecap | null;
  isLoading: boolean;
  isError: boolean;
};

const RecapPageLogicLayer: FC<Props> = ({ year, recap, isLoading, isError }) => {
  const { t, language } = useT();
  const router = useRouter();
  const loadingPhase = useLoadingPhase(isLoading);
  const slides = recap ? buildRecapSlides(recap) : [];
  // Kept between renders: the card draws its image again only when its figures change
  const summary = useMemo(
    () => (recap?.details ? buildRecapSummary(recap, recap.details, t, language) : null),
    [recap, t, language],
  );
  const numbers = recap?.details ? buildRecapNumberSlides(recap, recap.details, t, language) : null;
  const charts = recap?.details ? buildRecapChartSlides(recap, recap.details, t, language) : null;

  // The recap opens from Home or Profile; a direct load or a new tab has no history to step back through.
  const handleClose = useCallback((): void => {
    if (router.history.canGoBack()) {
      router.history.back();
    } else {
      void router.navigate({ to: HOME_PATH });
    }
  }, [router]);

  // The player closes on Escape itself; every other screen of the page does it here, so it never fires twice
  const showsPlayer = year !== null && !isError && slides.length > 0;
  useEffect(() => {
    if (showsPlayer) {
      return undefined;
    }
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return (): void => document.removeEventListener('keydown', handleKeyDown);
  }, [showsPlayer, handleClose]);

  const positionLabel = useCallback(
    (current: number, total: number): string => t('recap.position', { current, total }),
    [t],
  );

  return (
    <RecapPage
      t={t}
      language={language}
      year={year}
      loadingPhase={loadingPhase}
      isError={isError}
      recap={recap}
      slides={slides}
      summary={summary}
      numbers={numbers}
      charts={charts}
      positionLabel={positionLabel}
      onClose={handleClose}
    />
  );
};

export default RecapPageLogicLayer;
