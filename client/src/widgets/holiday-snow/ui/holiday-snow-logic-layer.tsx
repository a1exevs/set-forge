import { useRouterState } from '@tanstack/react-router';
import { FC } from 'react';

import { resolveRecapYear } from '@entities/workout-session';
import { usePrefersReducedMotion } from '@shared/lib';

import HolidaySnow from './holiday-snow';
import { SNOW_FREE_PATHS } from '../config/snow-free-paths';


type Props = {
  signedIn: boolean;
  /**
   * The device's date, read anew on every render — each route change — so an open tab follows the window's edge
   * at the next step: it snows inside the window (workout-session/recap-window).
   */
  now?: Date;
};

const HolidaySnowLogicLayer: FC<Props> = ({ signedIn, now = new Date() }) => {
  const pathname = useRouterState({ select: state => state.location.pathname });
  const reducedMotion = usePrefersReducedMotion();
  const snows = signedIn && !reducedMotion && resolveRecapYear(now) !== null && !SNOW_FREE_PATHS.includes(pathname);
  return <HolidaySnow snows={snows} />;
};

export default HolidaySnowLogicLayer;
