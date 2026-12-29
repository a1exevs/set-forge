import type { Language, Translate } from '@set-forge/ui/lib';

import type { KitTexts } from '../texts/kit-texts';

type Params = Record<string, unknown>;

/** The `t` the kit asks for, over a flat dictionary: plural forms by `count` and `{{name}}` parameters. */
export function createTranslate(language: Language, texts: KitTexts): Translate {
  const plurals = new Intl.PluralRules(language);
  const translate = (key: string, params: Params = {}): string => {
    const form = typeof params.count === 'number' ? texts[`${key}_${plurals.select(params.count)}`] : undefined;
    const text = form ?? texts[key] ?? key;
    return text.replace(/{{(\w+)}}/g, (_, name: string) => String(params[name] ?? ''));
  };
  // The kit's type is the overloaded function of i18next; its components call it only this way
  return translate as Translate;
}
