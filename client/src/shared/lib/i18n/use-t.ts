import { DEFAULT_LANGUAGE, isLanguage, type Language, type Translate } from '@set-forge/ui/lib';
import { useTranslation } from 'react-i18next';

/** Re-renders the caller when the language changes, so it follows a switch at once. */
export const useT = (): { t: Translate; language: Language } => {
  const { t, i18n } = useTranslation();
  return { t, language: isLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE };
};
