import { FC } from 'react';

import { useCurrentUserQuery } from '@entities/session';
import { deviceTimeZone, resolveRecapYear, useYearRecapQuery } from '@entities/workout-session';

import RecapPageLogicLayer from './recap-page-logic-layer';

const RecapPageDataLayer: FC = () => {
  const { data: user } = useCurrentUserQuery(true);
  // Outside the window there is no year to ask for (workout-session/recap-window)
  const year = resolveRecapYear(new Date());
  const query = useYearRecapQuery(year ?? 0, deviceTimeZone(), year !== null && Boolean(user));

  return (
    <RecapPageLogicLayer year={year} recap={query.data ?? null} isLoading={query.isLoading} isError={query.isError} />
  );
};

export default RecapPageDataLayer;
