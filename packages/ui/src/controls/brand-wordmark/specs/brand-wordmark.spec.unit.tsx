import { render, screen } from '@testing-library/react';
import type { FC, PropsWithChildren } from 'react';

import BrandWordmark from '../brand-wordmark';

/** Stands for the link of the router. */
const Anchor: FC<PropsWithChildren<{ to: string }>> = ({ to, ...props }) => <a href={to} {...props} />;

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

  it('makes a link of the icon alone when it has a place to lead to', () => {
    const { rerender } = render(<BrandWordmark title="History" />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();

    rerender(<BrandWordmark title="History" home={{ as: Anchor, to: '/lists', label: 'Back to Home' }} />);
    const link = screen.getByRole('link', { name: 'Back to Home' });
    expect(link).toHaveAttribute('href', '/lists');
    expect(link).not.toHaveTextContent('History');
  });

  it('centres itself only when asked', () => {
    const { container, rerender } = render(<BrandWordmark title="Profile" />);
    expect(container.firstChild).not.toHaveClass('center');

    rerender(<BrandWordmark title="Profile" align="center" />);
    expect(container.firstChild).toHaveClass('center');
  });
});
