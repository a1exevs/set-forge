import { formatNumber } from '@set-forge/ui/lib';
import type { FC } from 'react';

import PhoneDemo from './phone-demo';
import { useDemo } from '../demo-provider';
import { liftedTotal, setsProgress } from '../demo-state';
import LiveArea from '../live-area/live-area';
import { useSetLog } from '../use-set-log';

const PhoneDemoLogicLayer: FC = () => {
  const { state, t, language, texts } = useDemo();
  const { justCompleted, onTap, onPointerDown, onKeyDown } = useSetLog();
  const { done, count } = setsProgress(state.workout);

  return (
    <LiveArea>
      <PhoneDemo
        t={t}
        language={language}
        texts={texts}
        workout={state.workout}
        liftedText={`${formatNumber(liftedTotal(state.workout), language)} ${texts.lifted}`}
        heat={done / count}
        justCompleted={justCompleted}
        isFinished={state.finishedAt !== null}
        onTap={onTap}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
      />
    </LiveArea>
  );
};

export default PhoneDemoLogicLayer;
