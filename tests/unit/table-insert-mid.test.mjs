/* table-insert-mid.test.mjs — 308 TABLE-INSERT-COL-MIDDLE-01 (가운데 열·행 끼우기 · 시트 꼴) + 193 곁 둘(맞춤법 잠금 · 머리띠 ⌫ 본문 병합 알림).
 *   진짜 소스를 떠내(table-handles.js insertCols/insertRows/insertAxis/permuteKeys/deleteCols/headMerges · prop-table.js _tblNewCell ·
 *   block-factory.js _shiftMergeSpan) 작은 가짜 DOM 에서 돌린다. 열 키 적용 문(__applyTableColRatio/Colors)은 «끝 패딩» 꼴만 흉내(진짜 = DOM spec).
 * 실행: node tests/run-unit.mjs tests/unit/table-insert-mid.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { sliceBlock } from './_slice-block.js';
import { stripComments } from './_strip-comments.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const require = createRequire(import.meta.url);
const cellSpanGrid = require(path.join(ROOT, 'js/cell-span-grid.js'));
const BF = read('js/block-factory.js'), PT = read('js/props/prop-table.js'), TH = read('js/table-handles.js');

class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.attrs = {}; this.children = []; this.parentNode = null; this.textContent = ''; this.style = { cssText: '', height: '' }; this.dataset = {}; this.className = ''; this.classList = { remove() {}, add() {} }; this.offsetHeight = 40; }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  removeAttribute(k) { delete this.attrs[k]; }
  appendChild(c) { c.remove(); c.parentNode = this; this.children.push(c); return c; }
  insertBefore(c, ref) { if (!ref) return this.appendChild(c); c.remove(); c.parentNode = this; this.children.splice(this.children.indexOf(ref), 0, c); return c; }
  remove() { const p = this.parentNode; if (!p) return; p.children.splice(p.children.indexOf(this), 1); this.parentNode = null; }
  get lastElementChild() { return this.children[this.children.length - 1] || null; }
  closest(sel) { for (let p = this; p; p = p.parentNode) if (p.tagName === sel.toUpperCase()) return p; return null; }
  _all(f) { const o = []; const w = (n) => n.children.forEach((c) => { if (f(c)) o.push(c); w(c); }); w(this); return o; }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  querySelectorAll(sel) {
    if (sel === 'thead > tr') return this._all((c) => c.tagName === 'TR' && c.parentNode.tagName === 'THEAD');
    if (sel === 'tr') return this._all((c) => c.tagName === 'TR');
    if (sel === 'tbody') return this._all((c) => c.tagName === 'TBODY');
    if (sel === '.tb-table') return this._all((c) => c.tagName === 'TABLE');
    throw new Error('가짜 DOM 이 모르는 셀렉터: ' + sel);
  }
}
/* head = [[글, colspan], …] · body = 행마다 [[글, colspan, rowspan], …] */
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
const logical = (b) => cellSpanGrid.colCount(cellSpanGrid.build(b.querySelectorAll('tr')));
const headOf = (b) => b.querySelector('thead > tr').children.map((th) => [th.textContent, Number(th.getAttribute('colspan') || 1)]);
const bodyOf = (b) => b.querySelector('tbody').children.map((tr) => tr.children.map((td) => [td.textContent, Number(td.getAttribute('colspan') || 1), Number(td.getAttribute('rowspan') || 1)]));

