import { FC } from 'react';

import { Snowfall } from '@shared/ui';

type Props = {
  snows: boolean;
};

const HolidaySnow: FC<Props> = ({ snows }) => (snows ? <Snowfall /> : null);

export default HolidaySnow;
