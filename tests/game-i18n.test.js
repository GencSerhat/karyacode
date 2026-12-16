import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { keyboardGames } from '../src/features/Keyboard/data.js';
import { mouseGames } from '../src/features/Mouse/data.js';

const source = await readFile(new URL('../public/games/i18n.js', import.meta.url), 'utf8');

function load(search) {
  const context = {
    URLSearchParams,
    window: { location: { search } },
    document: { documentElement: {} },
  };
  vm.runInNewContext(source, context);
  return context;
}

test('games select their dictionary and document language from the URL', () => {
  for (const language of ['tr', 'en']) {
    const context = load(`?lang=${language}`);
    assert.equal(context.document.documentElement.lang, language);
    assert.equal(context.window.GameI18n.create({ tr: 'Türkçe', en: 'English' }), language === 'tr' ? 'Türkçe' : 'English');
  }
});

test('standalone games default to Turkish for missing or unsupported languages', () => {
  for (const search of ['', '?lang=fr', '?lang=']) {
    const context = load(search);
    assert.equal(context.window.GameI18n.language, 'tr');
    assert.equal(context.document.documentElement.lang, 'tr');
  }
});

test('translated mouse and keyboard games provide matching dictionaries', async () => {
  for (const game of [...mouseGames, ...keyboardGames]) {
    const html = await readFile(new URL(`../public/${game.file}`, import.meta.url), 'utf8');
    const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
    assert.ok(script, `${game.id} has an inline game script`);
    assert.match(html, /<script src="\.\.\/\.\.\/i18n\.js"><\/script>/);
    assert.equal(game.supportsEnglish, true);

    let dictionaries;
    const stop = new Error('dictionary captured');
    assert.throws(() => vm.runInNewContext(script, {
      GameI18n: { language: 'en', create(value) { dictionaries = value; throw stop; } },
    }), (error) => error === stop);

    function checkPair(tr, en, key) {
      assert.equal(typeof en, typeof tr, `${game.id}: ${key}`);
      if (typeof tr === 'object') {
        assert.deepEqual(Object.keys(en).sort(), Object.keys(tr).sort(), `${game.id}: ${key}`);
        for (const name of Object.keys(tr)) checkPair(tr[name], en[name], `${key}.${name}`);
      } else if (typeof tr === 'string') {
        assert.ok(tr && en, `${game.id}: ${key}`);
      }
    }
    checkPair(dictionaries.tr, dictionaries.en, 'translation');
    if (game.id === 'lezzet-ekspresi') {
      const en = dictionaries.en;
      for (const word of [...en.ingredients.flat(), en.cook, en.serve, en.cookMeal, en.deliverOrder, en.add('tomato')]) {
        assert.match(word, /^[a-z ]+$/);
      }
    }
  }
});

test('keyboard games use English typing pools in English mode', async () => {
  const city = await readFile(new URL('../public/games/keyboard/klavye-sehri/index.html', import.meta.url), 'utf8');
  const courier = await readFile(new URL('../public/games/keyboard/kozmik-kurye/index.html', import.meta.url), 'utf8');
  const balloon = await readFile(new URL('../public/games/keyboard/balloon-pop/index.html', import.meta.url), 'utf8');
  const cityPool = city.match(/const alphabet=[^;]+;/)?.[0];
  const courierPool = courier.match(/letters=[^;]+;/)?.[0];
  const balloonPools = ['groups', 'w2', 'w3', 'w4', 'w5'].map((name) => balloon.match(new RegExp(`var ${name}=[^;]+;`))?.[0]);
  assert.ok(cityPool && courierPool && balloonPools.every(Boolean));

  const pools = [
    vm.runInNewContext(`${cityPool} [alphabet, ...easy, ...hard]`, { lang: 'en' }),
    vm.runInNewContext(`const ${courierPool} [letters, ...easy, ...hard, ...phrases]`, { lang: 'en' }),
    vm.runInNewContext(`${balloonPools.join('\n')} [...groups, ...w2, ...w3, ...w4, ...w5]`, { lang: 'en' }),
  ];
  for (const pool of pools) {
    for (const word of pool) assert.match(word, /^[a-z ]+$/i);
  }
});

test('switching a saved city changes its typing target without losing progress', async () => {
  const html = await readFile(new URL('../public/games/keyboard/klavye-sehri/index.html', import.meta.url), 'utf8');
  const resume = html.match(/function resume\(\)\{.*?\}function menu\(\)/)?.[0].replace('function menu()', '');
  const sync = html.match(/function syncWordLanguage\(\)\{.*?\}function stop\(\)/)?.[0].replace('function stop()', '');
  assert.ok(resume && sync);
  const city = { score: 321, build: [0, 1], work: 4, word: 'şehir', pos: 2 };
  const context = {
    s: city, lang: 'en', modal: { open: false }, text: { pause: 'Pause' },
    next() { city.word = 'city'; city.wordLang = 'en'; },
    update() {}, $() { return {}; },
  };
  vm.runInNewContext(`${sync}; ${resume}; resume();`, context);
  assert.equal(city.word, 'city');
  assert.equal(city.pos, 0);
  assert.equal(city.score, 321);
  assert.deepEqual(city.build, [0, 1]);
  assert.equal(city.work, 4);
  assert.equal(city.words.tr.word, 'şehir');
  assert.equal(city.words.tr.pos, 2);
  context.lang = 'tr';
  vm.runInNewContext('resume()', context);
  assert.equal(city.word, 'şehir');
  assert.equal(city.pos, 2);
});

test('KodiLab translates every level without changing its command IDs', async () => {
  const html = await readFile(new URL('../public/games/coding/kodilab/index.html', import.meta.url), 'utf8');
  const levelsSource = await readFile(new URL('../public/games/coding/kodilab/levels-en.js', import.meta.url), 'utf8');
  const levels = vm.runInNewContext(`${levelsSource}\nENGLISH_LEVELS`);
  assert.equal(levels.length, 50);
  for (const [index, level] of levels.entries()) {
    assert.equal(level.length, 3, `level ${index + 1}`);
    for (const field of level) assert.ok(field.trim(), `level ${index + 1}`);
  }
  assert.equal((html.match(/title: "Bölüm \d+:/g) || []).length, levels.length);
  assert.match(html, /availableBlocks: spec\.repeat \? \['U', 'D', 'R', 'L', 'REPEAT'\]/);
  assert.match(html, /<script src="\.\.\/\.\.\/i18n\.js"><\/script>/);
});

test('CodeShift and Pofuduk provide the same translation fields in both languages', async () => {
  for (const id of ['codeshift', 'tuylu-yolcu']) {
    const html = await readFile(new URL(`../public/games/coding/${id}/index.html`, import.meta.url), 'utf8');
    const script = html.match(/<script>\s*([\s\S]*?)<\/script>/)?.[1];
    assert.ok(script, `${id} game script`);
    let dictionaries;
    const stop = new Error('dictionary captured');
    assert.throws(() => vm.runInNewContext(script, {
      GameI18n: { create(value) { dictionaries = value; throw stop; } },
    }), error => error === stop);
    assert.deepEqual(Object.keys(dictionaries.tr).sort(), Object.keys(dictionaries.en).sort(), id);
    assert.match(html, /<script src="\.\.\/\.\.\/i18n\.js"><\/script>/);
  }
});