function load() {
  const parseRatio = new Function(`${sliceBlock(read('js/props/_helpers.js'), 'function parseRatio(')}\nreturn parseRatio;`)();
  const P = new Function(`${sliceBlock(BF, 'function _shiftMergeSpan(')}\n${sliceBlock(BF, 'function shiftMergedHeaderCols(')}\nreturn { _shiftMergeSpan, shiftMergedHeaderCols };`)();
  const doc = { createElement: (t) => new El(t) };
  const win = {
    cellSpanGrid, toasts: [], pushes: 0,
    showToast(m) { this.toasts.push(m); },
    __shiftMergeSpan: P._shiftMergeSpan, __shiftMergedHeaderCols: P.shiftMergedHeaderCols,
    /* 진짜 _applyColRatio/_applyColColors 의 «키» 몫만 — 모자라면 끝에 패딩(비율 1 · 색 기본 토큰) */
    __applyTableColRatio(b, raw) { b.dataset.colWidths = parseRatio(raw, logical(b)).join(':'); },
    __applyTableColColors(b, bg, fg) {
      const n = logical(b), pad = (a, v) => { a = a.slice(0, n); while (a.length < n) a.push(v); return a; };
      b.dataset.colBgs = pad(bg ?? (b.dataset.colBgs || '').split(','), 'BG').join(',');
      b.dataset.colFgs = pad(fg ?? (b.dataset.colFgs || '').split(','), 'FG').join(',');
    },
    applyTableColHighlight() {},
  };
  const newCell = new Function('window', 'document', '_makeImgCellPlaceholder', '_bindTableRowImg',
    `${sliceBlock(PT, 'function _tblNewCell(')}\nreturn _tblNewCell;`)(win, doc, () => new El('div'), () => {});
  win.__tblNewCell = newCell;
  const src = [
    'const MAX_COLS = 32, MAX_ROWS = 500;',
    "const table = (b) => b.querySelector('.tb-table');",
    "const bodyRows = (b) => [...(table(b)?.querySelector('tbody')?.children || [])];",
    'const toast = (m) => window.showToast(m);',
    'const commit = (b, fn) => { if (fn() === false) return false; window.pushes++; return true; };',
    sliceBlock(TH, 'function headMerges('),
    sliceBlock(TH, 'function permuteKeys('),
    sliceBlock(TH, 'function deleteCols('),
    sliceBlock(TH, 'function insertCols('),
    sliceBlock(TH, 'function insertRows('),
    sliceBlock(TH, 'function insertAxis('),
    'return { insertAxis, deleteCols };',
  ].join('\n');
  return { win, ...new Function('window', 'document', src)(win, doc) };
}

test('I1 열 넣기 — 왼쪽(0) · 가운데(1) · 오른쪽 끝(n) · 새 열 = 헤더 «항목» · 본문 빈 칸 · ⌘Z 한 칸(commit 한 번)', () => {
  for (const [at, head] of [[0, ['항목', 'A', 'B', 'C']], [1, ['A', '항목', 'B', 'C']], [3, ['A', 'B', 'C', '항목']]]) {
    const { win, insertAxis } = load();
    const b = makeTable([['A'], ['B'], ['C']], [[['a'], ['b'], ['c']], [['d'], ['e'], ['f']]]);
    assert.equal(insertAxis(b, 'col', at), true);
    assert.deepEqual(headOf(b).map(([t]) => t), head, `at=${at}`);
    assert.equal(bodyOf(b)[0][at][0], '', '본문 새 칸은 빈 칸');
    assert.equal(logical(b), 4);
    assert.equal(win.pushes, 1, '이력 한 칸');
  }
});

test('I2 헤더 병합 «안» 끼움 = 늘어남(글은 앵커 그대로) · 왼끝/오른끝 = 무변(밀림만) · mergedHeaderCols 같이', () => {
  const mk = () => makeTable([['A'], ['합', 2], ['D']], [[['a'], ['b'], ['c'], ['d']]]);   // 합 = 열 1~2
  let L = load(), b = mk();
  L.insertAxis(b, 'col', 2);   // 안
  assert.deepEqual(headOf(b), [['A', 1], ['합', 3], ['D', 1]]);
  assert.equal(b.dataset.mergedHeaderCols, '[[1,3]]');
  assert.deepEqual(bodyOf(b)[0].map(([t]) => t), ['a', 'b', '', 'c', 'd']);
  L = load(); b = mk();
  L.insertAxis(b, 'col', 1);   // 왼끝
  assert.deepEqual(headOf(b), [['A', 1], ['항목', 1], ['합', 2], ['D', 1]]);
  assert.equal(b.dataset.mergedHeaderCols, '[[2,2]]');
  L = load(); b = mk();
  L.insertAxis(b, 'col', 3);   // 오른끝
  assert.deepEqual(headOf(b), [['A', 1], ['합', 2], ['항목', 1], ['D', 1]]);
  assert.equal(b.dataset.mergedHeaderCols, '[[1,2]]');
});

