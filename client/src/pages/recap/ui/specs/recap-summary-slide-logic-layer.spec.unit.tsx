import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { RecapSummary } from '../../lib/recap-summary';
import RecapSummarySlide from '../recap-summary-slide-logic-layer';

const canShareFilesMock = jest.fn<boolean, []>();
const saveFileMock = jest.fn();
const shareFileMock = jest.fn();
const toastSuccessMock = jest.fn();
const toastErrorMock = jest.fn();
const renderPosterMock = jest.fn();

jest.mock('@shared/lib', () => ({
  ...jest.requireActual('@shared/lib'),
  canShareFiles: (): boolean => canShareFilesMock(),
  saveFile: (...args: unknown[]): void => saveFileMock(...args),
  shareFile: (...args: unknown[]): unknown => shareFileMock(...args),
  toastSuccess: (...args: unknown[]): void => toastSuccessMock(...args),
  toastError: (...args: unknown[]): void => toastErrorMock(...args),
}));

// The canvas is not in jsdom; the poster's own spec covers the drawing
jest.mock('../../lib/recap-poster', () => ({
  ...jest.requireActual('../../lib/recap-poster'),
  renderRecapPoster: (...args: unknown[]): unknown => renderPosterMock(...args),
}));

const SUMMARY: RecapSummary = {
  heading: 'Forge 2026',
  rank: 'Apprentice',
  items: [{ key: 'workouts', label: 'Workouts', value: '12' }],
};

const POSTER = new Blob(['png'], { type: 'image/png' });

// The buttons wait for the image drawn as the card opens
const ready = async (name: string): Promise<HTMLElement> => {
  const button = screen.getByRole('button', { name });
  await waitFor(() => expect(button).not.toHaveAttribute('aria-disabled', 'true'));
  return button;
};

describe('RecapSummarySlide', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    renderPosterMock.mockResolvedValue(POSTER);
    shareFileMock.mockResolvedValue('shared');
  });

  it('saves the card image under the year and says so', async () => {
    canShareFilesMock.mockReturnValue(false);
    render(<RecapSummarySlide summary={SUMMARY} year={2026} />);

    await userEvent.click(await ready('Save'));

    await waitFor(() => expect(toastSuccessMock).toHaveBeenCalledWith('Card saved'), { timeout: 2000 });
    expect(saveFileMock).toHaveBeenCalledWith(POSTER, 'set-forge-recap-2026.png');
    expect(renderPosterMock).toHaveBeenCalledWith(SUMMARY, expect.anything(), expect.any(HTMLDivElement));
  });

  it('hides Share where the device cannot share files and keeps Save', () => {
    canShareFilesMock.mockReturnValue(false);
    render(<RecapSummarySlide summary={SUMMARY} year={2026} />);

    expect(screen.queryByRole('button', { name: 'Share' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('shares the image with the app named in the title and the caption', async () => {
    canShareFilesMock.mockReturnValue(true);
    render(<RecapSummarySlide summary={SUMMARY} year={2026} />);

    await userEvent.click(await ready('Share'));

    await waitFor(() => expect(shareFileMock).toHaveBeenCalledTimes(1));
    const [request] = shareFileMock.mock.calls[0] as [{ file: File; title: string; text: string }];
    expect(request.file.name).toBe('set-forge-recap-2026.png');
    expect(request.file.type).toBe('image/png');
    expect(request.title).toBe('Set Forge — 2026 recap');
    expect(request.text).toBe('My 2026 at the forge · Set Forge');
    expect(toastErrorMock).not.toHaveBeenCalled();
  });

  it('stays quiet when the user closes the share menu', async () => {
    canShareFilesMock.mockReturnValue(true);
    shareFileMock.mockResolvedValue('cancelled');
    render(<RecapSummarySlide summary={SUMMARY} year={2026} />);

    await userEvent.click(await ready('Share'));

    await waitFor(() => expect(shareFileMock).toHaveBeenCalledTimes(1));
    expect(toastErrorMock).not.toHaveBeenCalled();
    expect(toastSuccessMock).not.toHaveBeenCalled();
  });

  it('says so when the image cannot be made', async () => {
    canShareFilesMock.mockReturnValue(false);
    renderPosterMock.mockRejectedValue(new Error('no canvas'));
    render(<RecapSummarySlide summary={SUMMARY} year={2026} />);

    await userEvent.click(await ready('Save'));

    await waitFor(() => expect(toastErrorMock).toHaveBeenCalledWith('Could not make the card image'), {
      timeout: 2000,
    });
    expect(saveFileMock).not.toHaveBeenCalled();
  });

  it('draws the image as the card opens, so Share opens the menu right after the tap', async () => {
    canShareFilesMock.mockReturnValue(true);
    render(<RecapSummarySlide summary={SUMMARY} year={2026} />);
    expect(renderPosterMock).toHaveBeenCalledTimes(1);

    await userEvent.click(await ready('Share'));

    await waitFor(() => expect(shareFileMock).toHaveBeenCalledTimes(1));
    expect(renderPosterMock).toHaveBeenCalledTimes(1);
  });

  it('keeps both buttons waiting while the image is drawn', async () => {
    canShareFilesMock.mockReturnValue(true);
    let finish: (blob: Blob) => void = (): void => undefined;
    renderPosterMock.mockReturnValue(
      new Promise<Blob>((resolve: (blob: Blob) => void): void => {
        finish = resolve;
      }),
    );
    render(<RecapSummarySlide summary={SUMMARY} year={2026} />);

    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button', { name: 'Share' })).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Share' }));
    expect(shareFileMock).not.toHaveBeenCalled();

    finish(POSTER);
    await ready('Share');
  });

  it('tells the share menu failing apart from the image failing', async () => {
    canShareFilesMock.mockReturnValue(true);
    shareFileMock.mockRejectedValue(new DOMException('Not allowed', 'NotAllowedError'));
    render(<RecapSummarySlide summary={SUMMARY} year={2026} />);

    await userEvent.click(await ready('Share'));

    await waitFor(() => expect(toastErrorMock).toHaveBeenCalledWith('Could not open the share menu'), {
      timeout: 2000,
    });
  });
});
