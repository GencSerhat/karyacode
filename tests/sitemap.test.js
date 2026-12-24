import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { build } from 'vite';
import { categories } from '../src/app/categories.js';
import { getPagePath, getPages, languages } from '../src/app/routes.js';
import { createSitemap } from '../src/app/sitemap.js';

const origin = 'https://karyacode.com';
const xmlValue = '(?:[^<&"\\x00-\\x1f]|&(?:amp|lt|gt|quot|apos);)+';
const entryPattern = new RegExp(
  `  <url>\\n    <loc>(${xmlValue})</loc>\\n((?:    <xhtml:link rel="alternate" hreflang="${xmlValue}" href="${xmlValue}" />\\n)+)  </url>\\n`,
  'g',
);

function parseSitemap(xml) {
  const prefix = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';
  const suffix = '</urlset>\n';
  assert.ok(xml.startsWith(prefix), 'invalid XML declaration or sitemap namespaces');
  assert.ok(xml.endsWith(suffix), 'missing closing urlset');
  const contents = xml.slice(prefix.length, -suffix.length);
  const matches = [...contents.matchAll(entryPattern)];
  assert.equal(matches.map((match) => match[0]).join(''), contents, 'invalid XML entry or escaping');
  return matches.map(([, loc, links]) => ({
    loc,
    alternates: [...links.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(([, language, href]) => ({ language, href })),
  }));
}

test('both builds emit valid sitemap URLs matching the static canonical and hreflang tags', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'karyacode-sitemap-'));
  try {
    for (const [name, base] of [['root', '/'], ['pages', '/karyacode/']]) {
      const output = join(directory, name);
      await build({ base, logLevel: 'silent', build: { outDir: output } });
      const bytes = await readFile(join(output, 'sitemap.xml'));
      const entries = parseSitemap(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
      const expectedPages = languages.flatMap((language) => getPages().map((page) => ({ ...page, language })));
      const expectedUrls = new Set(expectedPages.map((page) => origin + getPagePath(page, page.language)));
      assert.equal(entries.length, expectedPages.length);
      assert.deepEqual(new Set(entries.map(({ loc }) => loc)), expectedUrls);

      for (const page of expectedPages) {
        const path = getPagePath(page, page.language);
        const html = await readFile(join(output, path.slice(1), 'index.html'), 'utf8');
        const entry = entries.find(({ loc }) => loc === origin + path);
        const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]+)" \/>/g)].map(([, href]) => href);
        const alternatives = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)" \/>/g)]
          .map(([, language, href]) => ({ language, href }));
        assert.deepEqual(canonical, [entry.loc]);
        assert.deepEqual(entry.alternates, alternatives);
        for (const alternate of entry.alternates) {
          assert.ok(expectedUrls.has(alternate.href), `non-canonical alternate ${alternate.href}`);
        }
      }

      for (const { loc } of entries) {
        const url = new URL(loc);
        assert.equal(url.origin, origin);
        assert.ok(url.pathname.startsWith('/tr/') || url.pathname.startsWith('/en/'));
        assert.equal(url.search, '');
        assert.equal(url.hash, '');
        assert.doesNotMatch(url.pathname, /\/(?:404|games\/mouse|games\/keyboard|games\/coding)\//);
      }

      const robots = join(output, 'robots.txt');
      if (base === '/') {
        assert.equal(await readFile(robots, 'utf8'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
      } else {
        await assert.rejects(readFile(robots), { code: 'ENOENT' });
      }
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('adding a game to the central registry automatically adds its two sitemap URLs', () => {
  const category = categories.find(({ id }) => id === 'mouse');
  const game = { id: 'sitemap-test-game', slugs: { tr: 'ornek-oyun', en: 'example-game' } };
  const before = parseSitemap(createSitemap());
  category.games.push(game);
  try {
    const after = parseSitemap(createSitemap());
    const added = after.filter(({ loc }) => !before.some((entry) => entry.loc === loc));
    assert.equal(after.length, before.length + 2);
    assert.deepEqual(added, [
      { loc: `${origin}/tr/oyunlar/ornek-oyun/`, alternates: [
        { language: 'tr', href: `${origin}/tr/oyunlar/ornek-oyun/` },
        { language: 'en', href: `${origin}/en/games/example-game/` },
      ] },
      { loc: `${origin}/en/games/example-game/`, alternates: [
        { language: 'tr', href: `${origin}/tr/oyunlar/ornek-oyun/` },
        { language: 'en', href: `${origin}/en/games/example-game/` },
      ] },
    ]);
  } finally {
    category.games.pop();
  }
});

test('adding a category adds localized URLs while non-canonical pages are rejected', () => {
  const before = parseSitemap(createSitemap());
  categories.push({ id: 'sitemap-test-category', slugs: { tr: 'ornek-kategori', en: 'example-category' }, games: [] });
  try {
    const after = parseSitemap(createSitemap());
    const added = after.filter(({ loc }) => !before.some((entry) => entry.loc === loc));
    const alternates = [
      { language: 'tr', href: `${origin}/tr/ornek-kategori/` },
      { language: 'en', href: `${origin}/en/example-category/` },
    ];
    assert.equal(after.length, before.length + 2);
    assert.deepEqual(added, alternates.map(({ href }) => ({ loc: href, alternates })));
    assert.throws(() => createSitemap([{ type: 'notFound', language: 'tr' }]), /non-canonical/);
  } finally {
    categories.pop();
  }
});
