import { FC, RefObject } from 'react';

import classes from './recap-page.module.css';

type Props = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
};

/** The sparks rising from the forge behind the slides; decoration only. */
const RecapSparks: FC<Props> = ({ canvasRef }) => (
  <canvas ref={canvasRef} className={classes.sparks} aria-hidden="true" />
);

export default RecapSparks;