test('I3 본문 colspan «안» = 늘어남 · rowspan 으로 덮인 행도 새 칸 없이 · 경계 = 무변', () => {
  const L = load();
  // 행0: [a][합 cs2 rs2][d] · 행1: [e][   덮임   ][h]
  const b = makeTable([['A'], ['B'], ['C'], ['D']], [[['a'], ['합', 2, 2], ['d']], [['e'], ['h']]]);
  L.insertAxis(b, 'col', 2);
  assert.deepEqual(bodyOf(b), [[['a', 1, 1], ['합', 3, 2], ['d', 1, 1]], [['e', 1, 1], ['h', 1, 1]]]);
  assert.equal(logical(b), 5);
  const L2 = load(), b2 = makeTable([['A'], ['B'], ['C'], ['D']], [[['a'], ['합', 2], ['d']]]);
  L2.insertAxis(b2, 'col', 3);   // 오른끝
  assert.deepEqual(bodyOf(b2), [[['a', 1, 1], ['합', 2, 1], ['', 1, 1], ['d', 1, 1]]]);
});

test('I4 행 넣기 — 위(at) · 아래(at+1) · rowspan «안» = 늘어남 · 그 열엔 새 칸 없음 · 경계 = 무변', () => {
  const mk = () => makeTable([['A'], ['B']], [[['합', 1, 2], ['b']], [['d']], [['e'], ['f']]]);   // 합 = 행 0~1
  let L = load(), b = mk();
  L.insertAxis(b, 'row', 1);   // 안 (행1 위)
  assert.deepEqual(bodyOf(b), [[['합', 1, 3], ['b', 1, 1]], [['', 1, 1]], [['d', 1, 1]], [['e', 1, 1], ['f', 1, 1]]]);
  L = load(); b = mk();
  L.insertAxis(b, 'row', 2);   // 아래 끝 경계(행1 아래)
  assert.deepEqual(bodyOf(b), [[['합', 1, 2], ['b', 1, 1]], [['d', 1, 1]], [['', 1, 1], ['', 1, 1]], [['e', 1, 1], ['f', 1, 1]]]);
  L = load(); b = mk();
  L.insertAxis(b, 'row', 0);   // 맨 위
  assert.equal(bodyOf(b)[0].length, 2);
  assert.equal(bodyOf(b)[1][0][2], 2, '병합은 밀리기만');
  assert.equal(L.win.pushes, 1);
});

test('I5 열 키가 같이 움직인다 — colWidths · colBgs/colFgs · highlightCol (새 열 = 끝 추가와 같은 값: 비율 1 · 기본 색)', () => {
  const L = load();
  const b = makeTable([['A'], ['B'], ['C']], [[['a'], ['b'], ['c']]]);
  Object.assign(b.dataset, { colWidths: '2:3:4', style: 'colored', colBgs: 'r,g,b', colFgs: 'R,G,B', highlightCol: '2' });
  L.insertAxis(b, 'col', 1);
  assert.equal(b.dataset.colWidths, '2:1:3:4');
  assert.equal(b.dataset.colBgs, 'r,BG,g,b');
  assert.equal(b.dataset.colFgs, 'R,FG,G,B');
  assert.equal(b.dataset.highlightCol, '3');
});

test('I6 상한 — 32열·500행이면 알림 띄우고 아무것도 안 바꿈', () => {
  const L = load();
  const b = makeTable(Array.from({ length: 32 }, (_, i) => [String(i)]), [Array.from({ length: 32 }, () => ['x'])]);
  assert.equal(L.insertAxis(b, 'col', 5), false);
  assert.equal(logical(b), 32);
  assert.equal(L.win.pushes, 0);
  assert.equal(L.win.toasts.length, 1);
  const b2 = makeTable([['A']], Array.from({ length: 500 }, () => [['x']]));
  assert.equal(L.insertAxis(b2, 'row', 3), false);
  assert.equal(b2.querySelector('tbody').children.length, 500);
  assert.equal(L.win.toasts.length, 2);
});

