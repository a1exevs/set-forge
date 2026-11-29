// Checks the legal documents against the last release (the newest `vX.Y.Z` tag): a document whose visible text
// changed has its version raised by one and a later effective date, an unchanged one keeps both
// (session/version-follows-text, .claude/rules/personal-data-compliance.md). Exit code 1 lists every problem.

import { latestReleaseTag } from './common.ts';
import { documentProblems, documentState, LEGAL_DOCUMENTS, readRelease, readWorkingTree } from './legal-documents.ts';

function fail(problems: string[]): never {
  process.stderr.write(`Document version check failed:\n${problems.map(problem => `  - ${problem}`).join('\n')}\n`);
  process.exit(1);
}

let release: string;
try {
  release = latestReleaseTag();
} catch (error) {
  fail([error instanceof Error ? error.message : String(error)]);
}

const problems: string[] = [];
for (const document of LEGAL_DOCUMENTS) {
  try {
    const released = await documentState(document, readRelease(release), release);
    const current = await documentState(document, readWorkingTree, 'working tree');
    problems.push(...documentProblems(document, release, released, current));
  } catch (error) {
    problems.push(error instanceof Error ? error.message : String(error));
  }
}

if (problems.length > 0) {
  fail(problems);
}
process.stdout.write(
  `Document versions OK against ${release}: ${LEGAL_DOCUMENTS.map(document => document.name).join(', ')}.\n`,
);
