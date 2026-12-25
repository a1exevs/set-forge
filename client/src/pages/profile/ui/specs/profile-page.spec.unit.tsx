import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, JSX, type ReactNode } from 'react';

import { t } from 'tests/common/translate';

import ProfilePage from '../profile-page';

jest.mock('@tanstack/react-router', () => ({
  useRouterState: ({ select }: { select: (state: { location: { pathname: string } }) => string }) =>
    select({ location: { pathname: '/profile' } }),
  // Only the attributes the real link renders for an IconButton (its link snapshot has no `type`).
  Link: ({
    to,
    children,
    'aria-label': ariaLabel,
    title,
    className,
  }: Record<string, string> & { children: ReactNode }) => (
    <a href={to} aria-label={ariaLabel} title={title} className={className}>
      {children}
    </a>
  ),
}));

jest.mock('@widgets/main-tabs-bar', () => ({
  MainTabsBar: (): JSX.Element => <nav data-testid="main-tabs-bar" />,
}));

jest.mock('@widgets/legal-footer', () => ({
  LegalFooter: (): JSX.Element => <footer data-testid="legal-footer" />,
}));

const noop = (): void => undefined;
const asyncNoop = (): Promise<void> => Promise.resolve();

describe('ProfilePage', () => {
  it('renders account info, logout and delete-account buttons', () => {
    render(
      <ProfilePage
        t={t}
        swipeRef={createRef<HTMLDivElement>()}
        email="jane@example.com"
        avatarLetter="J"
        logoutProgress="idle"
        deleteAccountProgress="idle"
        recapRow={null}
        onLogout={noop}
        onDeleteAccount={asyncNoop}
      />,
    );

    expect(screen.getByText('Profile')).toBeInTheDocument();
    expect(screen.getByText('J')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Home' })).toHaveAttribute('href', '/lists');
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete account' })).toBeInTheDocument();
    expect(screen.getByTestId('main-tabs-bar')).toBeInTheDocument();
  });

  it('opens Settings from the header', () => {
    render(
      <ProfilePage
        t={t}
        swipeRef={createRef<HTMLDivElement>()}
        email="jane@example.com"
        avatarLetter="J"
        logoutProgress="idle"
        deleteAccountProgress="idle"
        recapRow={null}
        onLogout={noop}
        onDeleteAccount={asyncNoop}
      />,
    );

    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/settings');
  });

  it('calls onLogout when button clicked', async () => {
    const onLogout = jest.fn();
    const user = userEvent.setup();

    render(
      <ProfilePage
        t={t}
        swipeRef={createRef<HTMLDivElement>()}
        email="jane@example.com"
        avatarLetter="J"
        logoutProgress="idle"
        deleteAccountProgress="idle"
        recapRow={null}
        onLogout={onLogout}
        onDeleteAccount={asyncNoop}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Log out' }));

    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it('calls onDeleteAccount when delete button clicked', async () => {
    const onDeleteAccount = jest.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(
      <ProfilePage
        t={t}
        swipeRef={createRef<HTMLDivElement>()}
        email="jane@example.com"
        avatarLetter="J"
        logoutProgress="idle"
        deleteAccountProgress="idle"
        recapRow={null}
        onLogout={noop}
        onDeleteAccount={onDeleteAccount}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Delete account' }));

    expect(onDeleteAccount).toHaveBeenCalledTimes(1);
  });

  it('shows the logout progress and locks Delete account while logging out', () => {
    render(
      <ProfilePage
        t={t}
        swipeRef={createRef<HTMLDivElement>()}
        email="jane@example.com"
        avatarLetter="J"
        logoutProgress="shown"
        deleteAccountProgress="locked"
        recapRow={null}
        onLogout={noop}
        onDeleteAccount={asyncNoop}
      />,
    );

    expect(screen.getByRole('button', { name: /Log out/ })).toHaveAttribute('data-progress', 'shown');
    expect(screen.getByRole('button', { name: 'Delete account' })).toHaveAttribute('aria-disabled', 'true');
  });
});
