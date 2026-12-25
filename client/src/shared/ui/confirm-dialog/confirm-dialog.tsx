import { Button } from '@set-forge/ui';
import { Dialog } from '@set-forge/ui';
import type { FC, ReactNode } from 'react';

import type { Progress } from '@shared/lib';

import classes from './confirm-dialog.module.css';

type Props = {
  open: boolean;
  title: ReactNode;
  description?: ReactNode;
  confirmationText: string;
  cancellationText: string;
  alternateText?: string;
  isAlternateDestructive: boolean;
  hideCancelButton: boolean;
  confirmProgress: Progress;
  alternateProgress: Progress;
  cancelProgress: Progress;
  onConfirm: () => void;
  onAlternate: () => void;
  onCancel: () => void;
  onClose: () => void;
  ariaLabel: string;
};

const ConfirmDialog: FC<Props> = ({
  open,
  title,
  description,
  confirmationText,
  cancellationText,
  alternateText,
  isAlternateDestructive,
  hideCancelButton,
  confirmProgress,
  alternateProgress,
  cancelProgress,
  onConfirm,
  onAlternate,
  onCancel,
  onClose,
  ariaLabel,
}) => {
  if (!open) {
    return null;
  }

  const hasAlternate = alternateText != null && alternateText.length > 0;

  const cancel = !hideCancelButton && (
    <Button variant="secondary" progress={cancelProgress} onClick={onCancel}>
      {cancellationText}
    </Button>
  );
  const confirm = (
    <Button variant="primary" progress={confirmProgress} onClick={onConfirm}>
      {confirmationText}
    </Button>
  );

  return (
    <Dialog open={open} onClose={onClose} disableAnimation={true} ariaLabel={ariaLabel}>
      <div className={classes.container}>
        <h2 className={classes.title}>{title}</h2>
        {description != null && <p className={classes.description}>{description}</p>}
        <div
          className={`${classes.buttons} ${hideCancelButton && !hasAlternate ? classes.singleButton : ''} ${hasAlternate ? classes.multiButton : ''}`}
        >
          {hasAlternate ? (
            <>
              {confirm}
              <div className={isAlternateDestructive ? classes.destructive : undefined}>
                <Button variant="secondary" fullWidth progress={alternateProgress} onClick={onAlternate}>
                  {alternateText}
                </Button>
              </div>
              {cancel}
            </>
          ) : (
            <>
              {cancel}
              {confirm}
            </>
          )}
        </div>
      </div>
    </Dialog>
  );
};

export default ConfirmDialog;
