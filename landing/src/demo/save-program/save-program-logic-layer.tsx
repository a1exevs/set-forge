import type { FC } from 'react';

import SaveProgram from './save-program';
import { useDemo } from '../demo-provider';
import LiveArea from '../live-area/live-area';
import { saveProgramFile } from '../program-file';

const SaveProgramLogicLayer: FC = () => {
  const { state, texts } = useDemo();

  return (
    <LiveArea>
      <SaveProgram texts={texts} onSave={(): void => saveProgramFile(texts.programName, state.program)} />
    </LiveArea>
  );
};

export default SaveProgramLogicLayer;
