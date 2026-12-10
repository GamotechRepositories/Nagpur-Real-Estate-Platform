import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import enTranslation from './en/translation.json';
import hiTranslation from './hi/translation.json';
import mrTranslation from './mr/translation.json';
import enLanding from './en/landing.json';
import hiLanding from './hi/landing.json';
import mrLanding from './mr/landing.json';

const resources = {
  en: { translation: { ...enTranslation, landing: enLanding } },
  hi: { translation: { ...hiTranslation, landing: hiLanding } },
  mr: { translation: { ...mrTranslation, landing: mrLanding } },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    supportedLngs: ['en', 'hi', 'mr'],
    interpolation: {
      escapeValue: false, // React already prevents XSS
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

export default i18n;

