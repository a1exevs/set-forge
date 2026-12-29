import { SIGNED_IN_MARK_KEY } from '@set-forge/ui/lib';

import { clearAccessToken, getAccessToken, setAccessToken } from '../access-token-store';

describe('access-token-store', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    clearAccessToken();
  });

  // @invariant session/signed-in-mark
  it('marks the device while a token is held and never stores the token itself', () => {
    setAccessToken('secret-token');

    expect(localStorage.getItem(SIGNED_IN_MARK_KEY)).toBe('1');
    expect(JSON.stringify({ ...localStorage })).not.toContain('secret-token');

    clearAccessToken();

    expect(localStorage.getItem(SIGNED_IN_MARK_KEY)).toBeNull();
  });

  it('keeps the token when the device storage is blocked', () => {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    setAccessToken('token');

    expect(getAccessToken()).toBe('token');
  });
});
