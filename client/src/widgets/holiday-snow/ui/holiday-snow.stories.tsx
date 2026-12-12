import type { Meta, StoryObj } from '@storybook/react';
import type { ReactElement } from 'react';

import { renderWithRouter } from 'storybook-dir/render-with-router';

import HolidaySnow from './holiday-snow-logic-layer';

const IN_WINDOW = new Date(2026, 11, 20, 12, 0);
const OUTSIDE = new Date(2026, 11, 4, 12, 0);

const renderSnow = (initialEntry: string, now: Date): ReactElement =>
  renderWithRouter({
    initialEntry,
    paths: ['/', '/recap'],
    component: (): ReactElement => <HolidaySnow signedIn now={now} />,
  });

const meta = {
  title: 'Widgets/HolidaySnow',
  component: HolidaySnow,
  args: { signedIn: true, now: IN_WINDOW },
  parameters: {
    layout: 'fullscreen',
    // The flakes are random and move: no snapshot can hold them still
    chromatic: { disableSnapshot: true },
    docs: {
      description: {
        component:
          'Snow behind the signed-in screens during the recap window; none on the recap, the sign-in forms and the ' +
          'legal pages, and none under reduced motion.',
      },
    },
  },
} satisfies Meta<typeof HolidaySnow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Home in the window: it snows. */
export const InWindow: Story = { render: (): ReactElement => renderSnow('/', IN_WINDOW) };

/** Home outside the window: no snow. */
export const OutsideWindow: Story = { render: (): ReactElement => renderSnow('/', OUTSIDE) };

/** The recap has its own forge: no snow there. */
export const OnRecap: Story = { render: (): ReactElement => renderSnow('/recap', IN_WINDOW) };
