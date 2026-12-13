import { render } from '@testing-library/react';

import StoryPlayer from '../story-player-logic-layer';

describe('StoryPlayer', () => {
  it('matches snapshot on the first of two slides', () => {
    const { container } = render(
      <StoryPlayer
        label="Year recap"
        closeLabel="Close"
        previousLabel="Previous"
        nextLabel="Next"
        positionLabel={(current: number, total: number): string => `Slide ${current} of ${total}`}
        onClose={(): void => undefined}
      >
        <p>First</p>
        <p>Second</p>
      </StoryPlayer>,
    );
    expect(container).toMatchSnapshot();
  });
});
