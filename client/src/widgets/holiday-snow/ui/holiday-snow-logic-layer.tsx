import { useRouterState } from '@tanstack/react-router';
import { FC } from 'react';

import { resolveRecapYear } from '@entities/workout-session';
import { usePrefersReducedMotion } from '@shared/lib';
import { Snowfall } from '@shared/ui';

import { SNOW_FREE_PATHS } from '../config/snow-free-paths';

type Props = {
  signedIn: boolean;
  /** The device's date: it snows inside the recap window (workout-session/recap-window). */
  now: Date;
};

const HolidaySnowLogicLayer: FC<Props> = ({ signedIn, now }) => {
  const pathname = useRouterState({ select: state => state.location.pathname });
  const reducedMotion = usePrefersReducedMotion();
  const snows = signedIn && !reducedMotion && resolveRecapYear(now) !== null && !SNOW_FREE_PATHS.includes(pathname);
  return snows ? <Snowfall /> : null;
};

export default HolidaySnowLogicLayer;
