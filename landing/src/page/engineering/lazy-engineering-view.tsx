'use client';

import dynamic from 'next/dynamic';

/** In the HTML from the build, its script comes after the page. */
export const LazyEngineeringView = dynamic(() => import('./engineering-view-logic-layer'));
