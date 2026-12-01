/* card-unify-rev1-toggle-marks.test.mjs — 79 독립 리뷰 1회차 ①(CONFIRMED · 지디 261202): ⌘/⇧ 로 블럭 고름을 바꿀 때 카드 표식(.cvb-cell-selected)이 남는다.
 *   editor.js toggleBlockSelect 가 그리드 줄(grdDropLineSelection)·파이 조각(.grb-pie-cell-selected) 표식은 걷는데 카드 표식은 안 걷었다
 *   (deselectAll → clearSelectionMarks 만 걷음). 장면: 카드 블럭 → 카드 하나 → 다른 블럭 ⌘/⇧, 또는 같은 블럭 카드 밖 ⌘.
 *   덧: A+B 여럿 고름에서 첫 Esc(canvas-block.js cvbClearCardSel)가 여럿 패널을 A 단일 카드 패널로 바꿨다 → 여럿이면 패널 손 0.
 *   피검 = 파일의 함수 몸통 «그대로»(sliceBlock) · 가짜 요소에 돌린다(사본 0). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { sliceBlock } = require('./_slice-block.js');

const ROOT = path.join(import.meta.dirname, '..', '..');
const ED = fs.readFileSync(path.join(ROOT, 'js/editor.js'), 'utf8');
const CB = fs.readFileSync(path.join(ROOT, 'js/blocks/canvas-block.js'), 'utf8');

function el(cls = [], extra = {}) {   // classList + class 속성 + closest 만 흉내
  const s = new Set(cls); let hasAttr = cls.length > 0;
  const e = {
    classList: { add: (c) => { s.add(c); hasAttr = true; }, remove: (...cs) => cs.forEach((c) => s.delete(c)), contains: (c) => s.has(c), get length() { return s.size; } },
    getAttribute: (n) => (n === 'class' && hasAttr ? [...s].join(' ') : null), removeAttribute: (n) => { if (n === 'class') hasAttr = false; },
    hasClassAttr: () => hasAttr, parentElement: null, closest: () => null, ...extra,
  };
  return e;
}
const marksIn = (all) => ({ querySelectorAll: (q) => all.filter((x) => (q.includes('cvb-cell-selected') && x.classList.contains('cvb-cell-selected')) || (q.includes('grb-pie-cell-selected') && x.classList.contains('grb-pie-cell-selected'))) });

test('T1 toggleBlockSelect — 다른 블럭 ⌘ 클릭 = 카드 표식 걷힘(표식만 있던 요소는 class 속성째)', () => {
  const card = el(['cvb-cell-selected']), other = el([]);
  const canvasEl = marksIn([card]);
  const win = { grdDropLineSelection() {}, syncSection() {} };
  const fn = new Function('canvasEl', 'window', '_getBlockLayerItem', '_isInFreeLayout', '_restoreFreeLayoutFrameSelected', '_updateMultiSelPanel', 'setTimeout',
    `let _lastClickedBlock = null; ${sliceBlock(ED, 'function toggleBlockSelect(block, sec)')}; return toggleBlockSelect;`)(
    canvasEl, win, () => null, () => false, () => {}, () => {}, () => {});
  fn(other, null);
  assert.equal(other.classList.contains('selected'), true, '[전제] ⌘ 클릭한 블럭이 고름에 들어감');
  assert.equal(card.classList.contains('cvb-cell-selected'), false, '★카드 표식이 남았다 — 여럿 고름인데 A 의 카드 칠·테가 보인다');
  assert.equal(card.hasClassAttr(), false, '표식만 있던 카드 요소에 빈 class="" 가 남았다');
});

test('T2 cvbClearCardSel — 여럿 고름(A+B)에서 Esc = 표식만 풀고 패널 손 0 · 홀로 고름이면 옛 그대로 카드 블럭 패널', () => {
  for (const [sole, wantPanel] of [[false, 0], [true, 1]]) {
    const block = el(['canvas-block', 'selected']);
    const card = el(['cvb-cell-selected'], { closest: () => block });
    let shown = 0;
    const doc = { querySelectorAll: () => [card] };
    const win = { lnEscLine() {}, grdIsSoleSelected: () => sole, showSimpleCardProperties: () => { shown++; } };
    const fn = new Function('document', 'window', `${sliceBlock(CB, 'function cvbClearCardSel()')}; return cvbClearCardSel;`)(doc, win);
    assert.equal(fn(), true, '[전제] 표식이 있으면 참');
    assert.equal(card.classList.contains('cvb-cell-selected'), false);
    assert.equal(shown, wantPanel, sole ? '홀로 고름 = 카드 블럭 패널(옛 그대로)' : '★여럿 고름인데 A 단일 패널로 바꿨다 — 여럿 패널 그대로여야');
  }
});
