import { saveFile } from './save-file';

export function downloadJsonFile(data: unknown, filename: string): void {
  saveFile(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), filename);
}
