import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import en from './locales/en.json';
import vi from './locales/vi.json';

export const SUPPORTED_LANGUAGES = ['en', 'vi'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      vi: { translation: vi },
    },
    fallbackLng: 'en',
    supportedLngs: [...SUPPORTED_LANGUAGES],
    // Treat regional variants (e.g. "vi-VN") as their base language.
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    interpolation: {
      // React already escapes values, so i18next must not double-escape.
      escapeValue: false,
    },
    detection: {
      // First visit: prefer a saved choice, then the browser language.
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
  });

// Keep the document's <html lang> attribute in sync with the active language.
const applyHtmlLang = (lng: string | undefined) => {
  document.documentElement.lang = (lng || 'en').split('-')[0];
};
applyHtmlLang(i18n.resolvedLanguage ?? i18n.language);
i18n.on('languageChanged', applyHtmlLang);

export default i18n;
