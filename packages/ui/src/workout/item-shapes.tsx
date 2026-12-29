import type { ReactElement } from 'react';

import type { ForgedItemId } from './forged-items';
import { Around, Tilted } from './shape-parts';

/** What an item is forged from, in the same square. */
export const INGOT_SHAPE: ReactElement = <rect x="22" y="58" width="116" height="46" rx="7" />;

/** The drawings of the items in a square of 160; what has no class is plain metal. */
export const ITEM_SHAPES: Record<ForgedItemId, ReactElement> = {
  sword: (
    <>
      <Tilted>
        <rect data-part="grip" x="74" y="114" width="12" height="38" />
        <path d="M80-22 90-4 88 108H72L70-4Z" />
        <path data-part="relief" d="M80 2V98" />
        <rect x="50" y="106" width="60" height="10" rx="4" />
        <circle cx="80" cy="158" r="9" />
      </Tilted>
    </>
  ),
  sabre: (
    <>
      <Tilted>
        <rect data-part="grip" x="72" y="114" width="12" height="40" rx="3" />
        <path d="M70 108C68 62 76 18 114-20 108 28 94 64 90 108Z" />
        <path data-part="relief" d="M80 98C80 62 86 34 100 8" />
        <path data-part="bar" strokeWidth={7} d="M58 111H96C116 122 108 152 84 157" />
        <circle cx="78" cy="157" r="7" />
      </Tilted>
    </>
  ),
  knife: (
    <>
      <Tilted>
        <path data-part="grip" d="M70 104H90L93 156Q80 168 68 156Z" />
        <path d="M68 100V22Q70-6 94-20 98 40 92 100Z" />
        <path data-part="relief" d="M77 92V26" />
        <rect x="62" y="97" width="36" height="9" rx="3" />
        <circle cx="80" cy="122" r="3" />
        <circle cx="80" cy="143" r="3" />
      </Tilted>
    </>
  ),
  axe: (
    <>
      <path data-part="grip" d="M67 12H79L83 150Q76 156 69 150Z" />
      <path d="M58 28H86C106 28 118 20 130 8 146 42 146 70 130 102 118 88 106 74 86 72H58Z" />
      <path data-part="relief" d="M122 28C131 48 131 64 122 82" />
    </>
  ),
  battleAxe: (
    <>
      <path data-part="grip" d="M75 8H85V154H75Z" />
      <path d="M70 36H90C108 36 118 24 128 12 148 44 148 72 128 102 118 88 108 76 90 74H70C52 76 42 88 32 102 12 72 12 44 32 12 42 24 52 36 70 36Z" />
      <path data-part="relief" d="M122 32C132 50 132 64 122 82M38 32C28 50 28 64 38 82" />
    </>
  ),
  spear: (
    <>
      <Tilted>
        <rect data-part="grip" x="76" y="64" width="8" height="112" />
        <path d="M80-28C102 6 102 26 88 50V78H72V50C58 26 58 6 80-28Z" />
        <path data-part="relief" d="M80-6V48" />
      </Tilted>
    </>
  ),
  trident: (
    <>
      <Tilted>
        <rect x="76" y="50" width="8" height="126" />
        <path d="M80-26 91 4H84V56H76V4H69Z" />
        <path data-part="bar" strokeWidth={8} d="M50 4V28C50 48 64 54 80 54S110 48 110 28V4" />
        <path d="M50-16 61 8H39ZM110-16 121 8H99Z" />
        <rect x="71" y="64" width="18" height="8" rx="3" />
      </Tilted>
    </>
  ),
  mace: (
    <>
      <Tilted>
        <rect x="75" y="40" width="10" height="112" />
        <rect data-part="grip" x="73" y="108" width="14" height="42" rx="3" />
        <Around count={8} x={80} y={20}>
          <path d="M80-24 90 4H70Z" />
        </Around>
        <circle cx="80" cy="20" r="24" />
        <circle data-part="relief" cx="80" cy="20" r="12" />
        <circle cx="80" cy="157" r="9" />
      </Tilted>
    </>
  ),
  shield: (
    <>
      <circle cx="80" cy="80" r="66" />
      <circle data-part="relief" cx="80" cy="80" r="54" />
      <circle data-part="relief" cx="80" cy="80" r="21" />
      <path data-part="relief" d="M80 26V59M80 101V134M26 80H59M101 80H134" />
      <Around count={8} x={80} y={80}>
        <circle data-part="hole" cx="80" cy="20" r="2.6" />
      </Around>
    </>
  ),
  helmet: (
    <>
      <path d="M80 8 86 20C112 24 126 48 126 84V138L98 150V108C98 100 90 98 87 92V126H73V92C70 98 62 100 62 108V150L34 138V84C34 48 48 24 74 20Z" />
      <path data-part="relief" d="M36 78C60 68 100 68 124 78M80 24V68" />
    </>
  ),
  hammer: (
    <>
      <path data-part="grip" d="M73 50H87L90 150Q80 157 70 150Z" />
      <path d="M34 24H50L56 30H104L110 24H126V76H110L104 70H56L50 76H34Z" />
      <path data-part="relief" d="M50 32V68M110 32V68" />
    </>
  ),
  anvil: (
    <>
      <path d="M10 46C30 50 46 50 50 36H144V56C122 58 108 66 106 82 106 98 114 108 130 112V130H38V112C54 108 62 98 62 82 60 70 32 68 10 46Z" />
      <path data-part="relief" d="M58 48H136" />
      <rect data-part="hole" x="120" y="40" width="8" height="4" />
    </>
  ),
  pickaxe: (
    <>
      <path data-part="grip" d="M73 24H87L90 150Q80 157 70 150Z" />
      <path d="M6 74C34 26 126 26 154 74 128 54 106 50 96 50V62H64V50C54 50 32 54 6 74Z" />
    </>
  ),
  horseshoe: (
    <>
      <path d="M26 148 20 134C-6 60 24 10 80 10S166 60 140 134L134 148H102L104 132C124 80 112 46 80 46S36 80 56 132L58 148Z" />
      <circle data-part="hole" cx="27" cy="88" r="4" />
      <circle data-part="hole" cx="31" cy="62" r="4" />
      <circle data-part="hole" cx="46" cy="38" r="4" />
      <circle data-part="hole" cx="133" cy="88" r="4" />
      <circle data-part="hole" cx="129" cy="62" r="4" />
      <circle data-part="hole" cx="114" cy="38" r="4" />
    </>
  ),
  anchor: (
    <>
      <circle data-part="bar" strokeWidth={8} cx="80" cy="20" r="12" />
      <path data-part="bar" strokeWidth={12} d="M80 32V142" />
      <path data-part="bar" strokeWidth={10} strokeLinecap="round" d="M50 50H110" />
      <path data-part="bar" strokeWidth={12} d="M24 98C30 130 54 143 80 143S130 130 136 98" />
      <path d="M20 74 44 106 6 110ZM140 74 154 110 116 106ZM80 156 68 138H92Z" />
    </>
  ),
  key: (
    <>
      <Tilted>
        <Around count={3} x={80} y={12}>
          <circle data-part="bar" strokeWidth={9} cx="80" cy="-6" r="13" />
        </Around>
        <rect x="74" y="26" width="12" height="136" rx="4" />
        <rect x="68" y="44" width="24" height="8" rx="3" />
        <path d="M86 118H112V130H102V138H112V152H86Z" />
      </Tilted>
    </>
  ),
  bell: (
    <>
      <circle data-part="bar" strokeWidth={7} cx="80" cy="16" r="9" />
      <circle cx="80" cy="138" r="12" />
      <path d="M80 24C110 24 112 54 114 84 116 106 126 116 138 124V132H22V124C34 116 44 106 46 84 48 54 50 24 80 24Z" />
      <path data-part="relief" d="M45 96H115M36 116H124M52 54H108" />
    </>
  ),
  goblet: (
    <>
      <path data-part="bar" strokeWidth={8} d="M44 32H20C20 62 34 74 54 76M116 32H140C140 62 126 74 106 76" />
      <path d="M40 14H120C120 66 108 88 88 94V118C88 128 112 128 114 146H46C48 128 72 128 72 118V94C52 88 40 66 40 14Z" />
      <path data-part="relief" d="M48 28H112M54 136H106" />
    </>
  ),
  kettlebell: (
    <>
      <path
        fillRule="evenodd"
        d="M44 72C28 32 48 6 80 6S132 32 116 72C134 82 144 98 144 116 144 132 136 144 126 152H34C24 144 16 132 16 116 16 98 26 82 44 72ZM62 64C72 59 88 59 98 64 107 40 100 24 80 24S53 40 62 64Z"
      />
      <circle data-part="relief" cx="80" cy="112" r="22" />
    </>
  ),
  dumbbell: (
    <>
      <g transform="rotate(-35 80 80)">
        <rect data-part="grip" x="46" y="73" width="68" height="14" />
        <rect x="30" y="38" width="22" height="84" rx="6" />
        <rect x="10" y="50" width="17" height="60" rx="5" />
        <rect x="108" y="38" width="22" height="84" rx="6" />
        <rect x="133" y="50" width="17" height="60" rx="5" />
        <rect x="0" y="74" width="12" height="12" rx="3" />
        <rect x="148" y="74" width="12" height="12" rx="3" />
      </g>
    </>
  ),
};
