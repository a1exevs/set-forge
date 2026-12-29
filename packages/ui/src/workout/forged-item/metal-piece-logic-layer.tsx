'use client';

import { type ComponentProps, type FC, useId } from 'react';

import MetalPiece from './metal-piece';

type Props = Omit<ComponentProps<typeof MetalPiece>, 'paintId'>;

const MetalPieceLogicLayer: FC<Props> = props => {
  const paintId = useId();

  return <MetalPiece {...props} paintId={paintId} />;
};

export default MetalPieceLogicLayer;
