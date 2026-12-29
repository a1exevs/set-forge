import { ChevronDown } from 'lucide-react';
import type { FC } from 'react';

import classes from './questions.module.css';
import type { Texts } from '../../texts/texts';

type Answer = Texts['answers'][number];

type Props = {
  answers: Answer[];
};

/** Questions that open without scripts and are found by the search of the browser. */
const Questions: FC<Props> = ({ answers }) => (
  <div>
    {answers.map(({ question, answer }: Answer) => (
      <details key={question} className={classes.item}>
        <summary className={classes.question}>
          {question}
          <ChevronDown className={classes.mark} size={24} aria-hidden />
        </summary>
        <p className={classes.answer}>{answer}</p>
      </details>
    ))}
  </div>
);

export default Questions;
