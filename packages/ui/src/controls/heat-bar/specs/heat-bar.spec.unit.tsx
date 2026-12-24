import { render } from '@testing-library/react';

import HeatBar from '../heat-bar';

const metalOf = (progress: number): Element | null | undefined =>
  render(<HeatBar progress={progress} />).container.firstElementChild?.firstElementChild;

describe('HeatBar', () => {
  it('cools down only when everything is done', () => {
    expect(metalOf(99)).not.toHaveClass('cooled');
    expect(metalOf(100)).toHaveClass('cooled');
  });
});
