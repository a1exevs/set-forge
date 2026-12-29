import { type FC, useEffect, useId, useRef } from 'react';

import type { ForgedItem, Forging } from '@entities/forged-item';
import { formatDuration, type WorkoutSession } from '@entities/workout-session';
import { formatNumber, useT } from '@shared/lib';

import ForgingScreen from './forging-screen';
import { getLiftedWeight, getLoggedSets } from '../lib/workout-totals';

type Props = {
  forged: ForgedItem;
  forging: Forging;
  session: WorkoutSession;
  onClose: () => void;
};

const ForgingScreenLogicLayer: FC<Props> = ({ forged, forging, session, onClose }) => {
  const { t, language } = useT();
  const { step, isOver, itemRef, stampRef, finish } = forging;
  const detailsId = useId();
  const sceneRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect((): void => {
    if (isOver) {
      titleRef.current?.focus({ preventScroll: true });
    }
  }, [isOver]);

  const lifted = getLiftedWeight(session.exercises);
  const totals = [
    t('workoutMode.forged.sets', { sets: formatNumber(getLoggedSets(session.exercises), language) }),
    lifted > 0 ? t('workoutMode.forged.weight', { weight: formatNumber(lifted, language) }) : null,
    formatDuration(session, t),
  ];

  return (
    <ForgingScreen
      t={t}
      forged={forged}
      totalsText={totals.filter(Boolean).join(' · ')}
      step={step}
      isOver={isOver}
      detailsId={detailsId}
      sceneRef={sceneRef}
      itemRef={itemRef}
      stampRef={stampRef}
      titleRef={titleRef}
      onSkip={finish}
      onDismiss={isOver ? onClose : finish}
      onClose={onClose}
    />
  );
};

export default ForgingScreenLogicLayer;
