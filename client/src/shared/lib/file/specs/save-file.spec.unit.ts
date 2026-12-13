import { downloadJsonFile } from '../download-json-file';
import { saveFile } from '../save-file';

// jsdom's Blob has no text(): read it the way a browser without it would
const readText = (blob: Blob): Promise<string> =>
  new Promise((resolve: (text: string) => void): void => {
    const reader = new FileReader();
    reader.onload = (): void => resolve(String(reader.result));
    reader.readAsText(blob);
  });

describe('saveFile', () => {
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  let saved: { blob: Blob; name: string } | null;

  beforeEach(() => {
    saved = null;
    let lastBlob: Blob | null = null;
    URL.createObjectURL = jest.fn((blob: Blob): string => {
      lastBlob = blob;
      return 'blob:saved';
    });
    URL.revokeObjectURL = jest.fn();
    jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click(this: HTMLAnchorElement): void {
      if (lastBlob) {
        saved = { blob: lastBlob, name: this.download };
      }
    });
  });

  afterEach(() => {
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
    jest.restoreAllMocks();
  });

  it('downloads the blob under its name and frees the link', () => {
    const blob = new Blob(['png'], { type: 'image/png' });
    saveFile(blob, 'set-forge-recap-2026.png');

    expect(saved).toEqual({ blob, name: 'set-forge-recap-2026.png' });
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:saved');
  });

  it('keeps the JSON export a formatted JSON file', async () => {
    downloadJsonFile({ a: 1 }, 'lists.json');

    expect(saved?.name).toBe('lists.json');
    expect(saved?.blob.type).toBe('application/json');
    expect(saved && (await readText(saved.blob))).toBe('{\n  "a": 1\n}');
  });
});
