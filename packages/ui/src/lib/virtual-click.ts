type Click = { detail: number; buttons: number; pointerType?: string; isTrusted: boolean };

const isAndroid = (): boolean => typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);

/**
 * Whether assistive technology made the click: a screen reader or voice control has no pointer behind it.
 * Browsers tell it apart in different ways, the same that React Aria reads.
 */
export const isVirtualClick = ({ detail, buttons, pointerType, isTrusted }: Click): boolean => {
  if (pointerType === '' && isTrusted) {
    return true;
  }
  // TalkBack names a pointer, but says that its button is still down when the click comes
  if (isAndroid() && pointerType) {
    return buttons === 1;
  }
  return detail === 0 && !pointerType;
};
