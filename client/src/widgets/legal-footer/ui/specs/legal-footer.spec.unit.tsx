import { render, screen } from '@testing-library/react';

import { t } from 'tests/common/translate';

import LegalFooter from '../legal-footer';

describe('LegalFooter', () => {
  it('links to the documents of the public site in the chosen language', () => {
    render(<LegalFooter t={t} language="ru" />);

    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/ru/privacy');
    expect(screen.getByRole('link', { name: 'Terms of Use' })).toHaveAttribute('href', '/ru/terms');
  });

  it('merges a page-provided className for outer spacing', () => {
    const { container } = render(<LegalFooter t={t} language="en" className="page-spacing" />);

    expect(container.querySelector('footer')).toHaveClass('page-spacing');
  });
});
