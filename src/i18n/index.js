import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import tr from './tr.json';
const storageKey = 'skillora-language';

export function savedLanguage() {
  try {
    return localStorage.getItem(storageKey);
  } catch (error) {
    console.warn('Language preference could not be read:', error);
  }
}

export function saveLanguage(language) {
  try {
    localStorage.setItem(storageKey, language);
  } catch (error) {
    console.warn('Language preference could not be saved:', error);
  }
}

export function createI18n(language) {
  const instance = i18next.createInstance();
  instance.use(initReactI18next).init({
    resources: { en: { translation: en }, tr: { translation: tr } },
    lng: language,
    fallbackLng: 'en',
    supportedLngs: ['tr', 'en'],
    initAsync: false,
    interpolation: { escapeValue: false },
  });
  return instance;
}
