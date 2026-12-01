/* card-unify-rev1-paste-marks.test.mjs — 79 독립 리뷰 1회차 ②(CONFIRMED · 지디 261202): 카드 고른 채 ⌘D = 사본에 카드 표식이 따라가고 원본에도 남는다.
 *   copySelected 가 블럭 raw HTML 을 복사 → class="cvb-cell-selected" 가 사본에 실림 → renderCanvas 가 표식을 다시 붙임 → 사본 패널이 카드 패널.
 *   붙인 뒤 고름을 사본으로 옮기는 한 자리 = editor.js _keepOnlyPastedSelected(.selected 만 옮겼다) → 여기서 카드 표식도 캔버스 전체에서 걷는다(원본·사본 둘 다).
 *   피검 = 파일의 함수 몸통 «그대로»(sliceBlock) · 가짜 요소에 돌린다. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { sliceBlock } = require('./_slice-block.js');

const ED = fs.readFileSync(path.join(path.join(import.meta.dirname, '..', '..'), 'js/editor.js'), 'utf8');

function el(cls = [], kids = []) {
  const s = new Set(cls); let hasAttr = cls.length > 0;
  const e = {
    kids, isConnected: true,
    classList: { add: (c) => { s.add(c); hasAttr = true; }, remove: (...cs) => cs.forEach((c) => s.delete(c)), contains: (c) => s.has(c), get length() { return s.size; }, [Symbol.iterator]: () => s[Symbol.iterator]() },
    getAttribute: (n) => (n === 'class' && hasAttr ? [...s].join(' ') : null), removeAttribute: (n) => { if (n === 'class') hasAttr = false; },
    hasClassAttr: () => hasAttr,
    contains: (x) => x === e || kids.some((k) => k.contains(x)),
    all: () => [e, ...kids.flatMap((k) => k.all())],
    querySelector: (q) => (q === '.selected' ? e.all().slice(1).find((x) => x.classList.contains('selected')) || null : null),
    closest: () => null,
  };
  return e;
}
const byClass = (root) => ({ querySelectorAll: (q) => { const c = q.replace(/^\./, ''); return root.all().filter((x) => x.classList.contains(c)); } });

test('P1 ⌘D 뒤 _keepOnlyPastedSelected — 원본·사본 카드 표식 둘 다 걷힘 · 고름 = 사본', () => {
  const origCard = el(['cvb-cell-selected']), copyCard = el(['cvb-cell-selected']);
  const orig = el(['canvas-block', 'selected'], [origCard]), copy = el(['canvas-block', 'selected'], [copyCard]);
  const canvas = el([], [orig, copy]);
  const win = {};
  const fn = new Function('canvasEl', 'window', `${sliceBlock(ED, 'function _keepOnlyPastedSelected(roots)')}; return _keepOnlyPastedSelected;`)(byClass(canvas), win);
  fn([copy]);
  assert.deepEqual([orig.classList.contains('selected'), copy.classList.contains('selected')], [false, true], '[전제] 고름이 사본으로 옮겨감');
  assert.equal(copyCard.classList.contains('cvb-cell-selected'), false, '★사본에 카드 표식이 따라갔다 — 사본 패널이 카드 패널');
  assert.equal(origCard.classList.contains('cvb-cell-selected'), false, '★원본 카드 칠·테가 남았다(원본은 고름에서 빠짐)');
  assert.equal(copyCard.hasClassAttr() || origCard.hasClassAttr(), false, '표식만 있던 카드 요소에 빈 class="" 가 남았다');
});
