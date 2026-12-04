import { FC, useEffect, useRef, useState } from 'react';

import { canShareFiles, saveFile, shareFile, toastError, toastSuccess, useProgress, useT } from '@shared/lib';

import RecapSummarySlideView from './recap-summary-slide';
import { RECAP_POSTER_TEXTS, recapPosterFileName, renderRecapPoster } from '../lib/recap-poster';
import type { RecapSummary } from '../lib/recap-summary';

type Props = {
  summary: RecapSummary;
  year: number;
};

const RecapSummarySlide: FC<Props> = ({ summary, year }) => {
  const { t } = useT();
  const cardRef = useRef<HTMLDivElement>(null);
  const [canShare] = useState<boolean>(canShareFiles);
  const { run, progressOf } = useProgress<'save' | 'share'>();

  // Drawn once the card is on screen, in its palette: Safari opens the share menu only right after the tap
  const posterRef = useRef<Promise<Blob> | null>(null);
  useEffect(() => {
    if (cardRef.current) {
      posterRef.current = renderRecapPoster(summary, RECAP_POSTER_TEXTS, cardRef.current);
      posterRef.current.catch((): void => undefined);
    }
  }, [summary]);

  const renderPoster = (): Promise<Blob> => {
    if (posterRef.current) {
      return posterRef.current;
    }
    if (!cardRef.current) {
      return Promise.reject(new Error('The summary card is not on screen'));
    }
    return renderRecapPoster(summary, RECAP_POSTER_TEXTS, cardRef.current);
  };

  const handleSave = async (): Promise<void> => {
    try {
      const done = await run('save', async (): Promise<void> => {
        saveFile(await renderPoster(), recapPosterFileName(year));
      });
      if (done) {
        toastSuccess(t('recap.share.saved'));
      }
    } catch {
      toastError(t('recap.share.failed'));
    }
  };

  const handleShare = async (): Promise<void> => {
    try {
      await run('share', async (): Promise<void> => {
        const file = new File([await renderPoster()], recapPosterFileName(year), { type: 'image/png' });
        await shareFile({ file, title: t('recap.share.title', { year }), text: t('recap.share.text', { year }) });
      });
    } catch {
      toastError(t('recap.share.failed'));
    }
  };

  return (
    <RecapSummarySlideView
      eyebrow={t('recap.summary.eyebrow')}
      summary={summary}
      cardRef={cardRef}
      saveLabel={t('recap.share.save')}
      shareLabel={canShare ? t('recap.share.share') : null}
      saveProgress={progressOf('save')}
      shareProgress={progressOf('share')}
      onSave={handleSave}
      onShare={handleShare}
    />
  );
};

export default RecapSummarySlide;
