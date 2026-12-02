/* table-merge-push.test.mjs — 표 열·행 ± 때 «합친 칸 밀어주기»(0.9.14 jj/0914-table-merge-push · 대성 ⑵ · 현빈 17:36)
 *   규칙 = 구글 스프레드시트: 합친 범위 «안» 끼움 = 늘어남 · 걸친 칸 지움 = 줄어듦(다 지우면 사라짐) · 경계 바깥(오른끝 뒤) 끼움 = 무변 · 왼끝 앞 끼움 = 통째로 밀림.
 *   옛: 열 수가 바뀌면 mergedHeaderCols 를 통째로 지웠고(prop-table.js _tblResizeTo) · 본문 병합이 있으면 칸 수 바꾸기를 거절했다.
 *   U1 = 순수 규칙(block-factory.js _shiftMergeSpan · shiftMergedHeaderCols) · U2~U6 = 진짜 _tblResizeTo(소스에서 떠냄)를 작은 가짜 DOM 에서 돌림.
 * 실행: node tests/run-unit.mjs tests/unit/table-merge-push.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { sliceBlock } from './_slice-block.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const require = createRequire(import.meta.url);
const cellSpanGrid = require(path.join(ROOT, 'js/cell-span-grid.js'));

const BF = read('js/block-factory.js'), PT = read('js/props/prop-table.js');
const pure = () => {
  const src = `${sliceBlock(BF, 'function _shiftMergeSpan(')}\n${sliceBlock(BF, 'function shiftMergedHeaderCols(')}\nreturn { _shiftMergeSpan, shiftMergedHeaderCols };`;
  return new Function(src)();
};

/* ── 가짜 DOM(이 문이 쓰는 표면만) ── */
class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.attrs = {}; this.children = []; this.parentNode = null; this.textContent = ''; this.style = { cssText: '' }; this.dataset = {}; this.className = ''; this.classList = { remove() {}, add() {} }; }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  removeAttribute(k) { delete this.attrs[k]; }
  appendChild(c) { c.remove(); c.parentNode = this; this.children.push(c); return c; }
  remove() { const p = this.parentNode; if (!p) return; p.children.splice(p.children.indexOf(this), 1); this.parentNode = null; }
  after(n) { const p = this.parentNode; n.remove(); p.children.splice(p.children.indexOf(this) + 1, 0, n); n.parentNode = p; }
  get lastElementChild() { return this.children[this.children.length - 1] || null; }
  get nextElementSibling() { const p = this.parentNode; return (p && p.children[p.children.indexOf(this) + 1]) || null; }
  cloneNode() { const e = new El(this.tagName); e.attrs = { ...this.attrs }; e.style = { cssText: this.style.cssText }; e.className = this.className; return e; }
  closest(sel) { for (let p = this; p; p = p.parentNode) if (p.tagName === sel.toUpperCase()) return p; return null; }
  _all(f) { const o = []; const w = (n) => n.children.forEach((c) => { if (f(c)) o.push(c); w(c); }); w(this); return o; }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  querySelectorAll(sel) {
    if (sel === ':scope > tr') return this.children.filter((c) => c.tagName === 'TR');
    if (sel === 'thead > tr') return this._all((c) => c.tagName === 'TR' && c.parentNode.tagName === 'THEAD');
    if (sel === 'tr') return this._all((c) => c.tagName === 'TR');
    if (sel === 'tbody') return this._all((c) => c.tagName === 'TBODY');
    if (sel === '.tb-table') return this._all((c) => c.tagName === 'TABLE');
    throw new Error('가짜 DOM 이 모르는 셀렉터: ' + sel);
  }
}
/* 표 만들기 — head = [['A',1],['B',3],…](글, colspan) · body = 행마다 [[글, colspan, rowspan], …] */
function makeTable(head, body) {
  const block = new El('div'), table = new El('table'), thead = new El('thead'), tbody = new El('tbody');
  block.appendChild(table); table.appendChild(thead); table.appendChild(tbody);
  const htr = thead.appendChild(new El('tr'));
  let c = 0; const hm = [];
  for (const [t, n = 1] of head) { const th = htr.appendChild(new El('th')); th.textContent = t; if (n > 1) { th.setAttribute('colspan', n); hm.push([c, n]); } c += n; }
  if (hm.length) block.dataset.mergedHeaderCols = JSON.stringify(hm);
  for (const row of body) {
    const tr = tbody.appendChild(new El('tr'));
    for (const [t, cs = 1, rs = 1] of row) { const td = tr.appendChild(new El('td')); td.textContent = t; if (cs > 1) td.setAttribute('colspan', cs); if (rs > 1) td.setAttribute('rowspan', rs); }
  }
  return block;
}
function resizer() {
  const win = { cellSpanGrid, toasts: [], showToast(m) { this.toasts.push(m); }, pushHistory() {}, scheduleAutoSave() {}, tblClearSelection() {} };
  const P = pure();
  win.__shiftMergeSpan = P._shiftMergeSpan; win.__shiftMergedHeaderCols = P.shiftMergedHeaderCols;
  const doc = { createElement: (t) => new El(t) };
  const src = `${sliceBlock(PT, 'function _tblGrid(')}\n${sliceBlock(PT, 'function _tblLogicalColCount(')}\n${sliceBlock(PT, 'function _tblBodyHasMerge(')}\n${sliceBlock(PT, 'function _tblNewCell(')}\n${sliceBlock(PT, 'function _tblResizeTo(')}\nreturn _tblResizeTo;`;
  const fn = new Function('window', 'document', '_makeImgCellPlaceholder', '_bindTableRowImg', '_applyColRatio', '_applyColColors', src)(win, doc, () => new El('div'), () => {}, () => {}, () => {});
  return { win, fn };
}
const headOf = (b) => b.querySelector('thead > tr').children.map((th) => [th.textContent, Number(th.getAttribute('colspan') || 1)]);
const bodyOf = (b) => b.querySelector('tbody').children.map((tr) => tr.children.map((td) => [td.textContent, Number(td.getAttribute('colspan') || 1), Number(td.getAttribute('rowspan') || 1)]));
const logical = (b) => cellSpanGrid.colCount(cellSpanGrid.build(b.querySelectorAll('tr')));

