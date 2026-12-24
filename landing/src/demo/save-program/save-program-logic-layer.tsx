import type { FC } from 'react';

import SaveProgram from './save-program';
import { useDemo } from '../demo-provider';
import { saveProgramFile } from '../program-file';

const SaveProgramLogicLayer: FC = () => {
  const { state, texts } = useDemo();

  return <SaveProgram texts={texts} onSave={(): void => saveProgramFile(texts.programName, state.program)} />;
};

export default SaveProgramLogicLayer;
