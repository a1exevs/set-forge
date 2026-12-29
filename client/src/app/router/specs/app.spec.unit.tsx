import { screen } from '@testing-library/react';

import { createTestQueryClient, createTestRouter, renderApp } from './test-utils';

describe('App', () => {
  describe('Routing', () => {
    it('renders HomePage at / with expected content', async () => {
      const queryClient = createTestQueryClient();
      const testRouter = createTestRouter('/lists', queryClient);
      renderApp(testRouter, queryClient);

      const wordmark = await screen.findByText('Workout lists');
      expect(wordmark).toBeInTheDocument();

      const createLink = screen.getByRole('link', { name: /Create workout list/i });
      expect(createLink).toBeInTheDocument();
    });

    it('renders CreateWorkoutPage at /create with expected content', async () => {
      const queryClient = createTestQueryClient();
      const testRouter = createTestRouter('/create', queryClient);
      renderApp(testRouter, queryClient);

      const heading = await screen.findByText('New Workout List');
      expect(heading).toBeInTheDocument();
    });

    it('renders WorkoutModePage at /workout/:id', async () => {
      const queryClient = createTestQueryClient();
      const testRouter = createTestRouter('/workout/non-existent-id', queryClient);
      renderApp(testRouter, queryClient);

      const notFoundHeading = await screen.findByText('Workout list not found');
      expect(notFoundHeading).toBeInTheDocument();
    });

    it('renders EditWorkoutPage at /edit/:id with NotFoundMessage when id does not exist', async () => {
      const queryClient = createTestQueryClient();
      const testRouter = createTestRouter('/edit/non-existent-id', queryClient);
      renderApp(testRouter, queryClient);

      const notFoundHeading = await screen.findByText('Workout list not found');
      expect(notFoundHeading).toBeInTheDocument();
    });

    it('renders RecapPage at /recap, closed outside its window', async () => {
      jest.useFakeTimers({ advanceTimers: true, now: new Date('2026-06-01T12:00:00') });
      try {
        const queryClient = createTestQueryClient();
        const testRouter = createTestRouter('/recap', queryClient);
        renderApp(testRouter, queryClient);

        expect(await screen.findByText('The recap is still in the forge')).toBeInTheDocument();
      } finally {
        jest.useRealTimers();
      }
    });
  });
});