test('U1 순수 규칙 — 안 끼움 = 늘어남 · 왼끝 앞 = 밀림 · 오른끝 뒤 = 무변 · 걸친 지움 = 줄어듦 · 다 지움 = 사라짐 · 앞 지움 = 당겨짐', () => {
  const { _shiftMergeSpan: f, shiftMergedHeaderCols: g } = pure();
  assert.deepEqual(f(1, 3, 2, 1), [1, 4], '안(2)에 하나 = 늘어남');
  assert.deepEqual(f(1, 3, 1, 2), [3, 3], '왼끝 앞(1)에 둘 = 통째로 밀림');
  assert.deepEqual(f(1, 3, 4, 1), [1, 3], '오른끝 뒤(4) = 무변(바깥)');
  assert.deepEqual(f(1, 3, 3, -2), [1, 2], '3·4 지움 → 걸친 3 하나만큼 줄어듦');
  assert.deepEqual(f(1, 3, 0, -2), [0, 2], '0·1 지움 → 걸친 1 하나 줄고 왼쪽으로 당겨짐');
  assert.deepEqual(f(1, 3, 1, -3), [1, 0], '1~3 다 지움 = 사라짐');
  assert.deepEqual(f(4, 2, 0, -1), [3, 2], '앞(0) 지움 = 통째로 당겨짐');
  assert.deepEqual(g([[0, 2], [2, 3]], 3, -2), [[0, 2]], '둘째가 한 칸만 남아 빠짐(n<2) · 첫째 무변');
  const src = [[1, 3]]; g(src, 2, 1); assert.deepEqual(src, [[1, 3]], '원본 손 0');
});

test('U2 헤더 합친 칸 — 끝 열 하나 지움(바깥) = 무변 · 걸친 끝 지움 = 줄어듦 · 다 지움 = 사라짐(옛 = 통째 지움)', () => {
  const { fn } = resizer();
  const mk = () => makeTable([['A'], ['B', 3], ['E']], [[['a'], ['b'], ['c'], ['d'], ['e']]]);
  let b = mk(); assert.equal(fn(b, 4, 1), true);
  assert.deepEqual([headOf(b), b.dataset.mergedHeaderCols], [[['A', 1], ['B', 3]], '[[1,3]]'], '끝 E 열만 지움 → 합친 B~D 그대로');
  b = mk(); fn(b, 3, 1);
  assert.deepEqual([headOf(b), b.dataset.mergedHeaderCols], [[['A', 1], ['B', 2]], '[[1,2]]'], 'D·E 지움 → 걸친 D 만큼 줄어듦(글 B 그대로)');
  b = mk(); fn(b, 2, 1);
  assert.deepEqual([headOf(b), b.dataset.mergedHeaderCols], [[['A', 1], ['B', 1]], undefined], '한 칸만 남음 → 합친 칸 아님(키 지움)');
  assert.equal(logical(b), 2);
});

