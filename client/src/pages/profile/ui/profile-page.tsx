import { Link } from '@tanstack/react-router';
import { ChevronRight, Settings } from 'lucide-react';
import { FC, RefObject } from 'react';

import type { Progress, Translate } from '@shared/lib';
import { BrandWordmark, Button, ForgeAnvil, IconButton, UserAvatar } from '@shared/ui';
import { LegalFooter } from '@widgets/legal-footer';
import { MainTabsBar } from '@widgets/main-tabs-bar';

import classes from './profile-page.module.scss';

type Props = {
  t: Translate;
  swipeRef: RefObject<HTMLDivElement>;
  email: string;
  avatarLetter: string;
  logoutProgress: Progress;
  deleteAccountProgress: Progress;
  onLogout: () => void | Promise<void>;
  onDeleteAccount: () => void | Promise<void>;
  /** The ready recap's row: its year and whether it unfolds; `null` when there is none to show. */
  recapRow: { year: number; animate: boolean } | null;
};

const ProfilePage: FC<Props> = ({
  t,
  swipeRef,
  email,
  avatarLetter,
  logoutProgress,
  deleteAccountProgress,
  onLogout,
  onDeleteAccount,
  recapRow,
}) => {
  return (
    <div ref={swipeRef} className={classes.container}>
      <header className={classes.header}>
        <div className={classes.headerTop}>
          <BrandWordmark title={t('profile.title')} />
          <IconButton as={Link} to="/settings" aria-label={t('profile.openSettings')} title={t('profile.openSettings')}>
            <Settings size={20} strokeWidth={1.75} aria-hidden />
          </IconButton>
        </div>
      </header>

      <main className={classes.main}>
        {recapRow && (
          <div className={classes.recapReveal} data-animate={recapRow.animate || undefined}>
            <Link to="/recap" className={classes.recapRow}>
              <ForgeAnvil className={classes.recapAnvil} />
              <span className={classes.recapLabel}>{t('profile.recap', { year: recapRow.year })}</span>
              <ChevronRight size={18} strokeWidth={1.75} aria-hidden />
            </Link>
          </div>
        )}
        <div className={classes.account}>
          <UserAvatar letter={avatarLetter} />
          <p className={classes.email}>{email}</p>
          <Button
            variant="secondary"
            progress={logoutProgress}
            onClick={(): void => void onLogout()}
            className={classes.logoutButton}
          >
            {t('common.logOut')}
          </Button>
        </div>

        <div className={classes.dangerZone}>
          <p className={classes.dangerHint}>{t('profile.deleteAccountHint')}</p>
          <Button
            variant="danger"
            progress={deleteAccountProgress}
            onClick={(): void => void onDeleteAccount()}
            className={classes.deleteButton}
          >
            {t('profile.deleteAccount')}
          </Button>
        </div>

        <LegalFooter className={classes.legal} />
      </main>

      <MainTabsBar />
    </div>
  );
};

export default ProfilePage;
