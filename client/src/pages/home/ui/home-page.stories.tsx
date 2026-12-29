import type { Meta } from '@storybook/react';
import { fn } from '@storybook/test';
import { createRef, JSX } from 'react';

import { mockWorkoutLists } from 'storybook-dir/fixtures/workout-lists';
import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';
import { renderWithPageRouter } from 'storybook-dir/render-with-page-router';
import { withTranslate } from 'storybook-dir/with-translate';

import type { WorkoutListsExportFile } from '@entities/workout-list';
import { formatDate } from '@shared/lib';

import HomePagePresentation from './home-page';
import HomePageLogicLayer from './home-page-logic-layer';

const HomePage = withTranslate(HomePagePresentation);

type RecapState = { recapYear: number | null; recapAvailable: boolean; workoutLists?: typeof mockWorkoutLists };

const NO_RECAP: RecapState = { recapYear: null, recapAvailable: false };

const renderHomePage =
  ({ recapYear, recapAvailable, workoutLists = mockWorkoutLists }: RecapState = NO_RECAP) =>
  (): ReturnType<typeof renderWithPageRouter> =>
    renderWithPageRouter({
      initialEntries: ['/lists'],
      component: (): JSX.Element => (
        <HomePageLogicLayer
          workoutLists={workoutLists}
          isLoading={false}
          deleteWorkoutList={async (): Promise<void> => undefined}
          clearWorkoutSessionCachesForDeletedList={(): void => undefined}
          exportAllWorkoutLists={async (): Promise<WorkoutListsExportFile> => ({
            formatVersion: 1,
            app: 'set-forge',
            exportedAt: new Date().toISOString(),
            workoutLists: [],
          })}
          importWorkoutLists={async (): Promise<void> => undefined}
          onEdit={fn()}
          formatDate={formatDate}
          recapYear={recapYear}
          recapAvailable={recapAvailable}
          dismissedRecapYear={null}
          dismissRecap={fn()}
        />
      ),
    });

const meta = {
  title: 'Pages/HomePage',
  component: HomePageLogicLayer,
} satisfies Meta<typeof HomePageLogicLayer>;

export default meta;

export const Desktop4k = buildDesktop4KStoryObj<typeof meta>({ render: renderHomePage() });
export const Desktop = buildDesktopStoryObj<typeof meta>({ render: renderHomePage() });
export const Tablet = buildTabletStoryObj<typeof meta>({ render: renderHomePage() });
export const Mobile = buildMobileStoryObj<typeof meta>({ render: renderHomePage() });

const renderHomePageLoading = (): ReturnType<typeof renderWithPageRouter> =>
  renderWithPageRouter({
    initialEntries: ['/lists'],
    component: (): JSX.Element => (
      <HomePage
        swipeRef={createRef<HTMLDivElement>()}
        workoutLists={[]}
        loadingPhase="skeleton"
        exportProgress="idle"
        onEdit={fn()}
        onDelete={fn()}
        onExport={fn()}
        onImportClick={fn()}
        onImportFile={fn()}
        importInputRef={createRef<HTMLInputElement>()}
        mainRef={createRef<HTMLElement>()}
        formatDate={(iso: string): string => formatDate(iso, 'en')}
        recapBanner={null}
        onDismissRecap={fn()}
      />
    ),
  });

/** The lists are still loading: the header is real, the cards are a skeleton. */
export const LoadingMobile = buildMobileStoryObj<typeof meta>({ render: renderHomePageLoading });

/** No lists yet: the empty message in place of the cards. */
export const EmptyMobile = buildMobileStoryObj<typeof meta>({
  render: renderHomePage({ ...NO_RECAP, workoutLists: [] }),
});

const RECAP_READY: RecapState = { recapYear: 2026, recapAvailable: true };

/** In the recap window with a year to sum up: the forge banner above the lists. */
export const RecapBannerMobile = buildMobileStoryObj<typeof meta>({ render: renderHomePage(RECAP_READY) });

/** The banner by day. */
export const RecapBannerLightMobile = {
  ...buildMobileStoryObj<typeof meta>({ render: renderHomePage(RECAP_READY) }),
  globals: { theme: 'light' },
};

/** The banner on a wide screen. */
export const RecapBannerDesktop = buildDesktopStoryObj<typeof meta>({ render: renderHomePage(RECAP_READY) });
