import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const html = await readFile(new URL('../public/games/coding/kodilab/index.html', import.meta.url), 'utf8');
const script = html.match(/<script>\s*([\s\S]*?)<\/script>/)?.[1];
assert.ok(script, 'KodiLab game script');
const marker = '            return specs.map((spec, idx) => {';
assert.equal(script.split(marker).length, 2, 'level definitions are available for validation');
const instrumented = script.replace(marker, `            globalThis.specs = specs;\n${marker}`);
const element = { classList: { add() {}, remove() {} } };
const context = vm.createContext({
  window: {},
  GameI18n: { language: 'tr' },
  document: { getElementById: () => element },
  setTimeout: (callback) => callback(),
  clearInterval() {},
  ui: { perfect: () => '' },
});
vm.runInContext(`${instrumented}
  soundEnabled = false;
  clearActiveHighlights = () => {};
  setKodiEyes = () => {};
  triggerDustPuff = () => {};
  updatePlayerDOM = () => {};
  renderLevelSelector = () => {};
  saveProgress = () => {};
  showResultModal = result => { globalThis.result = result; };
  globalThis.levels = LEVELS;
`, context);

function compileRoute(moves, allowRepeat) {
  const best = Array(moves.length + 1);
  best[moves.length] = { cost: 0, blocks: [] };
  for (let i = moves.length - 1; i >= 0; i--) {
    best[i] = { cost: 1 + best[i + 1].cost, blocks: [{ type: moves[i] }, ...best[i + 1].blocks] };
    if (!allowRepeat) continue;
    for (let length = 1; i + 2 * length <= moves.length; length++) {
      const body = moves.slice(i, i + length).join('');
      for (let count = 2; count <= 6 && i + count * length <= moves.length; count++) {
        if (moves.slice(i, i + count * length).join('') !== body.repeat(count)) continue;
        const rest = best[i + count * length];
        const cost = length + 1 + rest.cost;
        if (cost < best[i].cost) {
          best[i] = {
            cost,
            blocks: [{ type: 'REPEAT', count, children: [...body].map((type) => ({ type })) }, ...rest.blocks],
          };
        }
      }
    }
  }
  let id = 0;
  for (const block of best[0].blocks) {
    block.id = `test-${id++}`;
    for (const child of block.children || []) child.id = `test-${id++}`;
  }
  return best[0];
}

function executeProgram(index, program) {
  context.testIndex = index;
  context.testProgram = program;
  vm.runInContext(`
    currentLevelIndex = testIndex;
    programBlocks = testProgram;
    playerPos = { ...LEVELS[testIndex].start };
    executionQueue = buildExecutionQueue();
    executionIndex = 0;
    isRunning = true;
    globalThis.result = null;
    while (isRunning && executionIndex <= executionQueue.length) executeNextStep();
    globalThis.actualUsed = getTotalUsedBlocks();
    globalThis.actualSteps = executionIndex;
    globalThis.queueLength = executionQueue.length;
  `, context);
  return context.result;
}

test('all KodiLab levels have safe, three-star programs accepted by the game engine', async (t) => {
  assert.equal(context.levels.length, 50);
  for (let i = 0; i < context.levels.length; i++) {
    await t.test(`level ${i + 1}`, () => {
      const level = context.levels[i];
      const spec = context.specs[i];
      const inBounds = (r, c) => Number.isInteger(r) && Number.isInteger(c) && r >= 0 && r < 8 && c >= 0 && c < 8;
      const start = level.start;
      const goal = level.goal;
      assert.ok(inBounds(start.r, start.c), 'start inside board');
      assert.ok(inBounds(goal.r, goal.c), 'goal inside board');
      assert.notEqual(`${start.r},${start.c}`, `${goal.r},${goal.c}`, 'start differs from goal');
      assert.equal(level.grid[start.r][start.c], 'P', 'start is not a wall or trap');
      assert.equal(level.grid[goal.r][goal.c], 'P', 'goal is not a wall or trap');
      const hazards = new Set();
      for (const [r, c] of spec.hazards || []) {
        assert.ok(inBounds(r, c), 'trap inside board');
        assert.ok(!hazards.has(`${r},${c}`), 'traps do not overlap');
        hazards.add(`${r},${c}`);
        assert.equal(level.grid[r][c], 'H');
      }
      for (const [r, c] of spec.extraPaths || []) assert.ok(inBounds(r, c), 'extra path inside board');
      const positions = context.tracePath(spec.start, spec.moves).coords;
      for (const [r, c] of positions) {
        assert.ok(inBounds(r, c), 'defined route inside board');
        assert.equal(level.grid[r][c], 'P', 'defined route avoids walls and traps');
      }
      const solution = compileRoute(spec.moves, level.allowRepeat);
      assert.ok(solution.cost <= level.optimalBlocks, `${solution.cost} blocks exceeds ${level.optimalBlocks}`);
      for (const block of solution.blocks) {
        assert.ok(level.availableBlocks.includes(block.type));
        if (block.type === 'REPEAT') {
          assert.ok(block.count >= 2 && block.count <= 6);
          for (const child of block.children) assert.ok(level.availableBlocks.includes(child.type));
        }
      }

      assert.equal(executeProgram(i, solution.blocks)?.type, 'perfect', 'engine awards three stars');
      assert.equal(context.actualUsed, solution.cost, 'engine counts blocks as expected');
      assert.equal(context.actualSteps, context.queueLength, 'no commands remain after reaching the goal');
    });
  }
});

test('debugging instructions repair the supplied programs', () => {
  for (const [level, expected] of [[38, 'error'], [39, 'excess'], [40, 'error']]) {
    const program = structuredClone(context.specs[level - 1].initialProgram);
    assert.equal(executeProgram(level - 1, program)?.type, expected, `level ${level} initially needs repair`);
    if (level === 38) program.splice(1, 1);
    if (level === 39) program[0].count = 4;
    if (level === 40) program[0].children[1].type = 'D';
    assert.equal(executeProgram(level - 1, program)?.type, 'perfect', `level ${level} repair earns three stars`);
  }
});

test('specified loop instructions produce three-star programs', () => {
  const loop = (count, body) => ({ count, body });
  const examples = [
    [17, [loop(5, 'R')]], [18, [loop(5, 'D')]], [19, [loop(6, 'U')]],
    [20, [loop(6, 'L')]], [21, [loop(4, 'R'), 'D', 'D']],
    [22, [loop(4, 'R'), loop(4, 'U')]], [23, [loop(4, 'RD')]],
    [24, [loop(4, 'UR')]], [26, [loop(3, 'RRD')]],
    [27, [loop(4, 'D'), loop(4, 'R'), loop(4, 'U')]], [28, [loop(3, 'URDR')]],
    [29, [loop(3, 'UR'), loop(2, 'R')]], [35, [loop(3, 'UURR')]],
    [43, [loop(3, 'DRUR')]], [46, [loop(5, 'RU'), 'R']],
  ];
  for (const [level, blocks] of examples) {
    const program = blocks.map((block, i) => typeof block === 'string'
      ? { id: `block-${i}`, type: block }
      : {
          id: `block-${i}`,
          type: 'REPEAT',
          count: block.count,
          children: [...block.body].map((type, j) => ({ id: `block-${i}-${j}`, type })),
        });
    assert.equal(executeProgram(level - 1, program)?.type, 'perfect', `level ${level}`);
  }
});
