import { isVirtualClick, isVirtualPointer } from '../virtual-click';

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

describe('isVirtualPointer', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('knows VoiceOver by a pointer with no size', () => {
    expect(isVirtualPointer({ width: 0, height: 0 })).toBe(true);
    expect(isVirtualPointer({ width: 1, height: 1 })).toBe(false);
  });

  it('leaves Android to the check of the click', () => {
    jest.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Linux; Android 15)');

    expect(isVirtualPointer({ width: 0, height: 0 })).toBe(false);
  });
});
