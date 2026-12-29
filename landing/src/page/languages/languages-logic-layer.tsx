'use client';

import type { Language } from '@set-forge/ui/lib';
import { type FC, useEffect, useRef } from 'react';

import Languages from './languages';
import type { SitePath } from '../../config/site';

type Props = {
  language: Language;
  label: string;
  /** The page the links stay on. */
  path?: SitePath;
};

/** Closes the open list as any other: by Escape, by a press or a focus outside, on leaving the page. */
const LanguagesLogicLayer: FC<Props> = ({ language, label, path }) => {
  const listRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = (): void => {
      if (listRef.current) {
        listRef.current.open = false;
      }
    };
    const closeFromOutside = ({ target }: Event): void => {
      if (target instanceof Node && !listRef.current?.contains(target)) {
        close();
      }
    };
    const closeByEscape = ({ key }: KeyboardEvent): void => {
      if (key !== 'Escape' || !listRef.current?.open) {
        return;
      }
      close();
      listRef.current.querySelector('summary')?.focus();
    };

    document.addEventListener('pointerdown', closeFromOutside);
    document.addEventListener('focusin', closeFromOutside);
    document.addEventListener('keydown', closeByEscape);
    // The page kept by the browser for "Back" comes back with the list closed
    addEventListener('pagehide', close);
    return (): void => {
      document.removeEventListener('pointerdown', closeFromOutside);
      document.removeEventListener('focusin', closeFromOutside);
      document.removeEventListener('keydown', closeByEscape);
      removeEventListener('pagehide', close);
    };
  }, []);

  return <Languages language={language} label={label} path={path} listRef={listRef} />;
};

export default LanguagesLogicLayer;
