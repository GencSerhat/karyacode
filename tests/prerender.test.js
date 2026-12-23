import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { getPagePath, getPages, languages } from '../src/app/routes.js';

test('every localized page renders readable HTML and links without browser globals', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  try {
    const { renderPage } = await server.ssrLoadModule('/src/entry-server.jsx');
    for (const language of languages) {
      for (const route of getPages()) {
        const page = { ...route, language };
        const { body, title, description } = renderPage(page, 2026);
        assert.ok(title.includes('KaryaCode'), getPagePath(page, language));
        assert.ok(description.length > 10, getPagePath(page, language));
        assert.match(body, /<main\b/);
        assert.match(body, /<h1\b/);
        assert.doesNotMatch(body, /href="#\//);
        if (page.type === 'game') {
          assert.match(body, new RegExp(`<iframe[^>]+\\?lang=${language}`));
        }
        assert.ok(body.includes(`href="${getPagePath(page, language === 'tr' ? 'en' : 'tr')}"`));
      }
    }
    const notFound = renderPage({ type: 'notFound', language: 'tr' }, 2026);
    assert.match(notFound.body, /<h1\b/);
    assert.ok(notFound.body.includes('href="/tr/"'));
  } finally {
    await server.close();
  }
});
