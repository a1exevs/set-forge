import type { FC } from 'react';

import RecordDemo from './record-demo';
import { useDemo } from '../demo-provider';

const RecordDemoLogicLayer: FC = () => {
  const { state, texts } = useDemo();

  return <RecordDemo texts={texts} records={state.history} />;
};

export default RecordDemoLogicLayer;
