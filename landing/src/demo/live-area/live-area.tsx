import { type FC, type PropsWithChildren, useSyncExternalStore } from 'react';

import classes from './live-area.module.css';

const never = (): (() => void) => () => undefined;

/** Controls that wait, dimmed, until their script has come: what is typed or tapped before would be lost. */
const LiveArea: FC<PropsWithChildren> = ({ children }) => {
  const isLive = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );

  return (
    <div className={classes.area} inert={!isLive}>
      {children}
    </div>
  );
};

export default LiveArea;
