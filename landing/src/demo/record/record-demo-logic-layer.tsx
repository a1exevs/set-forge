import { isExerciseComplete } from '@set-forge/ui';
import { formatDate } from '@set-forge/ui/lib';
import { type FC, useState } from 'react';

import { RECORD_DATE_FORMAT } from './record-date-format';
import RecordDemo from './record-demo';
import { useDemo } from '../demo-provider';
import { minutesOf } from '../demo-state';

const RecordDemoLogicLayer: FC = () => {
  const { state, t, language, texts } = useDemo();
  const [isOpen, setIsOpen] = useState(false);
  const { workout, finishedAt } = state;

  const summary = t('history.summary', {
    completed: workout.filter(isExerciseComplete).length,
    count: workout.length,
  });

  return (
    <RecordDemo
      t={t}
      language={language}
      texts={texts}
      dateText={
        finishedAt === null ? null : formatDate(new Date(finishedAt).toISOString(), language, RECORD_DATE_FORMAT)
      }
      summaryText={`${summary} · ${t('history.duration.minutes', { minutes: minutesOf(state) })}`}
      workout={workout}
      isOpen={isOpen}
      onToggle={(): void => setIsOpen(open => !open)}
    />
  );
};

export default RecordDemoLogicLayer;
