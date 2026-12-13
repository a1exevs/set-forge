import { FC, useEffect, useRef, useState } from 'react';

import { canShareFiles, saveFile, shareFile, toastError, toastSuccess, useProgress, useT } from '@shared/lib';

import RecapSummarySlide from './recap-summary-slide';
import { RECAP_POSTER_TEXTS, recapPosterFileName, renderRecapPoster } from '../lib/recap-poster';
import type { RecapSummary } from '../lib/recap-summary';

type Props = {
  summary: RecapSummary;
  year: number;
};

const RecapSummarySlideLogicLayer: FC<Props> = ({ summary, year }) => {
  const { t } = useT();
  const cardRef = useRef<HTMLDivElement>(null);
  const [canShare] = useState<boolean>(canShareFiles);
  const { run, progressOf } = useProgress<'save' | 'share'>();
  const [poster, setPoster] = useState<Blob | null>(null);
  const [posterFailed, setPosterFailed] = useState<boolean>(false);

  // Drawn as the card opens, in its palette: Safari opens the share menu only right after the tap, so the buttons
  // wait for the image instead of drawing it between the tap and the menu
  useEffect(() => {
    let current = true;
    setPoster(null);
    setPosterFailed(false);
    if (cardRef.current) {
      renderRecapPoster(summary, RECAP_POSTER_TEXTS, cardRef.current)
        .then((blob: Blob): void => {
          if (current) {
            setPoster(blob);
          }
        })
        .catch((): void => {
          if (current) {
            setPosterFailed(true);
          }
        });
    }
    return (): void => {
      current = false;
    };
  }, [summary]);

  // A failed first drawing is tried again on the tap, so the buttons never stay locked
  const drawAgain = (): Promise<Blob> => {
    if (!cardRef.current) {
      return Promise.reject(new Error('The summary card is not on screen'));
    }
    return renderRecapPoster(summary, RECAP_POSTER_TEXTS, cardRef.current);
  };

  const handleSave = async (): Promise<void> => {
    try {
      const done = await run('save', async (): Promise<void> => {
        saveFile(poster ?? (await drawAgain()), recapPosterFileName(year));
      });
      if (done) {
        toastSuccess(t('recap.share.saved'));
      }
    } catch {
      toastError(t('recap.share.failed'));
    }
  };

  const handleShare = async (): Promise<void> => {
    let drawn = poster !== null;
    try {
      await run('share', async (): Promise<void> => {
        const blob = poster ?? (await drawAgain());
        drawn = true;
        const file = new File([blob], recapPosterFileName(year), { type: 'image/png' });
        await shareFile({ file, title: t('recap.share.title', { year }), text: t('recap.share.text', { year }) });
      });
    } catch {
      toastError(drawn ? t('recap.share.shareFailed') : t('recap.share.failed'));
    }
  };

  const preparing = poster === null && !posterFailed;

  return (
    <RecapSummarySlide
      eyebrow={t('recap.summary.eyebrow')}
      summary={summary}
      cardRef={cardRef}
      saveLabel={t('recap.share.save')}
      shareLabel={canShare ? t('recap.share.share') : null}
      saveProgress={preparing ? 'locked' : progressOf('save')}
      shareProgress={preparing ? 'locked' : progressOf('share')}
      onSave={handleSave}
      onShare={handleShare}
    />
  );
};

export default RecapSummarySlideLogicLayer;
