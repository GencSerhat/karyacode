import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App/App.jsx';
import './i18n/index.js';
import './styles/global.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