test('U3 헤더 — 끝에 열 더함 = 합친 칸 오른끝 뒤(바깥) = 무변 · 새 칸 = «항목»', () => {
  const { fn } = resizer();
  const b = makeTable([['A'], ['B', 3], ['E']], [[['a'], ['b'], ['c'], ['d'], ['e']]]);
  fn(b, 7, 1);
  assert.deepEqual(headOf(b), [['A', 1], ['B', 3], ['E', 1], ['항목', 1], ['항목', 1]]);
  assert.equal(b.dataset.mergedHeaderCols, '[[1,3]]');
  const c = makeTable([['A'], ['B', 4]], [[['a'], ['b'], ['c'], ['d'], ['e']]]);
  fn(c, 6, 1);
  assert.deepEqual([headOf(c), c.dataset.mergedHeaderCols], [[['A', 1], ['B', 4], ['항목', 1]], '[[1,4]]'], '합친 칸이 끝 열까지일 때 끝에 더함 = 오른끝 뒤 = 안 늘어남');
  assert.equal(logical(c), 6);
});

test('U4 본문 합친 칸(열 축) — 걸친 끝 지움 = colspan 줄어듦 · 범위 밖 칸 지움 · 더함 = 행마다 끝에(rowspan 덮인 행 포함)', () => {
  const { fn } = resizer();
  const b = makeTable([['A'], ['B'], ['C'], ['D']], [[['x'], ['y', 3]], [['p'], ['q'], ['r'], ['s']]]);
  fn(b, 2, 2);
  assert.deepEqual(bodyOf(b), [[['x', 1, 1], ['y', 1, 1]], [['p', 1, 1], ['q', 1, 1]]], 'y(1~3) → 1 만 남음 = colspan 걷힘 · r·s 지움');
  const c = makeTable([['A'], ['B']], [[['m', 1, 2], ['n']], [['o']]]);
  fn(c, 3, 2);
  assert.deepEqual(bodyOf(c), [[['m', 1, 2], ['n', 1, 1], ['', 1, 1]], [['o', 1, 1], ['', 1, 1]]]);
  assert.equal(logical(c), 3, '★rowspan 으로 덮인 행도 끝 자리에 새 칸');
});

test('U5 본문 합친 칸(행 축) — 끝 행 지움이 rowspan 에 걸치면 줄어듦 · 다 지우면 rowspan 걷힘 · 옛 «거절» 없음', () => {
  const { fn, win } = resizer();
  const b = makeTable([['A'], ['B']], [[['m', 1, 3], ['n']], [['o']], [['p']]]);
  assert.equal(fn(b, 2, 2), true, '★옛 = 「셀 병합을 해제한 뒤 칸 수를 바꾸세요」 거절');
  assert.deepEqual(bodyOf(b), [[['m', 1, 2], ['n', 1, 1]], [['o', 1, 1]]]);
  fn(b, 2, 1);
  assert.deepEqual(bodyOf(b), [[['m', 1, 1], ['n', 1, 1]]]);
  assert.ok(!win.toasts.some((t) => /해제한 뒤/.test(t)));
});

test('U6 배선 — _tblResizeTo 가 시트 규칙 한 벌(block-factory)을 부르고 · 헤더 병합 통째 지움·본문 병합 거절 옛 줄 없음 · 죽은 _clearMergesIfAny 없음', () => {
  const body = sliceBlock(PT, 'function _tblResizeTo(');
  assert.match(body, /window\.__shiftMergeSpan/);
  assert.match(body, /window\.__shiftMergedHeaderCols\(/);
  assert.doesNotMatch(body, /셀 병합을 해제한 뒤 칸 수/);
  assert.doesNotMatch(body, /열 수가 바뀌어 헤더 병합을 풀었어요/);
  assert.doesNotMatch(PT, /_clearMergesIfAny/);
  assert.match(BF, /window\.__shiftMergeSpan = _shiftMergeSpan/);
});
