import type { FC } from 'react';

import { type ForgedItem, useForging } from '@entities/forged-item';
import type { WorkoutSession } from '@entities/workout-session';

import ForgingScreenLogicLayer from './forging-screen-logic-layer';

type Props = {
  forged: ForgedItem;
  session: WorkoutSession;
  onClose: () => void;
};

const ForgingScreenDataLayer: FC<Props> = props => {
  const forging = useForging(props.forged.stage);

  return <ForgingScreenLogicLayer {...props} forging={forging} />;
};

export default ForgingScreenDataLayer;
