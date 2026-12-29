import { FC } from 'react';

import { useAcceptDocumentsMutation, useCurrentUserQuery } from '@entities/session';
import { useLogout } from '@features/logout';

import DocumentReconsentGateLogicLayer from './document-reconsent-gate-logic-layer';

/**
 * The gate a signed-in user cannot dismiss while documents await acceptance (session/reconsent-gate); nothing
 * when acceptance is up to date.
 */
const DocumentReconsentGateDataLayer: FC = () => {
  const { data: user } = useCurrentUserQuery(true);
  const acceptMutation = useAcceptDocumentsMutation();
  const { logout, leave } = useLogout();

  return (
    <DocumentReconsentGateLogicLayer
      open={Boolean(user?.documentsPendingAcceptance)}
      isError={acceptMutation.isError}
      onAccept={async (): Promise<void> => {
        await acceptMutation.mutateAsync();
      }}
      onLogout={logout}
      onLeave={leave}
    />
  );
};

export default DocumentReconsentGateDataLayer;
