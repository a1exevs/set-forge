import { resolveRedirectTarget } from '../resolve-redirect-target';

// @invariant session/no-open-redirect
describe('resolveRedirectTarget', () => {
  it('keeps an in-app path', () => {
    expect(resolveRedirectTarget('/history?tab=1')).toBe('/history?tab=1');
  });

  it('falls back to home without a target', () => {
    expect(resolveRedirectTarget(undefined)).toBe('/lists');
    expect(resolveRedirectTarget('')).toBe('/lists');
  });

  it('leads to the app instead of the public page', () => {
    expect(resolveRedirectTarget('/')).toBe('/lists');
  });

  it('rejects targets outside the app', () => {
    expect(resolveRedirectTarget('https://evil.example')).toBe('/lists');
    expect(resolveRedirectTarget('//evil.example')).toBe('/lists');
  });
});
