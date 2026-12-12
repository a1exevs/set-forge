import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { createSelectors } from '@shared/lib';

type RecapBannerState = {
  /** The recap year whose banner the user closed on this device (A-1 of #175); `null` until they do. */
  dismissedYear: number | null;
  dismiss: (year: number) => void;
};

// The year, not a flag: a banner closed in one window shows again in the next one, with nothing to clear
const useRecapBannerStoreBase = create<RecapBannerState>()(
  devtools(
    immer(
      persist(
        set => ({
          dismissedYear: null,
          dismiss: (year: number): void => {
            set({ dismissedYear: year });
          },
        }),
        { name: 'recap-banner-storage' },
      ),
    ),
    { name: 'RecapBannerStore' },
  ),
);

export const useRecapBannerStore = createSelectors(useRecapBannerStoreBase);
