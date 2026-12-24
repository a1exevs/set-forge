import { THEME_STORAGE_KEY } from '@set-forge/ui/lib';
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { createSelectors } from '../create-selectors';
import type { Theme, ThemeState } from './theme';

const applyThemeToDocument = (theme: Theme): void => {
  document.documentElement.setAttribute('data-theme', theme);
};

const useThemeStoreBase = create<ThemeState>()(
  devtools(
    immer(
      persist(
        set => ({
          theme: 'dark',

          setTheme: theme => {
            set({ theme });
            applyThemeToDocument(theme);
          },

          toggleTheme: () => {
            set(state => {
              const newTheme: Theme = state.theme === 'dark' ? 'light' : 'dark';
              applyThemeToDocument(newTheme);
              return { theme: newTheme };
            });
          },
        }),
        {
          name: THEME_STORAGE_KEY,
          onRehydrateStorage: () => state => {
            if (state) {
              applyThemeToDocument(state.theme);
            }
          },
        },
      ),
    ),
    { name: 'ThemeStore' },
  ),
);

export const useThemeStore = createSelectors(useThemeStoreBase);
