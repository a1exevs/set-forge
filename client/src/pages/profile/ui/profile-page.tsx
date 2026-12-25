import { Link } from '@tanstack/react-router';
import { ChevronRight, Settings } from 'lucide-react';
import { FC, RefObject } from 'react';

import type { Progress, Translate } from '@shared/lib';
import { BrandWordmark, Button, ForgeAnvil, IconButton, UserAvatar } from '@shared/ui';
import { LegalFooter } from '@widgets/legal-footer';
import { MainTabsBar } from '@widgets/main-tabs-bar';

import classes from './profile-page.module.css';

type Props = {
  t: Translate;
  swipeRef: RefObject<HTMLDivElement | null>;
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
          <BrandWordmark title={t('profile.title')} home={{ as: Link, to: '/lists', label: t('common.backToHome') }} />
          <IconButton as={Link} to="/settings" aria-label={t('profile.openSettings')} title={t('profile.openSettings')}>
            <Settings size={20} strokeWidth={1.75} aria-hidden />
          </IconButton>
        </div>
      </header>

      <main className={classes.main}>
        {recapRow && (
          <div className={classes.recapReveal} data-animate={recapRow.animate || undefined}>
            <Link to="/recap" className={classes.recapRow}>
              <span className={classes.recapAnvil}>
                <ForgeAnvil />
              </span>
              <span className={classes.recapLabel}>{t('profile.recap', { year: recapRow.year })}</span>
              <ChevronRight size={18} strokeWidth={1.75} aria-hidden />
            </Link>
          </div>
        )}
        <div className={classes.account}>
          <UserAvatar letter={avatarLetter} />
          <p className={classes.email}>{email}</p>
          <div className={classes.action}>
            <Button variant="secondary" progress={logoutProgress} onClick={(): void => void onLogout()}>
              {t('common.logOut')}
            </Button>
          </div>
        </div>

        <div className={classes.dangerZone}>
          <p className={classes.dangerHint}>{t('profile.deleteAccountHint')}</p>
          <div className={classes.action}>
            <Button variant="danger" progress={deleteAccountProgress} onClick={(): void => void onDeleteAccount()}>
              {t('profile.deleteAccount')}
            </Button>
          </div>
        </div>

        <LegalFooter className={classes.legal} />
      </main>

      <MainTabsBar />
    </div>
  );
};

export default ProfilePage;
