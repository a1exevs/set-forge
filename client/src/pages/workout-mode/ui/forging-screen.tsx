import { Link } from '@tanstack/react-router';
import type { FC, KeyboardEvent, RefObject } from 'react';

import {
  type ForgedItem,
  ForgedItemPicture,
  forgedItemTitle,
  metalLabel,
  StampPicture,
  stampWords,
} from '@entities/forged-item';
import { HISTORY_PATH } from '@shared/config';
import type { Translate } from '@shared/lib';
import { Button, ButtonLink, Dialog } from '@shared/ui';

import classes from './forging-screen.module.css';
import { FORGING_PHASES, type ForgingStep } from '../config/forging';

type Props = {
  t: Translate;
  forged: ForgedItem;
  /** The sets, the weight and the time of the workout. */
  totalsText: string;
  step: ForgingStep;
  /** The last strike has fallen: the result is shown. */
  isOver: boolean;
  /** The id of the lines under the title: read with it. */
  detailsId: string;
  sceneRef: RefObject<HTMLDivElement | null>;
  itemRef: RefObject<HTMLDivElement | null>;
  stampRef: RefObject<HTMLDivElement | null>;
  titleRef: RefObject<HTMLHeadingElement | null>;
  /** A touch or a key while the item is forged. */
  onSkip: () => void;
  /** Escape or a press beside the screen. */
  onDismiss: () => void;
  onClose: () => void;
};

/** The end of a workout: its item is forged, stamped and shown with what was done. */
const ForgingScreen: FC<Props> = ({
  t,
  forged,
  totalsText,
  step,
  isOver,
  detailsId,
  sceneRef,
  itemRef,
  stampRef,
  titleRef,
  onSkip,
  onDismiss,
  onClose,
}) => {
  const { item, metal, stage, stamp } = forged;
  const isStruck = step !== 'ingot' && step !== 'done';

  return (
    <Dialog
      open
      onClose={onDismiss}
      initialFocus={step === 'done' ? titleRef : sceneRef}
      ariaLabel={t('workoutMode.completed')}
    >
      <div
        ref={sceneRef}
        className={classes.screen}
        tabIndex={-1}
        // Not on press: the result would come under the finger, and the same tap would press its button
        onClick={onSkip}
        onKeyDown={({ key, repeat }: KeyboardEvent): void => {
          // Escape comes through the dialog; a key still held from the last set skips nothing
          if (key !== 'Escape' && !repeat) {
            onSkip();
          }
        }}
      >
        {/* A new key on every strike starts its shake and flash over */}
        {isStruck && (
          <div
            key={step}
            className={`${classes.flash} ${step === 'forged' || step === 'stamped' ? classes.bright : ''}`}
          />
        )}
        <div className={`${classes.scene} ${isStruck ? classes[step] : ''}`}>
          <div ref={itemRef} className={classes.item}>
            <ForgedItemPicture item={item} metal={metal} stage={stage} phase={FORGING_PHASES[step]} />
          </div>
          {stamp && (
            <div ref={stampRef} className={classes.stampPlace}>
              {isOver && (
                <div className={step === 'stamped' ? classes.stamp : ''}>
                  <StampPicture t={t} stamp={stamp} metal={metal} isCooling={step === 'stamped'} />
                </div>
              )}
            </div>
          )}
        </div>
        <div
          className={`${classes.result} ${isOver ? classes.shown : ''} ${isOver && step !== 'done' ? classes.rising : ''}`}
        >
          <h2 ref={titleRef} className={classes.title} tabIndex={-1} aria-describedby={detailsId}>
            {forgedItemTitle(forged, t)}
          </h2>
          <div id={detailsId}>
            <p className={classes.line}>{metalLabel(metal, t)}</p>
            {stamp && <p className={classes.hiddenWords}>{stampWords(stamp, t)}</p>}
            <p className={classes.line}>{totalsText}</p>
          </div>
          <div className={classes.actions}>
            <ButtonLink as={Link} to={HISTORY_PATH} size="lg" fullWidth>
              {t('workoutMode.toHistory')}
            </ButtonLink>
            <Button variant="secondary" size="lg" fullWidth onClick={onClose}>
              {t('workoutMode.forged.close')}
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default ForgingScreen;
