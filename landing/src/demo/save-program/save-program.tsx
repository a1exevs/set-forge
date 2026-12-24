import { Button } from '@set-forge/ui';
import type { FC } from 'react';

import type { DemoTexts } from '../../texts/texts';

type Props = {
  texts: DemoTexts;
  onSave: () => void;
};

const SaveProgram: FC<Props> = ({ texts, onSave }) => (
  <Button variant="secondary" size="lg" fullWidth onClick={onSave}>
    {texts.save}
  </Button>
);

export default SaveProgram;
