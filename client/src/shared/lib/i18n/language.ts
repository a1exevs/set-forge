import type { Language } from '@set-forge/ui/lib';

export type LanguageState = {
  language: Language;
  setLanguage: (language: Language) => void;
};
