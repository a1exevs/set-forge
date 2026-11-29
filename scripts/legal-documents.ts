// The legal documents a release ships, and how one release states each: its visible text, effective date and required
// version. A change of the visible text raises the version by one and moves the date, and nothing else does
// (session/version-follows-text). The modules are loaded from their source, so they must stay free of runtime imports.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { rootDir } from './common.ts';

export type LegalDocument = {
  name: string;
  /** The module with the text in every language and the effective date. */
  contentPath: string;
  contentExport: string;
  dateExport: string;
  versionConstant: string;
  version: 'terms' | 'privacy';
};

/** What one release states about a document. */
export type DocumentState = { text: string; date: string; version: number };

/** Reads a repository file, from the working tree or from a release. */
export type SourceReader = (path: string) => string;

export const VERSIONS_PATH = 'server/src/common/constants/document-versions.ts';

export const LEGAL_DOCUMENTS: readonly LegalDocument[] = [
  {
    name: 'Privacy Policy',
    contentPath: 'client/src/pages/privacy/config/privacy-policy-content.ts',
    contentExport: 'privacyContent',
    dateExport: 'PRIVACY_EFFECTIVE_DATE',
    versionConstant: 'PRIVACY_VERSION',
    version: 'privacy',
  },
  {
    name: 'Terms of Use',
    contentPath: 'client/src/pages/terms/config/terms-content.ts',
    contentExport: 'termsContent',
    dateExport: 'TERMS_EFFECTIVE_DATE',
    versionConstant: 'TERMS_VERSION',
    version: 'terms',
  },
];

// Older releases read the versions from these variables; unset, they answer the release's own default.
const VERSION_ENV = ['TERMS_VERSION', 'PRIVACY_VERSION'];

export const readWorkingTree: SourceReader = path => readFileSync(join(rootDir, path), 'utf8');

export function readRelease(tag: string): SourceReader {
  return path =>
    execFileSync('git', ['show', `${tag}:${path}`], {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Runs a module from its source alone — type imports are stripped, a runtime import fails to resolve. */
export async function importSource(source: string, label: string): Promise<Record<string, unknown>> {
  const dir = mkdtempSync(join(tmpdir(), 'set-forge-legal-'));
  const file = join(dir, 'module.mts');
  writeFileSync(file, source);
  try {
    const loaded: Record<string, unknown> = await import(pathToFileURL(file).href);
    return loaded;
  } catch (error) {
    throw new Error(`${label} does not load on its own — keep it free of runtime imports (${messageOf(error)})`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function exported<T>(
  module: Record<string, unknown>,
  name: string,
  label: string,
  check: (value: unknown) => boolean,
): T {
  const value = module[name];
  if (!check(value)) {
    throw new Error(`${label} has no export ${name} of the expected shape`);
  }
  return value as T;
}

type VersionsModule = { DocumentVersions: Record<LegalDocument['version'], () => number> };

function isVersions(value: unknown): value is VersionsModule['DocumentVersions'] {
  return typeof value === 'object' && value !== null && 'terms' in value && 'privacy' in value;
}

/** The state of a document as the sources of one release give it. */
export async function documentState(
  document: LegalDocument,
  read: SourceReader,
  where: string,
): Promise<DocumentState> {
  const contentLabel = `${document.contentPath} (${where})`;
  const versionsLabel = `${VERSIONS_PATH} (${where})`;
  const content = await importSource(read(document.contentPath), contentLabel);
  const versions = await importSource(read(VERSIONS_PATH), versionsLabel);
  const documentVersions = exported<VersionsModule['DocumentVersions']>(
    versions,
    'DocumentVersions',
    versionsLabel,
    isVersions,
  );
  const saved = VERSION_ENV.map(name => [name, process.env[name]] as const);
  VERSION_ENV.forEach(name => delete process.env[name]);
  try {
    return {
      text: JSON.stringify(exported(content, document.contentExport, contentLabel, value => typeof value === 'object')),
      date: exported<string>(content, document.dateExport, contentLabel, value => typeof value === 'string'),
      version: documentVersions[document.version](),
    };
  } finally {
    saved.forEach(([name, value]) => {
      if (value !== undefined) {
        process.env[name] = value;
      }
    });
  }
}

/** What is wrong with a document against the last release; empty when the two agree. */
export function documentProblems(
  document: LegalDocument,
  release: string,
  released: DocumentState,
  current: DocumentState,
): string[] {
  const problems: string[] = [];
  const where = `${document.name} (${document.contentPath})`;
  if (released.text !== current.text) {
    if (current.version !== released.version + 1) {
      problems.push(
        `${where}: the text changed since ${release} — ${document.versionConstant} in ${VERSIONS_PATH} must be ` +
          `${released.version + 1}, the version of ${release} plus one (now ${current.version})`,
      );
    }
    if (!(current.date > released.date)) {
      problems.push(
        `${where}: the text changed since ${release} — ${document.dateExport} must be later than ${released.date} ` +
          `(now ${current.date})`,
      );
    }
    return problems;
  }
  if (current.version !== released.version) {
    problems.push(
      `${where}: ${document.versionConstant} changed (${released.version} → ${current.version}) while the text is ` +
        `the one of ${release} — users would re-accept an unchanged document; keep ${released.version}`,
    );
  }
  if (current.date !== released.date) {
    problems.push(
      `${where}: ${document.dateExport} changed (${released.date} → ${current.date}) while the text is the one of ` +
        `${release} — keep ${released.date}`,
    );
  }
  return problems;
}
