import { render, screen } from '@testing-library/react';

import BrandWordmark from '../brand-wordmark';

describe('BrandWordmark', () => {
  it('renders favicon and styled title for Workout lists', () => {
    render(<BrandWordmark title="Workout lists" />);

    expect(screen.getByText('Workout lists')).toBeInTheDocument();
    expect(document.querySelector('img[src="/favicon.svg"]')).toBeInTheDocument();
  });

  it('renders favicon and title', () => {
    render(<BrandWordmark title="Set Forge" />);

    expect(screen.getByText('Set Forge')).toBeInTheDocument();
    expect(document.querySelector('img[src="/favicon.svg"]')).toBeInTheDocument();
  });

  it('centres itself only when asked', () => {
    const { container, rerender } = render(<BrandWordmark title="Profile" />);
    expect(container.firstChild).not.toHaveClass('center');

    rerender(<BrandWordmark title="Profile" align="center" />);
    expect(container.firstChild).toHaveClass('center');
  });
});
