import type { FC } from 'react';

import { forgedBy } from './forged-by';
import ForgingGround from './forging-ground';
import ForgingWords from './forging-words';
import { useDemo } from '../demo-provider';

type Props = {
  finishedAt: number;
};

const ForgingWordsLogicLayer: FC<Props> = ({ finishedAt }) => {
  const { t } = useDemo();

  return (
    <ForgingGround>
      <ForgingWords t={t} forged={forgedBy(finishedAt)} />
    </ForgingGround>
  );
};

export default ForgingWordsLogicLayer;
