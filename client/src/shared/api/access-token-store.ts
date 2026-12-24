import { SIGNED_IN_MARK_KEY } from '@set-forge/ui/lib';

let accessToken: string | null = null;

/** The token stays in memory; the device keeps only the mark that there is one — session/signed-in-mark. */
const markSignedIn = (signedIn: boolean): void => {
  try {
    if (signedIn) {
      localStorage.setItem(SIGNED_IN_MARK_KEY, '1');
    } else {
      localStorage.removeItem(SIGNED_IN_MARK_KEY);
    }
  } catch {
    // Storage may be blocked: the session works without the mark
  }
};

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
  markSignedIn(token !== null);
}

export function clearAccessToken(): void {
  setAccessToken(null);
}
