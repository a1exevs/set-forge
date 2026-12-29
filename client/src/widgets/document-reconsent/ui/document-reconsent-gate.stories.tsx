import type { Meta } from '@storybook/react';
import type { ReactElement } from 'react';

import {
  buildDesktop4KStoryObj,
  buildDesktopStoryObj,
  buildMobileStoryObj,
  buildTabletStoryObj,
} from 'storybook-dir/helpers';
import { withLocalization } from 'storybook-dir/with-translate';

import DocumentReconsentGatePresentation from './document-reconsent-gate';

const DocumentReconsentGate = withLocalization(DocumentReconsentGatePresentation);

const meta = {
  title: 'Widgets/DocumentReconsentGate',
  component: DocumentReconsentGate,
} satisfies Meta<typeof DocumentReconsentGate>;

export default meta;

const renderGate = (): ReactElement => (
  <DocumentReconsentGate
    open
    busy={false}
    isError={false}
    consent={false}
    termsAccepted={false}
    acceptProgress="idle"
    logoutProgress="idle"
    onConsentChange={(): void => undefined}
    onTermsChange={(): void => undefined}
    onAccept={(): void => undefined}
    onLogout={(): void => undefined}
  />
);

export const Desktop4k = buildDesktop4KStoryObj<typeof meta>({ render: renderGate });
export const Desktop = buildDesktopStoryObj<typeof meta>({ render: renderGate });
export const Tablet = buildTabletStoryObj<typeof meta>({ render: renderGate });
export const Mobile = buildMobileStoryObj<typeof meta>({ render: renderGate });
