import React from 'react';
import { renderToString } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import App from './app/App/App.jsx';
import { getMetadata } from './app/metadata.js';
import { createI18n } from './i18n/index.js';

export function renderPage(page, year) {
  const i18n = createI18n(page.language);
  return {
    body: renderToString(<React.StrictMode><I18nextProvider i18n={i18n}><App page={page} initialYear={year} /></I18nextProvider></React.StrictMode>),
    ...getMetadata(page, i18n.t.bind(i18n)),
  };
}
