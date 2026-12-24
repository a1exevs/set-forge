import { deviceTimeZone } from '../recap-window';

describe('deviceTimeZone', () => {
  it('should name the IANA zone the runtime resolves', () => {
    expect(deviceTimeZone()).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone);
  });
});
