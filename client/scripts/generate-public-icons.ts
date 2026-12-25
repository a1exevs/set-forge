import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import toIco from 'to-ico';

const publicDir = resolve(import.meta.dirname, '../public');

const renderPng = (svg: string, outputPath: string, width: number): void => {
  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: width } });
  writeFileSync(outputPath, resvg.render().asPng());
};

const logoSvg = readFileSync(join(publicDir, 'logo.svg'), 'utf8');
const logoInnerMatch = logoSvg.match(/<\/defs>([\s\S]*)<\/svg>/);
const defsMatch = logoSvg.match(/<defs>[\s\S]*?<\/defs>/);
if (!logoInnerMatch) {
  throw new Error('Failed to parse logo.svg');
}

const defs = defsMatch?.[0] ?? '';

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const LOGO_VIEWBOX_WIDTH = 1909;
const LOGO_CONTENT_HEIGHT = 372;
const OG_HORIZONTAL_PADDING = Math.round(LOGO_VIEWBOX_WIDTH * 0.06);
const LOGO_SCALE = (LOGO_VIEWBOX_WIDTH - OG_HORIZONTAL_PADDING * 2) / LOGO_VIEWBOX_WIDTH;
const SCALED_LOGO_HEIGHT = LOGO_CONTENT_HEIGHT * LOGO_SCALE;
const OG_VIEWBOX_HEIGHT = Math.round((LOGO_VIEWBOX_WIDTH * OG_HEIGHT) / OG_WIDTH);
const VERTICAL_PADDING = (OG_VIEWBOX_HEIGHT - SCALED_LOGO_HEIGHT) / 2;
/** The page of the app in its dark theme; no words, so one picture serves every language. */
const OG_BACKGROUND = '#111827';

const logoOgSvg = `<?xml version="1.0" encoding="utf-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${LOGO_VIEWBOX_WIDTH} ${OG_VIEWBOX_HEIGHT}">
  ${defs}
  <rect width="${LOGO_VIEWBOX_WIDTH}" height="${OG_VIEWBOX_HEIGHT}" fill="${OG_BACKGROUND}" />
  <clipPath id="cl_og">
    <rect x="0" y="0" width="${LOGO_VIEWBOX_WIDTH}" height="${LOGO_CONTENT_HEIGHT}" />
  </clipPath>
  <g transform="translate(${OG_HORIZONTAL_PADDING}, ${VERTICAL_PADDING}) scale(${LOGO_SCALE})" clip-path="url(#cl_og)">
    ${logoInnerMatch[1]}
  </g>
</svg>`;

writeFileSync(join(publicDir, 'logo-og.svg'), logoOgSvg);

const faviconSvg = readFileSync(join(publicDir, 'favicon.svg'), 'utf8');
// The sparks of the logo are dust at these sizes: the same drawing with a bigger anvil and bigger sparks
const tabSvg = readFileSync(join(publicDir, 'favicon-tab.svg'), 'utf8');

const pngTargets = [
  { svg: tabSvg, name: 'favicon-16x16.png', width: 16 },
  { svg: tabSvg, name: 'favicon-32x32.png', width: 32 },
  { svg: tabSvg, name: 'favicon-48x48.png', width: 48 },
  { svg: faviconSvg, name: 'favicon-180x180.png', width: 180 },
  { svg: faviconSvg, name: 'favicon-192x192.png', width: 192 },
  { svg: faviconSvg, name: 'favicon-512x512.png', width: 512 },
  { svg: logoOgSvg, name: 'logo-og.png', width: OG_WIDTH },
];

for (const target of pngTargets) {
  renderPng(target.svg, join(publicDir, target.name), target.width);
}

const icoSizes = ['favicon-16x16.png', 'favicon-32x32.png', 'favicon-48x48.png'];
const icoBuffers = icoSizes.map(name => readFileSync(join(publicDir, name)));
const ico = await toIco(icoBuffers);
writeFileSync(join(publicDir, 'favicon.ico'), ico);

process.stdout.write(`Generated ${pngTargets.length + 2} public icon files in ${publicDir}\n`);
