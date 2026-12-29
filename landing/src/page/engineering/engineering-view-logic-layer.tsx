import type { Language } from '@set-forge/ui/lib';
import dynamic from 'next/dynamic';
import { type FC, useEffect, useLayoutEffect, useRef, useState } from 'react';

import EngineeringView from './engineering-view';
import { watchResponses } from './figures';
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

  useEffect(watchResponses, []);

  useLayoutEffect(() => {
    const toggle = document.getElementById(TOGGLE_ID);
    const topOf = (): number => toggle?.getBoundingClientRect().top ?? 0;
    const topBefore = topOf();
    document.documentElement.toggleAttribute('data-engineering', isOn);
    if (closedFromPanel.current) {
      closedFromPanel.current = false;
      toggle?.focus({ preventScroll: true });
    } else if (topOf() !== topBefore) {
      // The notes push the page down: the pressed button stays under the finger. Even a scroll by nothing would stop
      // the smooth one of a link pressed while this script was coming
      window.scrollBy({ top: topOf() - topBefore, behavior: 'instant' });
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
            onShown={(): void => document.getElementById(TOGGLE_ID)?.scrollIntoView({ block: 'nearest' })}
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
