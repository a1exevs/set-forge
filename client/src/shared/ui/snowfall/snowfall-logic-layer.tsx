import { FC, useState } from 'react';

import { createSnowflakes, SNOWFALL_DEFAULT_COUNT } from '@shared/lib';

import Snowfall from './snowfall';

type Props = {
  /** How many flakes fall at once. */
  count?: number;
};

// Drawn once per mount: the flakes keep their places while the page re-renders
const SnowfallLogicLayer: FC<Props> = ({ count = SNOWFALL_DEFAULT_COUNT }) => {
  const [flakes] = useState(() => createSnowflakes(count));
  return <Snowfall flakes={flakes} />;
};

export default SnowfallLogicLayer;
