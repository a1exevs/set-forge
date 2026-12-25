import { type FC, type RefObject, useEffect, useId, useRef, useState } from 'react';

import type { ForgedItem } from '@entities/forged-item';
import { formatDuration, type WorkoutSession } from '@entities/workout-session';
import { formatNumber, strike, usePrefersReducedMotion, useT } from '@shared/lib';

import ForgingScreen from './forging-screen';
import { type ForgingStep, STRIKES } from '../config/forging';
import { getLiftedWeight, getLoggedSets, isWholeWorkout } from '../lib/workout-totals';

type Props = {
  forged: ForgedItem;
  session: WorkoutSession;
  onClose: () => void;
};

const ForgingScreenLogicLayer: FC<Props> = ({ forged, session, onClose }) => {
  const { t, language } = useT();
  const reducedMotion = usePrefersReducedMotion();
  const [step, setStep] = useState<ForgingStep>(reducedMotion ? 'done' : 'ingot');
  const detailsId = useId();
  const sceneRef = useRef<HTMLDivElement>(null);
  const itemRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const isWhole = isWholeWorkout(session.exercises);
  const isOver = step === 'stamped' || step === 'done';

  useEffect(() => {
    if (isOver) {
      titleRef.current?.focus({ preventScroll: true });
      return undefined;
    }
    const next = STRIKES[STRIKES.findIndex(each => each.step === step) + 1];
    const last = STRIKES.find(each => each.step === step);
    if (!next) {
      return undefined;
    }
    const timer = setTimeout(
      (): void => {
        setStep(next.step);
        const place: RefObject<HTMLDivElement | null> = next.step === 'stamped' ? stampRef : itemRef;
        const box = place.current?.getBoundingClientRect();
        const count = isWhole ? next.sparks : 1;
        for (let index = 0; box && index < count; index++) {
          strike({ x: box.left + (box.width * (index + 0.5)) / count, y: box.top + box.height / 2 }, 'ember');
        }
      },
      next.afterMs - (last?.afterMs ?? 0),
    );
    return (): void => clearTimeout(timer);
  }, [step, isOver, isWhole]);

  const showResult = (): void => {
    if (!isOver) {
      setStep('done');
    }
  };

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
      detailsId={detailsId}
      sceneRef={sceneRef}
      itemRef={itemRef}
      stampRef={stampRef}
      titleRef={titleRef}
      onSkip={showResult}
      onDismiss={isOver ? onClose : showResult}
      onClose={onClose}
    />
  );
};

export default ForgingScreenLogicLayer;
