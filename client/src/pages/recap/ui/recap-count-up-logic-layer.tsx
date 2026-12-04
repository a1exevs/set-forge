import { FC } from 'react';

import { useCountUp } from '@shared/lib';

import RecapCountUpView from './recap-count-up';

type Props = {
  value: number;
  /** Turns the number into text: the same for the frames of the count and for the final value. */
  format: (value: number) => string;
  className?: string;
};

const RecapCountUp: FC<Props> = ({ value, format, className }) => {
  const shown = useCountUp(value);
  return <RecapCountUpView shown={format(shown)} final={format(value)} className={className} />;
};

export default RecapCountUp;
