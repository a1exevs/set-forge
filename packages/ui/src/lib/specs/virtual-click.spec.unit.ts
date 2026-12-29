import { isVirtualClick } from '../virtual-click';

const FINGER = { detail: 1, buttons: 0, pointerType: 'touch', isTrusted: true };

describe('isVirtualClick', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('knows a click with no pointer behind it, whatever count it carries', () => {
    expect(isVirtualClick({ detail: 1, buttons: 0, pointerType: '', isTrusted: true })).toBe(true);
    expect(isVirtualClick({ detail: 0, buttons: 0, isTrusted: true })).toBe(true);
  });

  it('knows a click of TalkBack by the button that is still down', () => {
    jest.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Linux; Android 15)');

    expect(isVirtualClick({ ...FINGER, buttons: 1 })).toBe(true);
    expect(isVirtualClick(FINGER)).toBe(false);
  });

  it('leaves a finger and a mouse to the double tap', () => {
    expect(isVirtualClick(FINGER)).toBe(false);
    expect(isVirtualClick({ ...FINGER, pointerType: 'mouse' })).toBe(false);
    expect(isVirtualClick({ detail: 1, buttons: 0, isTrusted: true })).toBe(false);
  });
});
