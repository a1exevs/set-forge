import type { Meta } from '@storybook/react';
import type { JSX } from 'react';

import { mockWorkoutList } from 'storybook-dir/fixtures/workout-lists';
import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';
import { renderWithPageRouter } from 'storybook-dir/render-with-page-router';

import { WorkoutListFormSkeleton } from '@widgets/workout-list-form';

import EditWorkoutPageLogicLayer from './edit-workout-page-logic-layer';

const editWithDataProps = {
  id: mockWorkoutList.id,
  workout: mockWorkoutList,
  activeSessionId: null,
  updateWorkoutList: async (): Promise<void> => undefined,
  resyncSession: async (): Promise<void> => undefined,
};

const editNotFoundProps = {
  id: 'non-existent-id',
  workout: null,
  activeSessionId: null,
  updateWorkoutList: async (): Promise<void> => undefined,
  resyncSession: async (): Promise<void> => undefined,
};

const renderEditWithData = (): ReturnType<typeof renderWithPageRouter> =>
  renderWithPageRouter({
    initialEntries: [`/edit/${mockWorkoutList.id}`],
    component: (): JSX.Element => <EditWorkoutPageLogicLayer {...editWithDataProps} />,
  });

const renderEditNotFound = (): ReturnType<typeof renderWithPageRouter> =>
  renderWithPageRouter({
    initialEntries: ['/edit/non-existent-id'],
    component: (): JSX.Element => <EditWorkoutPageLogicLayer {...editNotFoundProps} />,
  });

const meta = {
  title: 'Pages/EditWorkoutPage',
  component: EditWorkoutPageLogicLayer,
} satisfies Meta<typeof EditWorkoutPageLogicLayer>;

export default meta;

export const EditWithDataDesktop4k = buildDesktop4KStoryObj<typeof meta>({ render: renderEditWithData });
export const EditWithDataDesktop = buildDesktopStoryObj<typeof meta>({ render: renderEditWithData });
export const EditWithDataTablet = buildTabletStoryObj<typeof meta>({ render: renderEditWithData });
export const EditWithDataMobile = buildMobileStoryObj<typeof meta>({ render: renderEditWithData });

export const EditNotFoundDesktop4k = buildDesktop4KStoryObj<typeof meta>({ render: renderEditNotFound });
export const EditNotFoundDesktop = buildDesktopStoryObj<typeof meta>({ render: renderEditNotFound });
export const EditNotFoundTablet = buildTabletStoryObj<typeof meta>({ render: renderEditNotFound });
export const EditNotFoundMobile = buildMobileStoryObj<typeof meta>({ render: renderEditNotFound });

const renderEditLoading = (): ReturnType<typeof renderWithPageRouter> =>
  renderWithPageRouter({
    initialEntries: [`/edit/${mockWorkoutList.id}`],
    // The skeleton itself: the page shows it after a delay, and a story never waits on a timer.
    component: (): JSX.Element => <WorkoutListFormSkeleton />,
  });

/** The list is still loading: the form as a skeleton. */
export const EditLoadingMobile = buildMobileStoryObj<typeof meta>({ render: renderEditLoading });
