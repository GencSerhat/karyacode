import test from 'node:test';
import assert from 'node:assert/strict';
import { categories } from '../src/app/categories.js';
import { getPagePath, getPages, getPathLanguage, languages, legacyPage, resolvePage } from '../src/app/routes.js';

test('all localized routes round-trip uniquely under both deployment bases', () => {
  assert.equal(getPages().length, 2 + categories.length + categories.reduce((count, category) => count + category.games.length, 0));
  for (const base of ['/', '/karyacode/']) {
    const paths = new Set();
    for (const language of languages) {
      for (const page of getPages()) {
        const path = getPagePath(page, language, base);
        assert.ok(!paths.has(path), `duplicate ${path}`);
        paths.add(path);
        assert.deepEqual(resolvePage(path, base), { ...page, language });
        assert.deepEqual(resolvePage(path.slice(0, -1), base), { ...page, language });
      }
    }
    assert.equal(paths.size, getPages().length * languages.length);
    assert.deepEqual(resolvePage(base, base), { type: 'home', language: 'tr' });
    assert.deepEqual(resolvePage(`${base}en/unknown/`, base), { type: 'notFound', language: 'tr' });
    assert.equal(getPathLanguage(`${base}en/unknown/`, base), 'en');
    assert.equal(getPathLanguage(`${base}fr/unknown/`, base), null);
  }
});

test('approved game slugs and corresponding language routes are stable', () => {
  const slugs = {
    'robo-planet': ['robo-planet', 'robo-planet'],
    'lumina-2': ['lumina-kayip-isik-kralligi', 'lumina-lost-kingdom-of-light'],
    'chroma-studio': ['chroma-studio', 'chroma-studio'],
    'cheese-hunt': ['peynir-avi', 'cheese-hunt'],
    'deep-glow': ['derin-isik', 'deep-glow'],
    'klavye-sehri': ['klavye-sehri', 'keyboard-city'],
    'kozmik-kurye': ['kozmik-kurye', 'cosmic-courier'],
    'lezzet-ekspresi': ['lezzet-ekspresi', 'flavor-express'],
    'balloon-pop': ['balon-patlat', 'balloon-pop'],
    'robot-quest': ['robot-quest-academy', 'robot-quest-academy'],
    codeshift: ['codeshift', 'codeshift'],
    'robot-journey': ['robot-yolculugu', 'robot-journey'],
    kodilab: ['kodilab', 'kodilab'],
    'tuylu-yolcu': ['pofuduk-yildiz-rotasi', 'pofuduk-star-trail'],
  };
  for (const [id, [tr, en]] of Object.entries(slugs)) {
    const category = categories.find((item) => item.games.some((game) => game.id === id));
    assert.ok(category, `missing approved game ${id}`);
    const page = { type: 'game', categoryId: category.id, gameId: id };
    assert.equal(getPagePath(page, 'tr'), `/tr/oyunlar/${tr}/`);
    assert.equal(getPagePath(page, 'en'), `/en/games/${en}/`);
  }
  for (const category of categories) {
    for (const game of category.games) {
      assert.deepEqual(legacyPage(`#/game/${category.id}/${game.id}`), { type: 'game', categoryId: category.id, gameId: game.id });
    }
    assert.deepEqual(legacyPage(category.path), { type: 'category', categoryId: category.id });
  }
  assert.deepEqual(legacyPage('#/about'), { type: 'about' });
  assert.equal(legacyPage('#/game/mouse/not-a-game'), null);
});

test('invalid route inputs do not produce plausible links', () => {
  assert.throws(() => getPagePath({ type: 'home' }, 'fr'), /Unsupported language/);
  assert.throws(() => getPagePath({ type: 'game', categoryId: 'mouse', gameId: 'unknown' }, 'tr'), /Unknown game/);
  assert.throws(() => getPagePath({ type: 'category', categoryId: 'unknown' }, 'tr'), /Unknown category/);
});
