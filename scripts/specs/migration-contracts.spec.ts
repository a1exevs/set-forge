import { deepStrictEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { contractReleases, unreleasedContracts } from '../migration-contracts.ts';

const RELEASES = ['v0.8.0', 'v0.7.0', 'v0.6.2'];

describe('contractReleases', () => {
  it('reads every release a migration names', () => {
    deepStrictEqual(contractReleases('/** @contract v0.7.0 */\n// @contract v0.8.0\n// @compatible a view'), [
      'v0.7.0',
      'v0.8.0',
    ]);
  });
});

describe('unreleasedContracts', () => {
  it('passes a contract that names a released version', () => {
    deepStrictEqual(unreleasedContracts('// @contract v0.7.0', RELEASES), []);
  });

  it('fails a contract that names a release not out yet', () => {
    deepStrictEqual(unreleasedContracts('// @contract v0.9.0', RELEASES), ['v0.9.0']);
  });

  it('fails a contract that names a version never released', () => {
    deepStrictEqual(unreleasedContracts('// @contract v0.6.5', RELEASES), ['v0.6.5']);
  });

  it('has nothing to check without a contract', () => {
    deepStrictEqual(unreleasedContracts('// @compatible the old table stays as a view', []), []);
  });
});
