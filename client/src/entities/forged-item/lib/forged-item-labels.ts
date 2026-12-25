import { exhaustiveCheck } from '@alexevs/ts-guards';

import type { Translate } from '@shared/lib';

import type { ForgedItemId, Metal, StampId } from '../config/forged-items';

export const forgedItemTitle = (item: ForgedItemId, t: Translate): string => {
  switch (item) {
    case 'sword':
      return t('forgedItem.titles.sword');
    case 'sabre':
      return t('forgedItem.titles.sabre');
    case 'knife':
      return t('forgedItem.titles.knife');
    case 'axe':
      return t('forgedItem.titles.axe');
    case 'battleAxe':
      return t('forgedItem.titles.battleAxe');
    case 'spear':
      return t('forgedItem.titles.spear');
    case 'trident':
      return t('forgedItem.titles.trident');
    case 'mace':
      return t('forgedItem.titles.mace');
    case 'shield':
      return t('forgedItem.titles.shield');
    case 'helmet':
      return t('forgedItem.titles.helmet');
    case 'hammer':
      return t('forgedItem.titles.hammer');
    case 'anvil':
      return t('forgedItem.titles.anvil');
    case 'pickaxe':
      return t('forgedItem.titles.pickaxe');
    case 'horseshoe':
      return t('forgedItem.titles.horseshoe');
    case 'anchor':
      return t('forgedItem.titles.anchor');
    case 'key':
      return t('forgedItem.titles.key');
    case 'bell':
      return t('forgedItem.titles.bell');
    case 'goblet':
      return t('forgedItem.titles.goblet');
    case 'kettlebell':
      return t('forgedItem.titles.kettlebell');
    case 'dumbbell':
      return t('forgedItem.titles.dumbbell');
    default:
      return exhaustiveCheck(item);
  }
};

export const metalLabel = (metal: Metal, t: Translate): string => {
  switch (metal) {
    case 'iron':
      return t('forgedItem.metals.iron');
    case 'steel':
      return t('forgedItem.metals.steel');
    case 'blued':
      return t('forgedItem.metals.blued');
    case 'bronze':
      return t('forgedItem.metals.bronze');
    case 'silver':
      return t('forgedItem.metals.silver');
    case 'damask':
      return t('forgedItem.metals.damask');
    case 'gold':
      return t('forgedItem.metals.gold');
    case 'meteoric':
      return t('forgedItem.metals.meteoric');
    default:
      return exhaustiveCheck(metal);
  }
};

export const stampWords = (stamp: StampId, t: Translate): string => {
  switch (stamp) {
    case 'forged':
      return t('forgedItem.stamps.forged');
    case 'hardened':
      return t('forgedItem.stamps.hardened');
    case 'honest':
      return t('forgedItem.stamps.honest');
    case 'steel':
      return t('forgedItem.stamps.steel');
    case 'brand':
      return t('forgedItem.stamps.brand');
    case 'full':
      return t('forgedItem.stamps.full');
    case 'forever':
      return t('forgedItem.stamps.forever');
    case 'solid':
      return t('forgedItem.stamps.solid');
    case 'handmade':
      return t('forgedItem.stamps.handmade');
    case 'done':
      return t('forgedItem.stamps.done');
    default:
      return exhaustiveCheck(stamp);
  }
};
