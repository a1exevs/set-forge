import type { FC, PropsWithChildren } from 'react';

import classes from './forging-ground.module.css';

/** The dark place of the forging, empty until the drawings come. */
const ForgingGround: FC<PropsWithChildren> = ({ children }) => <div className={classes.ground}>{children}</div>;

export default ForgingGround;
