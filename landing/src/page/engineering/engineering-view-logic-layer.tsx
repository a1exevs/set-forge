import type { Language } from '@set-forge/ui/lib';
import dynamic from 'next/dynamic';
import { type FC, useEffect, useRef, useState } from 'react';

import EngineeringView from './engineering-view';
import LiveArea from '../../demo/live-area/live-area';
import type { EngineeringTexts } from '../../texts/texts';

// Loaded only for those who look
const FiguresPanel = dynamic(() => import('./figures-panel-logic-layer'), { ssr: false });

type Props = {
  language: Language;
  texts: EngineeringTexts;
};

const TOGGLE_ID = 'engineering-toggle';

const EngineeringViewLogicLayer: FC<Props> = ({ language, texts }) => {
  const [isOn, setIsOn] = useState(false);
  const closedFromPanel = useRef(false);

  useEffect(() => {
    document.documentElement.toggleAttribute('data-engineering', isOn);
    if (!isOn && closedFromPanel.current) {
      closedFromPanel.current = false;
      document.getElementById(TOGGLE_ID)?.focus({ preventScroll: true });
    }
    return (): void => document.documentElement.removeAttribute('data-engineering');
  }, [isOn]);

  return (
    <LiveArea>
      <EngineeringView toggleId={TOGGLE_ID} texts={texts} isOn={isOn} onToggle={(): void => setIsOn(on => !on)}>
        {isOn && (
          <FiguresPanel
            language={language}
            texts={texts}
            onClose={(): void => {
              closedFromPanel.current = true;
              setIsOn(false);
            }}
          />
        )}
      </EngineeringView>
    </LiveArea>
  );
};

export default EngineeringViewLogicLayer;
