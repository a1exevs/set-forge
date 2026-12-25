import dynamic from 'next/dynamic';

import ForgingGround from './forging-ground';
import ForgingWords from './forging-words-logic-layer';
import { loadForging } from './load-forging';

// Shown only after a finished workout. A script that does not come leaves the words: an error would take the page down

export const LazyForgingDemo = dynamic(
  () =>
    loadForging().then(
      ({ ForgingDemo }) => ForgingDemo,
      () => ForgingWords,
    ),
  { ssr: false, loading: () => <ForgingGround /> },
);
export const LazyRecordEmblem = dynamic(
  () =>
    loadForging().then(
      ({ RecordEmblem }) => RecordEmblem,
      () => () => null,
    ),
  { ssr: false },
);
