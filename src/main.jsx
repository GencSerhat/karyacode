import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import App from './app/App/App.jsx';
import { getPagePath, legacyPage, resolvePage } from './app/routes.js';
import { createI18n, savedLanguage } from './i18n/index.js';
import { resolveLanguage } from './i18n/language.js';
import './styles/global.css';

const base = import.meta.env.BASE_URL;

function redirectLegacy() {
  const legacy = window.location.hash.startsWith('#/') ? legacyPage(window.location.hash) : null;
  if (!legacy) return false;
  const saved = savedLanguage();
  const language = saved === 'tr' || saved === 'en' ? saved : resolveLanguage(navigator.language);
  window.location.replace(getPagePath(legacy, language, base));
  return true;
}

window.addEventListener('hashchange', redirectLegacy);
if (!redirectLegacy()) {
  const page = resolvePage(window.location.pathname, base);
  const root = document.getElementById('root');
  const initialYear = root.dataset.year ? Number(root.dataset.year) : new Date().getFullYear();
  const content = <React.StrictMode><I18nextProvider i18n={createI18n(page.language)}><App page={page} initialYear={initialYear} /></I18nextProvider></React.StrictMode>;
  if (root.hasChildNodes()) hydrateRoot(root, content);
  else createRoot(root).render(content);
}
