import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Button from '../button';

describe('Button', () => {
  describe('rendering', () => {
    it('takes no outside class or inline style: the type check fails on either', () => {
      const closed = [
        // @ts-expect-error -- the look comes from the props and the `--button-*` properties
        <Button key="class" className="custom" />,
        // @ts-expect-error -- no inline style either
        <Button key="style" style={{}} />,
      ];
      expect(closed).toHaveLength(2);
    });

    it('takes the whole width only when asked', () => {
      const { rerender } = render(<Button>Save</Button>);
      expect(screen.getByRole('button')).not.toHaveClass('fullWidth');

      rerender(<Button fullWidth>Save</Button>);
      expect(screen.getByRole('button')).toHaveClass('fullWidth');
    });

    it('renders children correctly', () => {
      render(<Button>Click me</Button>);
      expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
    });

    it('applies default variant (primary) and size (md)', () => {
      const { container } = render(<Button>Button</Button>);
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass('primary');
      expect(button).toHaveClass('md');
    });

    it('renders with primary variant', () => {
      const { container } = render(<Button variant="primary">Primary</Button>);
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass('primary');
    });

    it('renders with secondary variant', () => {
      const { container } = render(<Button variant="secondary">Secondary</Button>);
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass('secondary');
    });

    it('renders with danger variant', () => {
      const { container } = render(<Button variant="danger">Danger</Button>);
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass('danger');
    });

    it('renders with sm size', () => {
      const { container } = render(<Button size="sm">Small</Button>);
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass('sm');
    });

    it('renders with md size', () => {
      const { container } = render(<Button size="md">Medium</Button>);
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass('md');
    });

    it('renders with lg size', () => {
      const { container } = render(<Button size="lg">Large</Button>);
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass('lg');
    });
  });

  describe('HTML attributes', () => {
    it('passes disabled attribute to DOM', () => {
      render(<Button disabled>Disabled</Button>);
      expect(screen.getByRole('button')).toBeDisabled();
    });

    it('passes type attribute to DOM', () => {
      const { container } = render(<Button type="submit">Submit</Button>);
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
      expect(button).toHaveAttribute('type', 'submit');
    });

    it('passes aria-label to DOM', () => {
      render(<Button aria-label="Close dialog">×</Button>);
      expect(screen.getByRole('button', { name: 'Close dialog' })).toBeInTheDocument();
    });
  });

  describe('interactions', () => {
    it('calls onClick handler when clicked', async () => {
      const handleClick = jest.fn();
      const user = userEvent.setup();
      render(<Button onClick={handleClick}>Click</Button>);

      await user.click(screen.getByRole('button', { name: 'Click' }));

      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('progress', () => {
    it('ignores a press while its request is pending, keeping the label as the name', async () => {
      const handleClick = jest.fn();
      const user = userEvent.setup();
      render(
        <Button progress="pending" onClick={handleClick}>
          Save
        </Button>,
      );

      const button = screen.getByRole('button', { name: 'Save' });
      await user.click(button);

      expect(handleClick).not.toHaveBeenCalled();
      expect(button).toHaveAttribute('aria-busy', 'true');
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).not.toBeDisabled();
    });

    it('shows an indicator when shown and keeps its name, marked busy', () => {
      render(<Button progress="shown">Save</Button>);

      const button = screen.getByRole('button', { name: 'Save' });
      expect(button).toHaveAttribute('data-progress', 'shown');
      expect(button).toHaveAttribute('aria-busy', 'true');
    });

    it('does not submit its form while in flight', async () => {
      const handleSubmit = jest.fn((event: { preventDefault: () => void }): void => event.preventDefault());
      const user = userEvent.setup();
      render(
        <form onSubmit={handleSubmit}>
          <Button type="submit" progress="shown">
            Log in
          </Button>
        </form>,
      );

      await user.click(screen.getByRole('button', { name: /Log in/ }));

      expect(handleSubmit).not.toHaveBeenCalled();
    });

    it('ignores a press and is marked as held by another action when locked', async () => {
      const handleClick = jest.fn();
      const user = userEvent.setup();
      render(
        <Button variant="secondary" progress="locked" onClick={handleClick}>
          Cancel
        </Button>,
      );

      const button = screen.getByRole('button', { name: 'Cancel' });
      await user.click(button);

      expect(handleClick).not.toHaveBeenCalled();
      expect(button).toHaveAttribute('data-progress', 'locked');
      expect(button).toHaveAttribute('aria-disabled', 'true');
    });

    it('is a plain button when idle', async () => {
      const handleClick = jest.fn();
      const user = userEvent.setup();
      render(<Button onClick={handleClick}>Save</Button>);

      const button = screen.getByRole('button', { name: 'Save' });
      await user.click(button);

      expect(handleClick).toHaveBeenCalledTimes(1);
      expect(button).not.toHaveAttribute('aria-busy');
      expect(button).not.toHaveAttribute('data-progress');
    });
  });
});
