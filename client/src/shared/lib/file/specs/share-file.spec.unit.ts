import { canShareFiles, shareFile } from '../share-file';

type ShareNavigator = { share?: Navigator['share']; canShare?: Navigator['canShare'] };

describe('share-file', () => {
  const nav = navigator as unknown as ShareNavigator;
  const original: ShareNavigator = { share: nav.share, canShare: nav.canShare };

  const mockNavigator = (share?: Navigator['share'], canShare?: Navigator['canShare']): void => {
    Object.defineProperty(navigator, 'share', { value: share, configurable: true, writable: true });
    Object.defineProperty(navigator, 'canShare', { value: canShare, configurable: true, writable: true });
  };

  afterEach(() => {
    mockNavigator(original.share, original.canShare);
  });

  describe('canShareFiles', () => {
    it('is false without the share menu', () => {
      mockNavigator(undefined, undefined);
      expect(canShareFiles()).toBe(false);
    });

    it('is false where the share menu takes no files', () => {
      mockNavigator(
        jest.fn(),
        jest.fn(() => false),
      );
      expect(canShareFiles()).toBe(false);
    });

    it('is true where the share menu takes an image file', () => {
      const canShare = jest.fn(() => true);
      mockNavigator(jest.fn(), canShare);

      expect(canShareFiles()).toBe(true);
      expect(canShare).toHaveBeenCalledWith({ files: [expect.any(File)] });
    });
  });

  describe('shareFile', () => {
    const file = new File(['png'], 'set-forge-recap-2026.png', { type: 'image/png' });

    it('hands the file, the title and the text to the share menu', async () => {
      const share = jest.fn(async (): Promise<void> => undefined);
      mockNavigator(
        share,
        jest.fn(() => true),
      );

      await expect(shareFile({ file, title: 'Set Forge', text: 'My year' })).resolves.toBe('shared');
      expect(share).toHaveBeenCalledWith({ files: [file], title: 'Set Forge', text: 'My year' });
    });

    it('reads the user closing the menu as a cancel', async () => {
      mockNavigator(
        jest.fn(async (): Promise<void> => {
          throw new DOMException('Share canceled', 'AbortError');
        }),
        jest.fn(() => true),
      );

      await expect(shareFile({ file, title: '', text: '' })).resolves.toBe('cancelled');
    });

    it('passes any other failure on', async () => {
      mockNavigator(
        jest.fn(async (): Promise<void> => {
          throw new DOMException('Not allowed', 'NotAllowedError');
        }),
        jest.fn(() => true),
      );

      await expect(shareFile({ file, title: '', text: '' })).rejects.toThrow('Not allowed');
    });
  });
});
