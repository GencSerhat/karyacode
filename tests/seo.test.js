import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'vite';
import { getSeoMetadata } from '../src/app/metadata.js';
import { getPagePath, getPages, languages } from '../src/app/routes.js';

const origin = 'https://karyacode.com';

function headLinks(html) {
  const head = /<head>([\s\S]*?)<\/head>/.exec(html);
  assert.ok(head, 'missing head');
  const links = [...head[1].matchAll(/<link\b[^>]*>/g)].map(([tag]) =>
    Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value])));
  return {
    canonical: links.filter((link) => link.rel === 'canonical'),
    alternates: links.filter((link) => link.rel === 'alternate' && link.hreflang),
    head: head[1],
  };
}

test('game and home SEO targets use their own production URLs', () => {
  const game = { type: 'game', categoryId: 'mouse', gameId: 'deep-glow', language: 'tr' };
  assert.deepEqual(getSeoMetadata(game), {
    canonical: 'https://karyacode.com/tr/oyunlar/derin-isik/',
    alternates: [
      { language: 'tr', href: 'https://karyacode.com/tr/oyunlar/derin-isik/' },
      { language: 'en', href: 'https://karyacode.com/en/games/deep-glow/' },
    ],
    noindex: false,
  });
  const home = getSeoMetadata({ type: 'home', language: 'en' });
  assert.equal(home.canonical, 'https://karyacode.com/en/');
  assert.deepEqual(home.alternates.at(-1), { language: 'x-default', href: 'https://karyacode.com/tr/' });
  assert.deepEqual(getSeoMetadata({ type: 'notFound', language: 'tr' }), { canonical: null, alternates: [], noindex: true });
});

test('both production builds emit reciprocal canonical and hreflang HTML for every page', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'karyacode-seo-'));
  try {
    for (const [name, base] of [['root', '/'], ['pages', '/karyacode/']]) {
      const output = join(directory, name);
      await build({ base, logLevel: 'silent', build: { outDir: output } });

      for (const page of getPages()) {
        const expected = languages.map((language) => ({
          rel: 'alternate',
          hreflang: language,
          href: origin + getPagePath(page, language),
        }));
        if (page.type === 'home') expected.push({ rel: 'alternate', hreflang: 'x-default', href: `${origin}/tr/` });

        for (const language of languages) {
          const path = getPagePath(page, language);
          const html = await readFile(join(output, path.slice(1), 'index.html'), 'utf8');
          const { canonical, alternates, head } = headLinks(html);
          assert.deepEqual(canonical, [{ rel: 'canonical', href: origin + path }], `${base}${path}`);
          assert.deepEqual(alternates, expected, `${base}${path}`);
          assert.doesNotMatch(head, /<meta\s+name="robots"\s+content="noindex"/);
        }
      }

      const root = headLinks(await readFile(join(output, 'index.html'), 'utf8'));
      assert.deepEqual(root.canonical, [{ rel: 'canonical', href: `${origin}/tr/` }]);
      assert.deepEqual(root.alternates, [
        { rel: 'alternate', hreflang: 'tr', href: `${origin}/tr/` },
        { rel: 'alternate', hreflang: 'en', href: `${origin}/en/` },
        { rel: 'alternate', hreflang: 'x-default', href: `${origin}/tr/` },
      ]);

      const notFound = headLinks(await readFile(join(output, '404.html'), 'utf8'));
      assert.deepEqual(notFound.canonical, []);
      assert.deepEqual(notFound.alternates, []);
      assert.match(notFound.head, /<meta\s+name="robots"\s+content="noindex"\s*\/?>/);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
