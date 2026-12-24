import { WorkoutRecord, type WorkoutSessionExercise } from '@set-forge/ui';
import type { Language, Translate } from '@set-forge/ui/lib';
import type { FC } from 'react';

import classes from './record-demo.module.css';
import type { DemoTexts } from '../../texts/texts';

type Props = {
  t: Translate;
  language: Language;
  texts: DemoTexts;
  /** The day of the workout, or null until it is finished. */
  dateText: string | null;
  summaryText: string;
  workout: WorkoutSessionExercise[];
  isOpen: boolean;
  onToggle: () => void;
};

const RecordDemo: FC<Props> = ({ t, language, texts, dateText, summaryText, workout, isOpen, onToggle }) =>
  dateText === null ? (
    <p className={classes.waiting}>{texts.recordWaits}</p>
  ) : (
    <div className={classes.record}>
      <WorkoutRecord
        t={t}
        language={language}
        title={texts.programName}
        dateText={dateText}
        summaryText={summaryText}
        exercises={workout}
        isOpen={isOpen}
        onToggle={onToggle}
      />
    </div>
  );

export default RecordDemo;
