import { createFileRoute } from '@tanstack/react-router';

import { RecapPage } from '@pages/recap';

export const Route = createFileRoute('/recap')({
  component: RecapPage,
});
