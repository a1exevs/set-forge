import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { PART_SOURCES, partSourceUrl } from '../part-sources';

describe('PART_SOURCES', () => {
  it.each(Object.entries(PART_SOURCES))('%s leads to a path that exists', (_part, path) => {
    expect(existsSync(resolve(__dirname, '../../../..', path))).toBe(true);
  });

  it('leads to the released code', () => {
    expect(partSourceUrl('hood')).toBe('https://github.com/a1exevs/set-forge/tree/main/landing/src/page/engineering');
  });
});
