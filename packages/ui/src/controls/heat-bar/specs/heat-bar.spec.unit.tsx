import { render } from '@testing-library/react';

import HeatBar from '../heat-bar';

const metalOf = (progress: number): Element | null | undefined =>
  render(<HeatBar progress={progress} />).container.firstElementChild?.firstElementChild;

describe('HeatBar', () => {
  it('cools down only when everything is done', () => {
    expect(metalOf(99)).not.toHaveClass('cooled');
    expect(metalOf(100)).toHaveClass('cooled');
  });

  it('cools down when the work is over before its end', () => {
    const { container } = render(<HeatBar progress={40} isOver />);

    expect(container.firstElementChild?.firstElementChild).toHaveClass('cooled');
  });
});
