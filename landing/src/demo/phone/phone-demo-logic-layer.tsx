import { getExerciseInTurn } from '@set-forge/ui';
import { formatNumber } from '@set-forge/ui/lib';
import type { FC } from 'react';

import PhoneDemo from './phone-demo';
import { useDemo } from '../demo-provider';
import { liftedTotal, setsProgress } from '../demo-state';
import LiveArea from '../live-area/live-area';
import { useSetLog } from '../use-set-log';

const PhoneDemoLogicLayer: FC = () => {
  const { state, t, language, texts } = useDemo();
  const { onLogSet, onPointerDown, onKeyDown } = useSetLog('phone');
  const { done, count } = setsProgress(state.workout);

  return (
    <LiveArea>
      <PhoneDemo
        t={t}
        language={language}
        texts={texts}
        workout={state.workout}
        liftedText={`${formatNumber(liftedTotal(state.workout), language)} ${texts.lifted}`}
        heat={state.finishedAt === null ? done / count : 0}
        finishedAt={state.finishedAt}
        isForgedHere={state.finishedIn === 'phone'}
        inTurnId={getExerciseInTurn(state.workout)}
        onLogSet={onLogSet}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
      />
    </LiveArea>
  );
};

export default PhoneDemoLogicLayer;
