export type ShareFileRequest = { file: File; title: string; text: string };

export type ShareFileOutcome = 'shared' | 'cancelled';

// The smallest file the share check accepts: a device either shares images or it does not
const PROBE = (): File => new File([], 'probe.png', { type: 'image/png' });

/** Whether the device's share menu takes files; without it a caller offers saving only. */
export function canShareFiles(): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return false;
  }
  if (typeof navigator.canShare !== 'function') {
    return false;
  }
  try {
    return navigator.canShare({ files: [PROBE()] });
  } catch {
    return false;
  }
}

/** Opens the device's share menu with the file; the user closing the menu is a cancel, not a failure. */
export async function shareFile({ file, title, text }: ShareFileRequest): Promise<ShareFileOutcome> {
  try {
    await navigator.share({ files: [file], title, text });
    return 'shared';
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return 'cancelled';
    }
    throw error;
  }
}
