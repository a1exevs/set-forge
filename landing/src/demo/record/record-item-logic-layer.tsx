import { forgedItemTitle, isExerciseComplete, metalLabel, WorkoutRecord } from '@set-forge/ui';
import { formatDate } from '@set-forge/ui/lib';
import { type FC, useState } from 'react';

import { RECORD_DATE_FORMAT } from './record-date-format';
import { useDemo } from '../demo-provider';
import { type FinishedWorkout, minutesOf } from '../demo-state';
import { forgedBy } from '../forging/forged-by';
import { LazyRecordEmblem } from '../forging/lazy-forging';

type Props = {
  record: FinishedWorkout;
};

const RecordItemLogicLayer: FC<Props> = ({ record }) => {
  const { t, language, texts } = useDemo();
  const [isOpen, setIsOpen] = useState(false);
  const { exercises, finishedAt } = record;
  const forged = forgedBy(finishedAt);
  const summary = t('history.summary', {
    completed: exercises.filter(isExerciseComplete).length,
    count: exercises.length,
  });

  return (
    <WorkoutRecord
      t={t}
      language={language}
      title={texts.programName}
      dateText={formatDate(new Date(finishedAt).toISOString(), language, RECORD_DATE_FORMAT)}
      summaryText={`${summary} · ${t('workoutSession.duration.minutes', { minutes: minutesOf(record) })}`}
      exercises={exercises}
      emblem={<LazyRecordEmblem item={forged.item} metal={forged.metal} />}
      emblemText={`${forgedItemTitle(forged, t)} · ${metalLabel(forged.metal, t)}`}
      isOpen={isOpen}
      onToggle={(): void => setIsOpen(open => !open)}
    />
  );
};

export default RecordItemLogicLayer;
