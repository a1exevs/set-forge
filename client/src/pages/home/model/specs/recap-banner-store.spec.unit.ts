import { act } from '@testing-library/react';

import { useRecapBannerStore } from '../recap-banner-store';

describe('useRecapBannerStore', () => {
  beforeEach(() => {
    localStorage.clear();
    act(() => useRecapBannerStore.setState({ dismissedYear: null }));
  });

  it('remembers the year of the closed banner on the device', () => {
    act(() => useRecapBannerStore.getState().dismiss(2026));

    expect(useRecapBannerStore.getState().dismissedYear).toBe(2026);
    expect(JSON.parse(localStorage.getItem('recap-banner-storage') ?? '{}').state.dismissedYear).toBe(2026);
  });

  it('keeps one year only: closing the next window replaces the last', () => {
    act(() => useRecapBannerStore.getState().dismiss(2026));
    act(() => useRecapBannerStore.getState().dismiss(2027));

    expect(useRecapBannerStore.getState().dismissedYear).toBe(2027);
  });
});
