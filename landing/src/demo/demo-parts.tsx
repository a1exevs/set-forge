'use client';

import dynamic from 'next/dynamic';

// Each part is in the HTML, its script comes after the page: the drag and the fields stay out of the first load

export const PhoneDemo = dynamic(() => import('./phone/phone-demo-logic-layer'));
export const ProgramDemo = dynamic(() => import('./program/program-demo-logic-layer'));
export const TrainingDemo = dynamic(() => import('./training/training-demo-logic-layer'));
export const RecordDemo = dynamic(() => import('./record/record-demo-logic-layer'));
export const SaveProgram = dynamic(() => import('./save-program/save-program-logic-layer'));
