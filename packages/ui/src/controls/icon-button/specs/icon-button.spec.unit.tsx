import { Link } from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { JSX, ReactNode } from 'react';

import IconButton from '../icon-button';

jest.mock('@tanstack/react-router', () => ({
  Link: ({
    to,
    children,
    className,
    type: _type,
    ...rest
  }: {
    to: string;
    children: ReactNode;
    className?: string;
    type?: string;
  }) => (
    <a href={to} className={className} {...rest}>
      {children}
    </a>
  ),
}));

const TestIcon = (): JSX.Element => (
  <svg aria-hidden data-testid="test-icon">
    <circle cx="12" cy="12" r="10" />
  </svg>
);

const VARIANTS = ['ghost', 'primary'] as const;
const SHAPES = ['square', 'circle'] as const;
const SIZES = ['sm', 'md', 'lg'] as const;

describe('IconButton', () => {
  describe('rendering', () => {
    it('renders children correctly', () => {
      render(
        <IconButton aria-label="Test action">
          <TestIcon />
        </IconButton>,
      );
      expect(screen.getByRole('button', { name: 'Test action' })).toBeInTheDocument();
      expect(screen.getByTestId('test-icon')).toBeInTheDocument();
    });

    it('applies default variant (ghost), shape (square), and size (md)', () => {
      const { container } = render(
        <IconButton aria-label="Test action">
          <TestIcon />
        </IconButton>,
      );
      const button = container.querySelector('button');
      expect(button).toHaveClass('ghost');
      expect(button).toHaveClass('square');
      expect(button).toHaveClass('md');
    });

    it.each(VARIANTS)('renders with %s variant', variant => {
      const { container } = render(
        <IconButton variant={variant} aria-label="Action">
          <TestIcon />
        </IconButton>,
      );
      expect(container.querySelector('button')).toHaveClass(variant);
    });

    it.each(SHAPES)('renders with %s shape', shape => {
      const { container } = render(
        <IconButton shape={shape} aria-label="Action">
          <TestIcon />
        </IconButton>,
      );
      expect(container.querySelector('button')).toHaveClass(shape);
    });

    it.each(SIZES)('renders with %s size', size => {
      const { container } = render(
        <IconButton size={size} aria-label="Action">
          <TestIcon />
        </IconButton>,
      );
      expect(container.querySelector('button')).toHaveClass(size);
    });

    it.each(VARIANTS.flatMap(variant => SHAPES.flatMap(shape => SIZES.map(size => [variant, shape, size] as const))))(
      'applies combined classes for %s / %s / %s',
      (variant, shape, size) => {
        const { container } = render(
          <IconButton variant={variant} shape={shape} size={size} aria-label="Action">
            <TestIcon />
          </IconButton>,
        );
        const button = container.querySelector('button');
        expect(button).toHaveClass(variant);
        expect(button).toHaveClass(shape);
        expect(button).toHaveClass(size);
      },
    );

    it('takes no outside class or inline style: the type check fails on either', () => {
      const closed = [
        // @ts-expect-error -- the look comes from the props and the `--icon-button-*` properties
        <IconButton key="class" className="custom" aria-label="Test action" />,
        // @ts-expect-error -- no inline style either
        <IconButton key="style" style={{}} aria-label="Test action" />,
      ];
      expect(closed).toHaveLength(2);
    });

    it('renders as Link with href and without type attribute', () => {
      render(
        <IconButton as={Link} to="/create" variant="primary" shape="circle" size="lg" aria-label="Create workout list">
          <TestIcon />
        </IconButton>,
      );

      const link = screen.getByRole('link', { name: 'Create workout list' });
      expect(link).toHaveAttribute('href', '/create');
      expect(link).not.toHaveAttribute('type');
      expect(link).toHaveClass('primary');
      expect(link).toHaveClass('circle');
      expect(link).toHaveClass('lg');
    });
  });

  describe('HTML attributes', () => {
    it('passes disabled attribute to DOM', () => {
      render(
        <IconButton disabled aria-label="Disabled action">
          <TestIcon />
        </IconButton>,
      );
      expect(screen.getByRole('button')).toBeDisabled();
    });

    it('passes title attribute to DOM', () => {
      render(
        <IconButton aria-label="Export" title="Export workout lists">
          <TestIcon />
        </IconButton>,
      );
      expect(screen.getByRole('button')).toHaveAttribute('title', 'Export workout lists');
    });

    it('passes type attribute to DOM', () => {
      const { container } = render(
        <IconButton type="submit" aria-label="Submit">
          <TestIcon />
        </IconButton>,
      );
      expect(container.querySelector('button')).toHaveAttribute('type', 'submit');
    });
  });

  describe('interactions', () => {
    it('calls onClick handler when clicked', async () => {
      const handleClick = jest.fn();
      const user = userEvent.setup();
      render(
        <IconButton aria-label="Click" onClick={handleClick}>
          <TestIcon />
        </IconButton>,
      );

      await user.click(screen.getByRole('button', { name: 'Click' }));

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('does not call onClick when disabled', async () => {
      const handleClick = jest.fn();
      const user = userEvent.setup();
      render(
        <IconButton disabled aria-label="Disabled" onClick={handleClick}>
          <TestIcon />
        </IconButton>,
      );

      await user.click(screen.getByRole('button', { name: 'Disabled' }));

      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('progress', () => {
    it('ignores a press while in flight and shows the indicator when shown', async () => {
      const handleClick = jest.fn();
      const user = userEvent.setup();
      render(
        <IconButton aria-label="Export workout lists" progress="shown" onClick={handleClick}>
          <span>icon</span>
        </IconButton>,
      );

      const button = screen.getByRole('button', { name: 'Export workout lists' });
      await user.click(button);

      expect(handleClick).not.toHaveBeenCalled();
      expect(button).toHaveAttribute('aria-busy', 'true');
      expect(button).toHaveAttribute('data-progress', 'shown');
    });
  });
});
