import type { Meta, StoryObj } from '@storybook/react';
import type { ReactElement } from 'react';
import { Row, withFrame } from 'storybook-dir/showcase';

import ButtonLink from './button-link';

const meta = {
  title: 'Shared/ButtonLink',
  component: ButtonLink,
  args: { href: '#there', children: 'Sign in' },
  decorators: [withFrame],
} satisfies Meta<typeof ButtonLink>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Both variants in every size, the same footprint as the button. */
export const Default: Story = {
  render: (args): ReactElement => (
    <Row>
      <ButtonLink {...args} size="sm" />
      <ButtonLink {...args} />
      <ButtonLink {...args} size="lg" />
      <ButtonLink {...args} variant="secondary" size="sm" />
      <ButtonLink {...args} variant="secondary" />
      <ButtonLink {...args} variant="secondary" size="lg" />
    </Row>
  ),
};

/** Under the pointer: the surface of a hovered button. */
export const Hovered: Story = { ...Default, parameters: { pseudo: { hover: true } } };
