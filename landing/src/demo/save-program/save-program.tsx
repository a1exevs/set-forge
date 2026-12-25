import { Button } from '@set-forge/ui';
import type { FC } from 'react';

import classes from './save-program.module.css';
import type { DemoTexts } from '../../texts/texts';
import LiveArea from '../live-area/live-area';

type Props = {
  texts: DemoTexts;
  /** The file is on the device: what to do with it comes next. */
  isSaved: boolean;
  onSave: () => void;
};

const SaveProgram: FC<Props> = ({ texts, isSaved, onSave }) => (
  <>
    <LiveArea>
      <Button variant="secondary" size="lg" fullWidth onClick={onSave}>
        {texts.save}
      </Button>
    </LiveArea>
    <p className={classes.saved} role="status">
      {isSaved && texts.saved}
    </p>
  </>
);

export default SaveProgram;
