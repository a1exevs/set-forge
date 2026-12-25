import { useForging } from '@set-forge/ui';
import { type FC, useEffect, useRef } from 'react';

import { forgedBy } from './forged-by';
import ForgingDemo from './forging-demo';
import { useDemo } from '../demo-provider';

type Props = {
  finishedAt: number;
  /** The last set was logged right here: the item is forged before the eyes, elsewhere it lies finished. */
  isForgedHere: boolean;
};

const ForgingDemoLogicLayer: FC<Props> = ({ finishedAt, isForgedHere }) => {
  const { t } = useDemo();
  const forged = forgedBy(finishedAt);
  const { step, isOver, itemRef, stampRef } = useForging(forged.stage, !isForgedHere);
  const titleRef = useRef<HTMLParagraphElement>(null);

  // From the card of the last set, which is closed or hidden now, the focus goes on to the result, and it is read
  useEffect((): void => {
    if (isOver && isForgedHere && document.activeElement?.matches('body, [aria-disabled="true"]')) {
      titleRef.current?.focus({ preventScroll: true });
    }
  }, [isOver, isForgedHere]);

  return (
    <ForgingDemo
      t={t}
      forged={forged}
      step={step}
      isOver={isOver}
      itemRef={itemRef}
      stampRef={stampRef}
      titleRef={titleRef}
    />
  );
};

export default ForgingDemoLogicLayer;
