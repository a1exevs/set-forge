import { deepStrictEqual, rejects, strictEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  documentProblems,
  documentState,
  importSource,
  type DocumentState,
  type LegalDocument,
} from '../legal-documents.ts';

const DOCUMENT: LegalDocument = {
  name: 'Policy',
  contentPath: 'content.ts',
  contentExport: 'content',
  dateExport: 'EFFECTIVE_DATE',
  versionConstant: 'POLICY_VERSION',
  version: 'privacy',
};

const RELEASED: DocumentState = { text: '{"ru":"a"}', date: '2026-07-18', version: 1 };

const versionsSource = (privacy: string): string =>
  `export const DocumentVersions = { terms: () => 1, privacy: () => ${privacy} };`;

const reader =
  (files: Record<string, string>) =>
  (path: string): string =>
    files[path] ?? '';

// @invariant session/version-follows-text
describe('documentProblems', () => {
  it('passes an unchanged document that keeps its version and date', () => {
    deepStrictEqual(documentProblems(DOCUMENT, 'v1.0.0', RELEASED, { ...RELEASED }), []);
  });

  it('fails a changed text whose version and date stay', () => {
    const problems = documentProblems(DOCUMENT, 'v1.0.0', RELEASED, { ...RELEASED, text: '{"ru":"b"}' });
    strictEqual(problems.length, 2);
    strictEqual(
      problems.some(problem => problem.includes('POLICY_VERSION') && problem.includes('must be 2')),
      true,
    );
    strictEqual(
      problems.some(problem => problem.includes('EFFECTIVE_DATE must be later than 2026-07-18')),
      true,
    );
  });

  it('passes a changed text raised by one with a later date — the second change of a release needs no raise', () => {
    deepStrictEqual(
      documentProblems(DOCUMENT, 'v1.0.0', RELEASED, { text: '{"ru":"c"}', date: '2026-11-18', version: 2 }),
      [],
    );
  });

  it('fails a raise by more than one', () => {
    const problems = documentProblems(DOCUMENT, 'v1.0.0', RELEASED, {
      text: '{"ru":"b"}',
      date: '2026-11-18',
      version: 3,
    });
    strictEqual(problems.length, 1);
  });

  it('fails a raised version or a moved date while the text stays', () => {
    strictEqual(documentProblems(DOCUMENT, 'v1.0.0', RELEASED, { ...RELEASED, version: 2 }).length, 1);
    strictEqual(documentProblems(DOCUMENT, 'v1.0.0', RELEASED, { ...RELEASED, date: '2026-11-18' }).length, 1);
  });
});

describe('documentState', () => {
  it('reads the same text when only comments, types and formatting differ', async () => {
    const before = reader({
      'content.ts':
        "import type { A } from '@shared/lib';\nexport const EFFECTIVE_DATE = '2026-07-18';\n" +
        "export const content: Record<A, string> = { ru: 'Текст', en: 'Text' };",
      'server/src/common/constants/document-versions.ts': versionsSource('1'),
    });
    const after = reader({
      'content.ts':
        "import type { B } from '@widgets/legal';\n/** The date. */\nexport const EFFECTIVE_DATE = '2026-07-18';\n" +
        "const ru = 'Текст';\n// The content.\nexport const content: Record<B, string> = {\n  ru,\n  en: 'Text',\n};",
      'server/src/common/constants/document-versions.ts': versionsSource('1'),
    });

    const [first, second] = [await documentState(DOCUMENT, before, 'a'), await documentState(DOCUMENT, after, 'b')];

    deepStrictEqual(first, second);
  });

  it('reads the default of a release that took the version from the environment, whatever the environment says', async () => {
    process.env.PRIVACY_VERSION = '7';
    try {
      const state = await documentState(
        DOCUMENT,
        reader({
          'content.ts': "export const EFFECTIVE_DATE = '2026-07-18';\nexport const content = { ru: 'a' };",
          'server/src/common/constants/document-versions.ts': versionsSource(
            'Number(process.env.PRIVACY_VERSION) || 1',
          ),
        }),
        'v0.7.0',
      );
      strictEqual(state.version, 1);
      strictEqual(process.env.PRIVACY_VERSION, '7');
    } finally {
      delete process.env.PRIVACY_VERSION;
    }
  });
});

describe('documentState of a moved document', () => {
  const moved: LegalDocument = { ...DOCUMENT, contentPath: 'new.ts', formerContentPath: 'content.ts' };
  const strictReader =
    (files: Record<string, string>) =>
    (path: string): string => {
      const source = files[path];
      if (source === undefined) {
        throw new Error(`no ${path}`);
      }
      return source;
    };
  const content = "export const EFFECTIVE_DATE = '2026-07-18';\nexport const content = { en: 'Text' };";
  const versions = { 'server/src/common/constants/document-versions.ts': versionsSource('1') };

  it('reads an older release at the former place, and the same text there is no change', async () => {
    const before = await documentState(moved, strictReader({ 'content.ts': content, ...versions }), 'v1.0.0');
    const after = await documentState(moved, strictReader({ 'new.ts': content, ...versions }), 'working tree');

    deepStrictEqual(documentProblems(moved, 'v1.0.0', before, after), []);
  });

  it('reads the text of a release whatever operator the environment names', async () => {
    process.env.VITE_PRIVACY_CONTACT_EMAIL = 'real@site.test';
    try {
      const state = await documentState(
        moved,
        strictReader({
          'new.ts':
            "export const EFFECTIVE_DATE = '2026-07-18';\n" +
            "export const content = { en: process.env.VITE_PRIVACY_CONTACT_EMAIL || 'nobody' };",
          ...versions,
        }),
        'working tree',
      );

      strictEqual(state.text, '{"en":"nobody"}');
      strictEqual(process.env.VITE_PRIVACY_CONTACT_EMAIL, 'real@site.test');
    } finally {
      delete process.env.VITE_PRIVACY_CONTACT_EMAIL;
    }
  });
});

describe('importSource', () => {
  it('names the module that has a runtime import', async () => {
    await rejects(importSource("import { a } from '@shared/lib';\nexport const b = a;", 'content.ts (v1.0.0)'), {
      message: /content\.ts \(v1\.0\.0\) does not load on its own/,
    });
  });
});
