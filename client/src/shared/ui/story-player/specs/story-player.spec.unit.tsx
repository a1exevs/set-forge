import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import StoryPlayer from '../story-player-logic-layer';

describe('StoryPlayer', () => {
  const renderPlayer = (onClose: jest.Mock = jest.fn()): jest.Mock => {
    render(
      <StoryPlayer
        label="Year recap"
        closeLabel="Close"
        previousLabel="Previous"
        nextLabel="Next"
        positionLabel={(current: number, total: number): string => `Slide ${current} of ${total}`}
        onClose={onClose}
      >
        <p>First</p>
        <p>Second</p>
        <p>Third</p>
      </StoryPlayer>,
    );
    return onClose;
  };

  const tapZone = (side: 'previous' | 'next'): Element => {
    const zones = screen.getByRole('region', { name: 'Year recap' }).querySelectorAll('[aria-hidden="true"] > div');
    const zone = zones[side === 'previous' ? 0 : 1];
    if (!zone) {
      throw new Error('no tap zone');
    }
    return zone;
  };

  it('shows the first slide and its position', () => {
    renderPlayer();
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.queryByText('Second')).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Year recap' })).toBeInTheDocument();
    expect(screen.getByText('Slide 1 of 3', { selector: 'p' })).toBeInTheDocument();
  });

  it('pages with the buttons and stops at both ends', async () => {
    renderPlayer();
    expect(screen.getByRole('button', { name: 'Previous' })).toHaveAttribute('aria-disabled', 'true');

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Third')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveAttribute('aria-disabled', 'true');

    // The end arrow keeps the keyboard focus and a press on it stays on the last slide
    screen.getByRole('button', { name: 'Next' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText('Third')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(screen.getByText('Second')).toBeInTheDocument();
  });

  it('pages with the tap zones and stays on the last slide', async () => {
    renderPlayer();
    const next = tapZone('next');
    await userEvent.click(next);
    await userEvent.click(next);
    await userEvent.click(next);
    expect(screen.getByText('Third')).toBeInTheDocument();
    expect(screen.getByText('Slide 3 of 3', { selector: 'p' })).toBeInTheDocument();

    await userEvent.click(tapZone('previous'));
    expect(screen.getByText('Second')).toBeInTheDocument();
  });

  it('pages with the arrow keys and closes with Escape', async () => {
    const onClose = renderPlayer();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('Second')).toBeInTheDocument();
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(screen.getByText('First')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('moves focus from inside the slide it leaves to the arrow of the key', async () => {
    render(
      <StoryPlayer
        label="Year recap"
        closeLabel="Close"
        previousLabel="Previous"
        nextLabel="Next"
        positionLabel={(current: number, total: number): string => `${current}/${total}`}
        onClose={jest.fn()}
      >
        <button type="button">Share first</button>
        <button type="button">Share second</button>
      </StoryPlayer>,
    );
    screen.getByRole('button', { name: 'Share first' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Share second' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();

    screen.getByRole('button', { name: 'Share second' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Share second' })).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'Share first' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toHaveFocus();
  });

  it('ignores arrows held with a modifier', () => {
    renderPlayer();
    fireEvent.keyDown(document, { key: 'ArrowRight', ctrlKey: true });
    expect(screen.getByText('First')).toBeInTheDocument();
  });

  it('closes with the close button', async () => {
    const onClose = renderPlayer();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('fills the bars up to the current slide', async () => {
    const { container } = render(
      <StoryPlayer
        label="Year recap"
        closeLabel="Close"
        previousLabel="Previous"
        nextLabel="Next"
        positionLabel={(current: number, total: number): string => `${current}/${total}`}
        onClose={jest.fn()}
      >
        <p>First</p>
        <p>Second</p>
        <p>Third</p>
      </StoryPlayer>,
    );
    await userEvent.keyboard('{ArrowRight}');
    expect(container.querySelectorAll('[data-filled]')).toHaveLength(2);
  });
});
