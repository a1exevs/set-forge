import type { Meta } from '@storybook/react';
import type { ReactElement } from 'react';

import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';

import LegalFooter from './legal-footer-logic-layer';

const meta = {
  title: 'Widgets/LegalFooter',
  component: LegalFooter,
} satisfies Meta<typeof LegalFooter>;

export default meta;

const renderLegalFooter = (): ReactElement => <LegalFooter />;

/** The privacy and terms links at 4K. */
export const Desktop4k = buildDesktop4KStoryObj<typeof meta>({ render: renderLegalFooter });
/** On a desktop screen. */
export const Desktop = buildDesktopStoryObj<typeof meta>({ render: renderLegalFooter });
/** On a tablet. */
export const Tablet = buildTabletStoryObj<typeof meta>({ render: renderLegalFooter });
/** On a phone, above the tabs bar. */
export const Mobile = buildMobileStoryObj<typeof meta>({ render: renderLegalFooter });
