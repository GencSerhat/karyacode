import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { mouseCategory, mouseGames } from '../src/features/Mouse/data.js';

test('mouse games have playable files and complete metadata', async () => {
  assert.equal(mouseCategory.games, mouseGames);
  assert.equal(mouseGames.length, 5);
  assert.equal(new Set(mouseGames.map((game) => game.id)).size, 5);
  for (const game of mouseGames) {
    assert.ok(game.title && game.description && game.level && game.skills);
    assert.match(game.file, /^games\/mouse\/[a-z0-9-]+\/index\.html$/);
    await access(new URL(`../public/${game.file}`, import.meta.url));
    const html = await readFile(new URL(`../public/${game.file}`, import.meta.url), 'utf8');
    assert.match(html, /<!doctype html>/i);
  }
  assert.equal(mouseGames.find((game) => game.id === 'chroma-studio').level, 'Serbest Tasarım');
});

test('Deep Glow preserves its best score across languages and restarts', async () => {
  const html = await readFile(new URL('../public/games/mouse/deep-glow/index.html', import.meta.url), 'utf8');
  const gameScript = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  const i18nScript = await readFile(new URL('../public/games/i18n.js', import.meta.url), 'utf8');
  assert.ok(gameScript);
  const storage = new Map();

  function load(language) {
    const handlers = {};
    const drawing = {
      setTransform() {}, fillRect() {},
      createRadialGradient() { return { addColorStop() {} }; },
    };
    const nodes = Object.fromEntries(['c', 'tt', 'ds', 'go', 'ov', 'hud', 'sc', 'cb', 'ef'].map((id) => [id, {
      textContent: '', innerHTML: '', style: {}, classList: { add() {}, remove() {} },
    }]));
    nodes.c.getContext = () => drawing;
    nodes.c.addEventListener = (name, handler) => { handlers[name] = handler; };
    const context = vm.createContext({
      URLSearchParams, console, innerWidth: 800, innerHeight: 600, devicePixelRatio: 1,
      location: { search: `?lang=${language}` },
      document: {
        documentElement: {},
        getElementById: (id) => nodes[id],
        createElement: () => ({ getContext: () => drawing }),
      },
      localStorage: {
        getItem: (key) => storage.get(key) ?? null,
        setItem: (key, value) => storage.set(key, String(value)),
      },
      addEventListener() {}, requestAnimationFrame() {},
      performance: { now: () => 0 },
    });
    context.window = context;
    vm.runInContext(i18nScript, context);
    vm.runInContext(gameScript, context);
    return { context, nodes, handlers };
  }

  const tr = load('tr');
  assert.equal(tr.context.document.documentElement.lang, 'tr');
  assert.equal(tr.nodes.tt.textContent, 'DERİN IŞIK');
  tr.nodes.go.onclick();
  tr.handlers.pointermove({ clientX: 120, clientY: 80 });
  assert.equal(vm.runInContext('mx', tr.context), 120);
  assert.equal(vm.runInContext('my', tr.context), 80);
  tr.handlers.pointerdown({ clientX: 120, clientY: 80 });
  assert.equal(vm.runInContext('rg.length', tr.context), 1);
  vm.runInContext("P.vx=0;P.vy=0;mx=P.x;my=P.y;P.combo=4;P.cT=3;en=[];pl=[{x:P.x,y:P.y,vx:0,vy:0,r:6,h:190,ph:0,a:1}];upd(1/60)", tr.context);
  assert.equal(tr.nodes.sc.textContent, 20);
  assert.equal(tr.nodes.cb.textContent, 'x2 kombo · 5');
  vm.runInContext("P.score=321;P.e=25;P.inv=0;pl=[];rg=[];en=[{x:P.x,y:P.y,vx:0,vy:0,r:25,hp:2,t:0,hit:-1}];upd(1/60)", tr.context);
  assert.equal(tr.nodes.tt.textContent, 'IŞIĞIN SÖNDÜ');
  assert.match(tr.nodes.ds.innerHTML, /Skor: <b>321<\/b> · En iyi: <b>321<\/b>/);
  assert.equal(storage.get('derinisik'), '321');

  const en = load('en');
  assert.equal(en.context.document.documentElement.lang, 'en');
  assert.equal(en.nodes.tt.textContent, 'DEEP GLOW');
  assert.equal(en.nodes.go.textContent, 'Start diving');
  en.nodes.go.onclick();
  vm.runInContext("P.score=42;P.e=25;P.inv=0;pl=[];en=[{x:P.x,y:P.y,vx:0,vy:0,r:25,hp:2,t:0,hit:-1}];upd(1/60)", en.context);
  assert.equal(en.nodes.tt.textContent, 'YOUR LIGHT WENT OUT');
  assert.match(en.nodes.ds.innerHTML, /Score: <b>42<\/b> · Best: <b>321<\/b>/);
  assert.equal(en.nodes.go.textContent, 'Dive again');
  en.nodes.go.onclick();
  assert.equal(vm.runInContext('P.score', en.context), 0);
  assert.equal(vm.runInContext('P.e', en.context), 100);
  assert.equal(storage.get('derinisik'), '321');
});
