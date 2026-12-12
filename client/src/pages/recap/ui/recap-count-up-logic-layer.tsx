import { FC } from 'react';

import { useCountUp } from '@shared/lib';

import RecapCountUp from './recap-count-up';

type Props = {
  value: number;
  /** Turns the number into text: the same for the frames of the count and for the final value. */
  format: (value: number) => string;
  className?: string;
};

const RecapCountUpLogicLayer: FC<Props> = ({ value, format, className }) => {
  const shown = useCountUp(value);
  return <RecapCountUp shown={format(shown)} final={format(value)} className={className} />;
};

export default RecapCountUpLogicLayer;
