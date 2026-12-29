export const ITEM_IDS = [
  'sword',
  'sabre',
  'knife',
  'axe',
  'battleAxe',
  'spear',
  'trident',
  'mace',
  'shield',
  'helmet',
  'hammer',
  'anvil',
  'pickaxe',
  'horseshoe',
  'anchor',
  'key',
  'bell',
  'goblet',
  'kettlebell',
  'dumbbell',
] as const;
export const METALS = ['iron', 'steel', 'blued', 'bronze', 'silver', 'damask', 'gold', 'meteoric'] as const;
export const STAMPS = [
  'forged',
  'hardened',
  'honest',
  'power',
  'brand',
  'heat',
  'forever',
  'solid',
  'handmade',
  'done',
] as const;

export type ForgedItemId = (typeof ITEM_IDS)[number];
export type Metal = (typeof METALS)[number];
export type StampId = (typeof STAMPS)[number];

/** How far the work went: metal only, a shape without details, the item itself. */
export type ForgedStage = 'ingot' | 'unfinished' | 'finished';

/** Only finished work is stamped. */
export type ForgedItem = { item: ForgedItemId; metal: Metal; stage: ForgedStage; stamp: StampId | null };

/** How far the forging has come: hot from the ingot to the last strike, then the metal itself. */
export type ForgingPhase = 'ingot' | 'rough' | 'closer' | 'cooling' | 'cold';
