import { render } from '@testing-library/react';

import { t } from 'tests/common/translate';

import type { YearRecap } from '@entities/workout-session';
import type { LoadingPhase } from '@shared/lib';

import { buildRecapSlides } from '../../model/recap-slides';
import RecapPage from '../recap-page';

const STARTER: YearRecap = { year: 2026, version: 'starter', workouts: 2, details: null };

const renderPage = (
  year: number | null,
  recap: YearRecap | null,
  loadingPhase: LoadingPhase = 'content',
): ReturnType<typeof render> =>
  render(
    <RecapPage
      t={t}
      language="en"
      year={year}
      loadingPhase={loadingPhase}
      isError={false}
      recap={recap}
      slides={recap ? buildRecapSlides(recap) : []}
      summary={null}
      numbers={null}
      charts={null}
      positionLabel={(current: number, total: number): string => `Slide ${current} of ${total}`}
      onClose={(): void => undefined}
    />,
  );

// The sparks draw on a canvas, which jsdom has not; their own spec covers them
jest.mock('../recap-sparks-logic-layer', () => (): null => null);

describe('RecapPage', () => {
  it('matches snapshot outside the window', () => {
    expect(renderPage(null, null).container).toMatchSnapshot();
  });

  it('matches snapshot while loading', () => {
    expect(renderPage(2026, null, 'skeleton').container).toMatchSnapshot();
  });

  it('matches snapshot on the cover of the starter version', () => {
    expect(renderPage(2026, STARTER).container).toMatchSnapshot();
  });
});
