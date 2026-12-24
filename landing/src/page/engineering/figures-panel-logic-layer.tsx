import { formatNumber, type Language } from '@set-forge/ui/lib';
import { type FC, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { type Figures, observeFigures } from './figures';
import FiguresPanel from './figures-panel';
import type { EngineeringTexts } from '../../texts/texts';

type Props = {
  language: Language;
  texts: EngineeringTexts;
  onClose: () => void;
};

const FiguresPanelLogicLayer: FC<Props> = ({ language, texts, onClose }) => {
  const [figures, setFigures] = useState<Figures | null>(null);

  useEffect(() => observeFigures(setFigures), []);

  const show = (value: number | null | undefined, unit: string, digits = 0): string =>
    value === null || value === undefined
      ? texts.noFigure
      : `${formatNumber(Number(value.toFixed(digits)), language)} ${unit}`.trim();

  // A plate is a container, which would hold a fixed panel inside itself
  return createPortal(
    <FiguresPanel
      texts={texts}
      figures={[
        { name: texts.content, value: show(figures?.content, texts.milliseconds) },
        { name: texts.shift, value: show(figures?.shift, '', 3) },
        { name: texts.response, value: show(figures?.response, texts.milliseconds) },
        { name: texts.scripts, value: show(figures ? figures.scripts / 1024 : null, texts.kilobytes) },
      ]}
      onClose={onClose}
    />,
    document.body,
  );
};

export default FiguresPanelLogicLayer;
