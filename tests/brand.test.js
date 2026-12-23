import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { resolveConfig } from 'vite';
import { brand, brandDescription } from '../src/config/brand.js';
import viteConfig from '../vite.config.js';

test('HTML metadata is generated from the central brand configuration', async () => {
  const template = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const plugin = viteConfig.plugins.find(({ name }) => name === 'brand-metadata');
  const html = plugin.transformIndexHtml(template);

  assert.ok(html.includes(`<title>${brand.name}</title>`));
  assert.ok(html.includes(`<meta name="description" content="${brandDescription}" />`));
  assert.ok(html.includes(`<meta property="og:title" content="${brand.name}" />`));
  assert.ok(html.includes(`<meta property="og:site_name" content="${brand.name}" />`));
  assert.ok(html.includes(`<meta property="og:description" content="${brandDescription}" />`));
  assert.doesNotMatch(html, /%BRAND_(NAME|DESCRIPTION)%/);
});

test('production uses the root path and GitHub Pages overrides it', async () => {
  assert.equal(viteConfig.base, '/');
  const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
  assert.match(workflow, /run: npm run build -- --base=\/karyacode\//);
  const pagesConfig = await resolveConfig({ base: '/karyacode/' }, 'build');
  assert.equal(pagesConfig.base, '/karyacode/');
});
