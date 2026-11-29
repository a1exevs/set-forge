import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

export const rootDir = join(import.meta.dirname, '..');

const RELEASE_TAG = /^v\d+\.\d+\.\d+$/;

/** The release tags `vX.Y.Z` of this checkout, the newest first — by version, as they sit on `main`. */
export function releaseTags(): string[] {
  return execFileSync('git', ['tag', '--list', 'v*', '--sort=-v:refname'], { cwd: rootDir, encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(tag => RELEASE_TAG.test(tag));
}

/** The newest release tag; a checkout without tags (a shallow clone) throws with the command that fetches them. */
export function latestReleaseTag(): string {
  const [latest] = releaseTags();
  if (!latest) {
    throw new Error('No release tags (vX.Y.Z) in this checkout — fetch them: git fetch --tags origin');
  }
  return latest;
}
