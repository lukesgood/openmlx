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
import koCommon from '../../public/locales/ko/common.json';
import koChat from '../../public/locales/ko/chat.json';
import koModels from '../../public/locales/ko/models.json';
import koSettings from '../../public/locales/ko/settings.json';
import jaCommon from '../../public/locales/ja/common.json';
import jaChat from '../../public/locales/ja/chat.json';
import jaModels from '../../public/locales/ja/models.json';
import jaSettings from '../../public/locales/ja/settings.json';
import zhCommon from '../../public/locales/zh/common.json';
import zhChat from '../../public/locales/zh/chat.json';
import zhModels from '../../public/locales/zh/models.json';
import zhSettings from '../../public/locales/zh/settings.json';
import esCommon from '../../public/locales/es/common.json';
import esChat from '../../public/locales/es/chat.json';
import esModels from '../../public/locales/es/models.json';
import esSettings from '../../public/locales/es/settings.json';
import frCommon from '../../public/locales/fr/common.json';
import frChat from '../../public/locales/fr/chat.json';
import frModels from '../../public/locales/fr/models.json';
import frSettings from '../../public/locales/fr/settings.json';
import deCommon from '../../public/locales/de/common.json';
import deChat from '../../public/locales/de/chat.json';
import deModels from '../../public/locales/de/models.json';
import deSettings from '../../public/locales/de/settings.json';

const resources = {
  en: {
    common: enCommon,
    chat: enChat,
    models: enModels,
    settings: enSettings,
  },
  ko: {
    common: koCommon,
    chat: koChat,
    models: koModels,
    settings: koSettings,
  },
  ja: {
    common: jaCommon,
    chat: jaChat,
    models: jaModels,
    settings: jaSettings,
  },
  zh: {
    common: zhCommon,
    chat: zhChat,
    models: zhModels,
    settings: zhSettings,
  },
  es: {
    common: esCommon,
    chat: esChat,
    models: esModels,
    settings: esSettings,
  },
  fr: {
    common: frCommon,
    chat: frChat,
    models: frModels,
    settings: frSettings,
  },
  de: {
    common: deCommon,
    chat: deChat,
    models: deModels,
    settings: deSettings,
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