test('S1 193① 맞춤법 — «…우어/…기어 주세요» 0건 · refuse 동사는 모두 _EO 표에 있다(어간+어 덧붙이기 없음)', () => {
  const files = [];
  const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).forEach((e) => {
    if (e.isDirectory()) { if (!/vendor|node_modules/.test(e.name)) walk(path.join(d, e.name)); } else if (e.name.endsWith('.js')) files.push(path.join(d, e.name));
  });
  walk('js');
  for (const f of files) assert.doesNotMatch(stripComments(read(f)), /(우어|기어) 주세요/, f);   // 주석의 «옛 …» 기록은 빼고 쓰이는 글만
  const eo = sliceBlock(TH, 'const _EO = {');
  const verbs = [...TH.matchAll(/refuse\([^)]*'([가-힣]+)'\)/g)].map((m) => m[1]);
  assert.ok(verbs.length >= 2);
  for (const v of verbs) assert.match(eo, new RegExp(`${v}:`), `_EO 에 ${v}`);
  assert.doesNotMatch(TH, /verb \+ '어'/, '어간+어 덧붙이기가 남으면 새 동사가 «…어 주세요»로 샌다');
});

test('S2 193② 머리띠 ⌫ — 본문 병합이 줄면/사라지면 알림(피커 낱말에서 «헤더 » 뺀 것)', () => {
  let L = load(), b = makeTable([['A'], ['B'], ['C'], ['D']], [[['합', 3], ['d']]]);
  L.deleteCols(b, 1, 1);
  assert.deepEqual(bodyOf(b), [[['합', 2, 1], ['d', 1, 1]]]);
  assert.deepEqual(L.win.toasts, ['병합을 열 수에 맞춰 줄였어요 · ⌘Z 로 되돌릴 수 있어요']);
  L = load(); b = makeTable([['A'], ['B'], ['C']], [[['합', 2], ['c']]]);
  L.deleteCols(b, 0, 1);
  assert.deepEqual(bodyOf(b), [[['합', 1, 1], ['c', 1, 1]]]);
  assert.deepEqual(L.win.toasts, ['지운 열에 걸친 병합이 사라졌어요 · ⌘Z 로 되돌릴 수 있어요']);
  L = load(); b = makeTable([['A'], ['B'], ['C']], [[['a'], ['b'], ['c']]]);
  L.deleteCols(b, 0, 1);
  assert.deepEqual(L.win.toasts, [], '병합 없으면 조용');
});

test('S3 머리띠 ⌫ 헤더 병합 알림은 그대로(피커와 같은 낱말)', () => {
  const L = load(), b = makeTable([['합', 2], ['C']], [[['a'], ['b'], ['c']]]);
  L.deleteCols(b, 0, 1);
  assert.deepEqual(L.win.toasts, ['지운 열에 걸친 헤더 병합이 사라졌어요 · ⌘Z 로 되돌릴 수 있어요']);
});

test('W1 배선 — window.tblInsertAxis 노출 · 머리띠 우클릭 = 블럭 메뉴 · 메뉴 두 항목(넣기 앞/뒤)', () => {
  assert.match(TH, /window\.tblInsertAxis = insertAxis;/);
  assert.match(TH, /'contextmenu'/);
  const html = read('index.html');
  assert.match(html, /id="bcm-tbl-ins-before"/);
  assert.match(html, /id="bcm-tbl-ins-after"/);
  for (const t of ['Insert column left', 'Insert column right', 'Insert row above', 'Insert row below'])   // ★낱말 갈음(#424 BCM2 · 89c151baa)
    assert.ok(BF.includes(t), t);
  assert.match(BF, /tblInsertAxis\?\.\(/);
});
