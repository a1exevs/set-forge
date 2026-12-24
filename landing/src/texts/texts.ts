import type { Language } from '@set-forge/ui/lib';

import { en } from './en';
import { ru } from './ru';

/** English names the texts; a language that misses one does not compile. */
export type Texts = typeof en;

export const TEXTS: Record<Language, Texts> = { en, ru };
