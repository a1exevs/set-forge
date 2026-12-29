import { Button } from '@set-forge/ui';
import type { FC, RefObject } from 'react';

import classes from './figures-panel.module.css';
import type { EngineeringTexts } from '../../texts/texts';
import Plate from '../plate/plate';

type Figure = { name: string; value: string };

type Props = {
  panelRef: RefObject<HTMLDivElement | null>;
  texts: EngineeringTexts;
  figures: Figure[];
  onClose: () => void;
};

const FiguresPanel: FC<Props> = ({ panelRef, texts, figures, onClose }) => (
  <div ref={panelRef} className={classes.panel}>
    <Plate metal="surface" labelledBy="figures">
      <div className={classes.layout}>
        <h2 id="figures" className={classes.heading}>
          {texts.figures}
        </h2>
        <dl className={classes.figures}>
          {figures.map(({ name, value }: Figure) => (
            <div key={name}>
              <dt className={classes.name}>{name}</dt>
              <dd className={classes.value}>{value}</dd>
            </div>
          ))}
        </dl>
        <Button variant="secondary" onClick={onClose}>
          {texts.close}
        </Button>
      </div>
    </Plate>
  </div>
);

export default FiguresPanel;
