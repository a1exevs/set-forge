import { formatNumber, type Language } from '@set-forge/ui/lib';
import { type FC, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { type Figures, observeFigures } from './figures';
import FiguresPanel from './figures-panel';
import type { EngineeringTexts } from '../../texts/texts';

type Props = {
  language: Language;
  texts: EngineeringTexts;
  /** The panel has taken its place on the screen. */
  onShown: () => void;
  onClose: () => void;
};

const FiguresPanelLogicLayer: FC<Props> = ({ language, texts, onShown, onClose }) => {
  const [figures, setFigures] = useState<Figures | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const shown = useRef(onShown);

  useEffect(() => observeFigures(setFigures), []);

  // What gets the focus is scrolled clear of the panel, whose height depends on the width and the size of the text
  useEffect(() => {
    const panel = panelRef.current;
    const root = document.documentElement;
    if (!panel) {
      return undefined;
    }
    const keepHeight = (): void => root.style.setProperty('--figures-panel-height', `${panel.offsetHeight}px`);
    const observer = new ResizeObserver(keepHeight);
    observer.observe(panel);
    keepHeight();
    shown.current();
    return () => {
      observer.disconnect();
      root.style.removeProperty('--figures-panel-height');
    };
  }, []);

  const show = (value: number | null | undefined, unit: string, digits = 0): string =>
    value === null || value === undefined
      ? texts.noFigure
      : `${formatNumber(Number(value.toFixed(digits)), language)} ${unit}`.trim();

  // A plate is a container, which would hold a fixed panel inside itself
  return createPortal(
    <FiguresPanel
      panelRef={panelRef}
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
