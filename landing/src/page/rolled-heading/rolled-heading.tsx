import { cssVars } from '@set-forge/ui/lib';
import type { ComponentProps, FC, PointerEvent } from 'react';

import classes from './rolled-heading.module.css';
import RolledLines from './rolled-lines';

/** A strike still hot: its place in percent of the heading. */
export type Heat = { id: number; x: number; y: number };

type Props = ComponentProps<typeof RolledLines> & {
  id: string;
  heats: Heat[];
  onStrike: (event: PointerEvent<HTMLDivElement>) => void;
  onCooled: (id: number) => void;
};

const RolledHeading: FC<Props> = ({ id, billet, sheet, heats, onStrike, onCooled }) => (
  <div className={classes.root} onPointerDown={onStrike}>
    <h1 id={id} className={classes.heading}>
      <RolledLines billet={billet} sheet={sheet} />
    </h1>
    {heats.map((heat: Heat) => (
      <div
        key={heat.id}
        className={`${classes.heading} ${classes.heat}`}
        style={cssVars({ '--rolled-heading-heat-x': `${heat.x}%`, '--rolled-heading-heat-y': `${heat.y}%` })}
        aria-hidden="true"
        onAnimationEnd={(): void => onCooled(heat.id)}
      >
        <RolledLines billet={billet} sheet={sheet} />
      </div>
    ))}
  </div>
);

export default RolledHeading;
