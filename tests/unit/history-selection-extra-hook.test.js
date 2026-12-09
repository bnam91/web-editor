/* history-selection-extra-hook.test.js — 대성 ⑦ 79 · history 고름 확장 훅 둘(captureSelectionExtra · restoreSelectionExtra)
 *
 * 새 그리드 칸·호스트 고름은 CANVAS_SEL_BLOCKS_AND_SHAPE 에 없어 _captureSelection 이 못 잡았다(⌘Z 뒤 고름 풀림).
 * js/history.js 의 두 함수 몸통을 떼어 스텁 document/window 위에서 «실제로» 돌린다.
 *   ① 훅 없음 → 옛 그대로(블럭 고름 0 = null · 1 = { blockIds })
 *   ② 훅 있음 → 블럭 고름 0 일 때 훅 값을 그대로 돌려줌 · 블럭 고름 1 이면 훅을 안 부름
 *   ③ 복원: 훅이 true 면 일반 갈래(selected·패널·핸들)를 안 탐 · false/없음이면 옛 갈래
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const SRC = fs.readFileSync(path.join(__dirname, '..', '..', 'js', 'history.js'), 'utf8');

function extractFn(src, name) {
  const m = new RegExp('function\\s+' + name + '\\s*\\(').exec(src);
  if (!m) throw new Error('함수를 못 찾았다: ' + name);
  let i = src.indexOf('{', m.index + m[0].length), b = 0;
  const start = m.index;
  for (; i < src.length; i++) {
    if (src[i] === '{') b++;
    else if (src[i] === '}') { b--; if (b === 0) { i++; break; } }
  }
  return src.slice(start, i);
}

const CAPTURE = extractFn(SRC, '_captureSelection');
const RESTORE = extractFn(SRC, '_restoreSelection');

function env({ selectedBlocks = 0, hooks = {} } = {}) {
  const calls = [];
  const blk = { id: 'b1', classList: { contains: () => false, add: (c) => calls.push('add:' + c) }, closest: () => null };
  const cell = { id: 'g1', classList: { contains: () => false, add: (c) => calls.push('add:' + c) }, closest: () => null };
  const byId = { b1: blk, g1: cell };
  const canvas = {
    querySelector: () => null,
    querySelectorAll: () => (selectedBlocks ? [blk] : []),
    contains: (e) => Object.values(byId).includes(e),
  };
  const document = { getElementById: (id) => (id === 'canvas' ? canvas : byId[id] || null), querySelector: () => null };
  const window = {
    CANVAS_SEL_BLOCKS_AND_SHAPE: '.x.selected',
    openPanelForBlock: () => calls.push('panel'),
    showHandlesFor: () => calls.push('handles'),
    ...hooks,
  };
  const run = new Function('document', 'window', 'console',
    'let _leavingUnfold = null, _leavingSelection = null, _undoActionSel = null;\n'
    + CAPTURE + '\n' + RESTORE + '\nreturn { _captureSelection, _restoreSelection };');
  return { calls, ...run(document, window, { warn: (...a) => calls.push('warn:' + a.join(' ')) }) };
}

test('H0 뗀 몸통에 훅 두 줄이 있다(빈 추출의 초록 아님)', () => {
  assert.match(CAPTURE, /window\.captureSelectionExtra\?\.\(\)/);
  assert.match(RESTORE, /window\.restoreSelectionExtra\?\.\(el, src\)/);
});

test('H1 훅 없음 — 캡처는 옛 그대로', () => {
  assert.equal(env({ selectedBlocks: 0 })._captureSelection(), null);
  assert.deepEqual(env({ selectedBlocks: 1 })._captureSelection(), { blockIds: ['b1'] });
});

test('H2 훅 있음 — 블럭 고름 0 이면 훅 값 · 1 이면 훅 안 부름', () => {
  let n = 0;
  const extra = { blockIds: ['g1'], ngCell: { r: 0, c: 1 } };
  const hooks = { captureSelectionExtra: () => { n++; return extra; } };
  assert.equal(env({ selectedBlocks: 0, hooks })._captureSelection(), extra);
  assert.deepEqual(env({ selectedBlocks: 1, hooks })._captureSelection(), { blockIds: ['b1'] });
  assert.equal(n, 1, '블럭 고름이 있을 때도 훅을 불렀다');
  assert.equal(env({ selectedBlocks: 0, hooks: { captureSelectionExtra: () => undefined } })._captureSelection(), null);
});

test('H3 복원 — 훅 없음이면 옛 갈래(selected·패널·핸들)', () => {
  const e = env();
  e._restoreSelection({ blockIds: ['b1'] });
  assert.deepEqual(e.calls, ['add:selected', 'panel', 'handles']);
});

test('H4 복원 — 훅이 true 면 일찍 돌아감 · el·src 를 받음 · false 면 옛 갈래', () => {
  const seen = [];
  const snap = { blockIds: ['g1'], ngCell: { r: 0, c: 1 } };
  const on = env({ hooks: { restoreSelectionExtra: (el, src) => { seen.push([el.id, src]); return true; } } });
  on._restoreSelection(snap);
  assert.deepEqual(on.calls, []);
  assert.equal(seen.length, 1);
  assert.equal(seen[0][0], 'g1');
  assert.equal(seen[0][1], snap);
  const off = env({ hooks: { restoreSelectionExtra: () => false } });
  off._restoreSelection({ blockIds: ['b1'] });
  assert.deepEqual(off.calls, ['add:selected', 'panel', 'handles']);
});
