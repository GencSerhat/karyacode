import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { categories } from '../src/app/categories.js';
import { codingGames } from '../src/features/Coding/data.js';
import { keyboardGames } from '../src/features/Keyboard/data.js';
import { resolveLanguage } from '../src/i18n/language.js';

test('browser language defaults to Turkish only for Turkish locales', () => {
  for (const value of ['tr', 'tr-TR', 'TR-cy']) assert.equal(resolveLanguage(value), 'tr');
  for (const value of ['en-US', 'de-DE', '', undefined]) assert.equal(resolveLanguage(value), 'en');
});

test('site translations have matching keys and cover all registered games', async () => {
  const tr = JSON.parse(await readFile(new URL('../src/i18n/tr.json', import.meta.url), 'utf8'));
  const en = JSON.parse(await readFile(new URL('../src/i18n/en.json', import.meta.url), 'utf8'));
  for (const locale of [tr, en]) {
    for (const text of [locale.common.homeLink, locale.about.eyebrow, locale.about.intro, locale.meta.description]) {
      assert.match(text, /KaryaCode/);
    }
  }
  function keys(value, prefix = '') {
    return Object.entries(value).flatMap(([key, item]) => typeof item === 'object' ? keys(item, `${prefix}${key}.`) : [`${prefix}${key}`]);
  }
  assert.deepEqual(keys(tr).sort(), keys(en).sort());
  for (const category of categories) {
    for (const locale of [tr, en]) {
      assert.ok(locale.categories[category.id]?.title);
      for (const game of category.games) {
        assert.ok(locale.games[game.id]?.title && locale.games[game.id]?.description && locale.games[game.id]?.level);
      }
    }
  }
});

test('game card counts match the games in both languages', async () => {
  const tr = JSON.parse(await readFile(new URL('../src/i18n/tr.json', import.meta.url), 'utf8'));
  const en = JSON.parse(await readFile(new URL('../src/i18n/en.json', import.meta.url), 'utf8'));
  const robot = await readFile(new URL('../public/games/coding/robot-quest/index.html', import.meta.url), 'utf8');
  const balloon = await readFile(new URL('../public/games/keyboard/balloon-pop/index.html', import.meta.url), 'utf8');
  const games = [
    { id: 'robot-quest', data: codingGames, source: robot, patterns: [/tr:\{subtitle:'(\d+) görev/, /en:\{subtitle:'(\d+) missions/] },
    { id: 'balloon-pop', data: keyboardGames, source: balloon, patterns: [/tr:\{title:.*?intro:"[^"]*?(\d+) seviye/, /en:\{title:.*?intro:"[^"]*?(\d+) levels/] },
  ];
  for (const { id, data, source, patterns } of games) {
    const counts = patterns.map((pattern) => source.match(pattern)?.[1]);
    assert.ok(counts.every(Boolean), `${id}: game counts found`);
    assert.equal(tr.games[id].level.match(/\d+/)?.[0], counts[0]);
    assert.equal(en.games[id].level.match(/\d+/)?.[0], counts[1]);
    assert.equal(data.find((game) => game.id === id)?.level, tr.games[id].level);
  }
});
