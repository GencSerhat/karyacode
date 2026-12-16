import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import tr from './tr.json';
import { resolveLanguage } from './language.js';

const storageKey = 'skillora-language';
let saved;
try {
  saved = localStorage.getItem(storageKey);
} catch (error) {
  console.warn('Language preference could not be read:', error);
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, tr: { translation: tr } },
  lng: saved === 'tr' || saved === 'en' ? saved : resolveLanguage(navigator.language),
  fallbackLng: 'en',
  supportedLngs: ['tr', 'en'],
  interpolation: { escapeValue: false },
});

i18n.on('languageChanged', (language) => {
  try {
    localStorage.setItem(storageKey, language);
  } catch (error) {
    console.warn('Language preference could not be saved:', error);
  }
});

export default i18n;
