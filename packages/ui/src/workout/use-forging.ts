'use client';

import { type RefObject, useEffect, useRef, useState } from 'react';

import type { ForgedStage } from './forged-items';
import { type ForgingStep, STRIKES } from './forging';
import { strike } from '../lib/sparks';
import { usePrefersReducedMotion } from '../lib/use-prefers-reduced-motion';

export type Forging = {
  step: ForgingStep;
  /** The last strike has fallen: the result is shown. */
  isOver: boolean;
  itemRef: RefObject<HTMLDivElement | null>;
  stampRef: RefObject<HTMLDivElement | null>;
  /** Shows the result at once. */
  finish: () => void;
};

/** Leads a scene from the ingot to the stage, strike by strike; at once when asked or under reduced motion. */
export function useForging(stage: ForgedStage, isAtOnce = false): Forging {
  const reducedMotion = usePrefersReducedMotion();
  const [step, setStep] = useState<ForgingStep>(reducedMotion || isAtOnce ? 'done' : 'ingot');
  const itemRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);
  const strikes = STRIKES[stage];
  const isOver = step === 'done' || step === strikes.at(-1)?.step;

  useEffect(() => {
    const next = strikes[strikes.findIndex(each => each.step === step) + 1];
    const last = strikes.find(each => each.step === step);
    if (isOver || !next) {
      return undefined;
    }
    const timer = setTimeout(
      (): void => {
        setStep(next.step);
        const place = next.step === 'stamped' ? stampRef : itemRef;
        const box = place.current?.getBoundingClientRect();
        for (let index = 0; box && index < next.sparks; index++) {
          strike({ x: box.left + (box.width * (index + 0.5)) / next.sparks, y: box.top + box.height / 2 }, 'ember');
        }
      },
      next.afterMs - (last?.afterMs ?? 0),
    );
    return (): void => clearTimeout(timer);
  }, [step, isOver, strikes]);

  const finish = (): void => {
    if (!isOver) {
      setStep('done');
    }
  };

  return { step, isOver, itemRef, stampRef, finish };
}
