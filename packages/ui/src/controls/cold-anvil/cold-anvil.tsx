import { FC } from 'react';

import classes from './cold-anvil.module.css';

/** The anvil of the logo with no sparks over it: nothing has been forged here yet. Decorative, the text says it. */
const ColdAnvil: FC = () => (
  <svg className={classes.anvil} viewBox="50 148 344 176" aria-hidden="true">
    <path d="M118 150 H330 C356 150 378 158 392 176 C368 176 348 186 338 204 C330 218 316 222 300 222 H284 C280 250 288 270 306 286 H330 V322 H146 V286 H170 C188 270 196 250 192 222 H168 C116 222 74 206 52 170 H118 Z" />
  </svg>
);

export default ColdAnvil;
