/**
 * i18next configuration for internationalization
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation resources
import enCommon from '../../public/locales/en/common.json';
import enChat from '../../public/locales/en/chat.json';
import enModels from '../../public/locales/en/models.json';
import enSettings from '../../public/locales/en/settings.json';

const resources = {
  en: {
    common: enCommon,
    chat: enChat,
    models: enModels,
    settings: enSettings,
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    defaultNS: 'common',
    ns: ['common', 'chat', 'models', 'settings'],
    lng: localStorage.getItem('language') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

export default i18n;
