import { Button } from '@set-forge/ui';
import type { FC, PropsWithChildren } from 'react';

import type { EngineeringTexts } from '../../texts/texts';

type Props = PropsWithChildren<{
  toggleId: string;
  texts: EngineeringTexts;
  isOn: boolean;
  onToggle: () => void;
}>;

const EngineeringView: FC<Props> = ({ toggleId, texts, isOn, onToggle, children }) => (
  <>
    <Button id={toggleId} size="lg" variant={isOn ? 'primary' : 'secondary'} aria-pressed={isOn} onClick={onToggle}>
      {texts.toggle}
    </Button>
    {children}
  </>
);

export default EngineeringView;
