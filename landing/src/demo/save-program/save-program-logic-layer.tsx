import { type FC, useState } from 'react';

import SaveProgram from './save-program';
import { useDemo } from '../demo-provider';
import { saveProgramFile } from '../program-file';

const SaveProgramLogicLayer: FC = () => {
  const { state, texts } = useDemo();
  const [isSaved, setIsSaved] = useState(false);

  return (
    <SaveProgram
      texts={texts}
      isSaved={isSaved}
      onSave={(): void => {
        saveProgramFile(texts.programName, state.program);
        setIsSaved(true);
      }}
    />
  );
};

export default SaveProgramLogicLayer;
