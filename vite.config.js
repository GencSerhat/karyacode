import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { brand, brandDescription } from './src/config/brand.js';

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

export default defineConfig({
  base: '/karyacode/',
  plugins: [
    react(),
    {
      name: 'brand-metadata',
      transformIndexHtml(html) {
        return html
          .replaceAll('%BRAND_NAME%', escapeHtml(brand.name))
          .replaceAll('%BRAND_DESCRIPTION%', escapeHtml(brandDescription));
      },
    },
  ],
});
