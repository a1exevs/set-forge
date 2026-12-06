import { FC } from 'react';

import { useCurrentUserQuery } from '@entities/session';

import HolidaySnowLogicLayer from './holiday-snow-logic-layer';

// Reads the signed-in user from the cache only: the snow never asks the server who is there
const HolidaySnowDataLayer: FC = () => {
  const { data: user } = useCurrentUserQuery(false);
  return <HolidaySnowLogicLayer signedIn={Boolean(user)} now={new Date()} />;
};

export default HolidaySnowDataLayer;
