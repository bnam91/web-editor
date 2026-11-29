/* table-span-grid-one.test.mjs — 0.9.14 테이블 리팩터 S1 «칸 셈 한 벌»(PLAN-0914-table-unify-261124 · 대성).
 * 병: 표의 rowspan/colspan → 논리 격자 셈이 «세 벌»(prop-table.js _tblGrid · table-cell-select.js buildGrid · export-figma-json.js _buildGrid).
 *   지금은 같은 셈이지만 한 곳만 고치면 조용히 갈라진다(열 정합·칸 고르기·Figma 열 수가 서로 다른 격자를 본다).
 * 자: G1 «빈 슬롯 건너뛰기» 셈(while (x[r][c] !== undefined) c++)이 js 안에 정확히 한 곳 = js/cell-span-grid.js
 *     G2 세 자리가 그 한 벌(window.cellSpanGrid)을 부른다
 *     G3~G6 한 벌의 행위(병합 없음 · rowspan · colspan · 사각 병합 · 넘친 rowspan · 열 수) — 가짜 tr(앱 0) */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const SKIP_RE = /while \([a-zA-Z_$][\w$]*\[r\]\[c\] !== undefined\) c\+\+/;

function jsFiles(dir) {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((d) => {
    const p = `${dir}/${d.name}`;
    return d.isDirectory() ? jsFiles(p) : (/\.m?js$/.test(d.name) ? [p] : []);
  });
}

test('G1 칸 셈(빈 슬롯 건너뛰기)이 js 안에 정확히 한 곳 = js/cell-span-grid.js', () => {
  const hits = jsFiles('js').filter((f) => SKIP_RE.test(read(f)));
  assert.deepEqual(hits, ['js/cell-span-grid.js']);
});

test('G2 세 자리가 한 벌을 부른다', () => {
  for (const f of ['js/props/prop-table.js', 'js/table-cell-select.js', 'js/io/export-figma-json.js']) {
    assert.match(read(f), /cellSpanGrid\.build\(/, `${f} 가 cellSpanGrid.build 를 안 부른다`);
  }
  assert.match(read('index.html'), /<script src="js\/cell-span-grid\.js"><\/script>[\s\S]*<script src="js\/table-cell-select\.js"><\/script>/, 'index.html 이 cell-span-grid.js 를 table-cell-select.js «앞»에 싣는다');
});

// 가짜 tr — children 에 {tagName, getAttribute} 만
const cell = (tag, rs, cs, name) => ({ tagName: tag, name, getAttribute: (k) => (k === 'rowspan' ? (rs == null ? null : String(rs)) : k === 'colspan' ? (cs == null ? null : String(cs)) : null) });
const tr = (...cells) => ({ children: cells });
const load = () => createRequire(import.meta.url)('../../js/cell-span-grid.js');
const names = (g) => g.map((row) => row.map((s) => (s ? `${s.cell.name}${s.isAnchor ? '*' : ''}` : '_')));

test('G3 병합 없음 = 물리 자리 그대로 · 열 수', () => {
  const { build, colCount } = load();
  const g = build([tr(cell('TH', null, null, 'a'), cell('TH', null, null, 'b')), tr(cell('TD', null, null, 'c'), cell('TD', null, null, 'd'))]);
  assert.deepEqual(names(g), [['a*', 'b*'], ['c*', 'd*']]);
  assert.equal(colCount(g), 2);
  assert.deepEqual({ ar: g[1][1].ar, ac: g[1][1].ac, phys: g[1][1].phys, rs: g[1][1].rs, cs: g[1][1].cs }, { ar: 1, ac: 1, phys: 1, rs: 1, cs: 1 });
});

test('G4 사각 병합(rowspan 2 · colspan 2) — 가려진 자리는 앵커를 가리키고 다음 행의 물리 칸은 밀린다', () => {
  const { build, colCount } = load();
  const g = build([
    tr(cell('TD', null, null, 'a'), cell('TD', 2, 2, 'M'), cell('TD', null, null, 'b')),
    tr(cell('TD', null, null, 'c'), cell('TD', null, null, 'd')),
  ]);
  assert.deepEqual(names(g), [['a*', 'M*', 'M', 'b*'], ['c*', 'M', 'M', 'd*']]);
  assert.deepEqual({ ar: g[1][2].ar, ac: g[1][2].ac, isAnchor: g[1][2].isAnchor }, { ar: 0, ac: 1, isAnchor: false });
  assert.equal(g[1][3].phys, 1);
  assert.equal(colCount(g), 4);
});

test('G5 넘친 rowspan(표 아래로) — 옛 셈 그대로 빈 행을 만든다 · 이상한 값(0·글자)은 1', () => {
  const { build } = load();
  const g = build([tr(cell('TD', 3, '0', 'a'), cell('TD', 'x', null, 'b'))]);
  assert.equal(g.length, 3);
  assert.deepEqual(names(g), [['a*', 'b*'], ['a'], ['a']]);
});

test('G6 TD/TH 아닌 자식은 건너뛴다(그림 행 x 단추 등)', () => {
  const { build } = load();
  const g = build([tr({ tagName: 'BUTTON', getAttribute: () => null }, cell('TD', null, null, 'a'))]);
  assert.deepEqual(names(g), [['a*']]);
  assert.equal(g[0][0].phys, 0);
});
