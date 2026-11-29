// A contract migration is safe only after the release whose code stopped using what it removes is out, so the release
// its `@contract vX.Y.Z` names must be an existing release tag (.claude/rules/database-migrations.md).

const CONTRACT = /@contract[ \t]+(v\d+\.\d+\.\d+)\b/g;

/** The releases the `@contract` markers of a migration name, in order. */
export function contractReleases(source: string): string[] {
  return [...source.matchAll(CONTRACT)].map(([, release = '']) => release);
}

/** The named releases that are not among the release tags: not out yet, or never released. */
export function unreleasedContracts(source: string, releases: readonly string[]): string[] {
  return contractReleases(source).filter(release => !releases.includes(release));
}
