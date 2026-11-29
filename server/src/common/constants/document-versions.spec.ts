import { DocumentVersions, PRIVACY_VERSION, TERMS_VERSION } from '@common/constants';

describe('DocumentVersions', () => {
  const saved = { terms: process.env.TERMS_VERSION, privacy: process.env.PRIVACY_VERSION };

  afterEach(() => {
    process.env.TERMS_VERSION = saved.terms;
    process.env.PRIVACY_VERSION = saved.privacy;
    if (saved.terms === undefined) {
      delete process.env.TERMS_VERSION;
    }
    if (saved.privacy === undefined) {
      delete process.env.PRIVACY_VERSION;
    }
  });

  it('requires the versions of the release', () => {
    expect(DocumentVersions.terms()).toBe(TERMS_VERSION);
    expect(DocumentVersions.privacy()).toBe(PRIVACY_VERSION);
  });

  it('ignores a version left in the server environment', () => {
    process.env.TERMS_VERSION = String(TERMS_VERSION + 10);
    process.env.PRIVACY_VERSION = String(PRIVACY_VERSION + 10);

    expect(DocumentVersions.terms()).toBe(TERMS_VERSION);
    expect(DocumentVersions.privacy()).toBe(PRIVACY_VERSION);
  });
});
