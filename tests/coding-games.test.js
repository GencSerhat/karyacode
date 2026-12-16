import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { codingCategory, codingGames } from '../src/features/Coding/data.js';

test('coding games have playable files and complete metadata', async () => {
  assert.equal(codingCategory.games, codingGames);
  assert.equal(new Set(codingGames.map((game) => game.id)).size, codingGames.length);
  for (const game of codingGames) {
    assert.ok(game.title && game.description && game.level && game.skills && game.image);
    assert.match(game.file, /^games\/coding\/[a-z0-9-]+\/index\.html$/);
    await access(new URL(`../public/${game.file}`, import.meta.url));
    const html = await readFile(new URL(`../public/${game.file}`, import.meta.url), 'utf8');
    assert.match(html, /<!doctype html>/i);
  }
});

test('new coding games have their own covers and player routes', async () => {
  const { getRoute } = await import('../src/app/routes.js');
  for (const id of ['kodilab', 'tuylu-yolcu']) {
    const game = codingGames.find((item) => item.id === id);
    assert.ok(game);
    assert.equal(game.image, `images/games/coding/${id}.png`);
    assert.equal(game.file, `games/coding/${id}/index.html`);
    assert.equal(getRoute(`#/game/coding/${id}`), `/game/coding/${id}`);
    assert.equal(game.age, undefined);
  }
});

test('KodiLab loads its generated Tailwind styles locally', async () => {
  const html = await readFile(new URL('../public/games/coding/kodilab/index.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('../public/games/coding/kodilab/tailwind.css', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /cdn\.tailwindcss\.com/);
  assert.match(html, /<link rel="stylesheet" href="tailwind\.css">/);
  assert.ok(html.indexOf('href="tailwind.css"') > html.indexOf('</style>'));
  for (const selector of ['.grid-cols-8', '.bg-emerald-500', '.bg-red-50\\/70', '.text-\\[11px\\]']) {
    assert.ok(css.includes(selector), `missing generated selector: ${selector}`);
  }
  assert.doesNotMatch(css, /@tailwind\s/);
});

test('KodiLab final has a safe route to the goal using its available blocks', async () => {
  const html = await readFile(new URL('../public/games/coding/kodilab/index.html', import.meta.url), 'utf8');
  const start = html.indexOf('        function buildArena(');
  const end = html.indexOf('        const LEVELS = createAll50Levels();');
  assert.ok(start >= 0 && end > start);
  const levels = vm.runInNewContext(`${html.slice(start, end)}\ncreateAll50Levels()`, {
    GameI18n: { language: 'tr' },
  });
  const level = levels[49];
  assert.equal(level.grid[level.start.r][level.start.c], 'P');
  assert.equal(level.grid[level.goal.r][level.goal.c], 'P');
  const program = [
    { type: 'REPEAT', count: 5, direction: 'U' },
    { type: 'REPEAT', count: 5, direction: 'R' },
    { type: 'REPEAT', count: 3, direction: 'D' },
    { type: 'REPEAT', count: 2, direction: 'L' },
    { type: 'U' },
  ];
  assert.ok(program.every((block) => level.availableBlocks.includes(block.type)));
  assert.ok(program.reduce((count, block) => count + (block.type === 'REPEAT' ? 2 : 1), 0) <= level.optimalBlocks);
  const deltas = { U: [-1, 0], R: [0, 1], D: [1, 0], L: [0, -1] };
  const pos = { ...level.start };
  for (const block of program) {
    const direction = block.direction || block.type;
    assert.ok(level.availableBlocks.includes(direction));
    for (let i = 0; i < (block.count || 1); i++) {
      pos.r += deltas[direction][0];
      pos.c += deltas[direction][1];
      assert.equal(level.grid[pos.r]?.[pos.c], 'P', `unsafe cell (${pos.r}, ${pos.c})`);
    }
  }
  assert.equal(pos.r, level.goal.r);
  assert.equal(pos.c, level.goal.c);

  const intendedRoute = [
    ...Array(5).fill('U'), ...Array(5).fill('R'), ...Array(3).fill('D'),
    ...Array(3).fill('L'), 'U', 'R',
  ];
  const routePos = { ...level.start };
  for (const direction of intendedRoute) {
    routePos.r += deltas[direction][0];
    routePos.c += deltas[direction][1];
    assert.equal(level.grid[routePos.r]?.[routePos.c], 'P', `unsafe route cell (${routePos.r}, ${routePos.c})`);
  }
  assert.equal(routePos.r, level.goal.r);
  assert.equal(routePos.c, level.goal.c);
});
