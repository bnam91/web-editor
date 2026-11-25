/* gf-convert-border.dom.spec.js — 그리드=프레임모드 7·8 칸 테두리 ⇄ 칸 프레임 Stroke(말뭉치 거절 1위 «칸 테두리» 49).
 * 기준: FigCraft StrokeProps(crates/doc/src/props.rs:84-97 — weight · sides [t,r,b,l] 프레임 전용 · dashes) · 앱 프레임 Stroke = 고른 한 값(dataset.borderWidth/Style/Color · prop-frame.js:699-715 · save-load.js:1853).
 * 바꿈 = 옛 칸이 네 변을 같게 긋는 꼴(박스 모드 · 행·열 간격 > 0) → 칸 프레임 stroke 한 값. 거절 = 변마다 다른 꼴(간격 0 의 맞닿은 선 한 겹 · 구분선 모드 edges).
 * 자: 칸 상자 ±1 · 칸 네 변 계산값(굵기·꼴·색) 같음 · 줄 상자 ±1 · 왕복 정규 모델 + dataset 칸 테두리 키 같음 · 변환 뒤 칸 stroke 를 바꾸면 되돌림 거절 · 거절은 DOM 무변.
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-border.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const T = (type, text, x) => ({ type, text, ...x });
const OPTS = {
  cols: [{ width: 1, bg: '#eeeeee', padding: 12, lines: [T('h2', '제목'), T('body', '본문', { marginTop: 8 })] }, { width: 2, align: 'center', lines: [T('label', '라벨')] }],
  rows: [{ height: 'auto' }, { height: 100 }],
  cells: [[{}, { bg: '#123456' }], [{ lines: [T('h3', '셋째')], radius: 8 }, { lines: [T('caption', '끝')] }]],
  gap: 16,
};
const BD = { cellBorderWidth: '3', cellBorderStyle: 'dashed', cellBorderColor: '#ff0000' };
async function scene(page, ds) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async ({ o, ds }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    const { block } = window.addGridBlock(o);
    Object.assign(block.dataset, { rowGap: '10', ...ds }); window.renderGridBlock(block);
    window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    return block.id;
  }, { o: OPTS, ds });
  return { errs, id };
}
const SNAP = `(root, cellSel, lineSel) => {
  const B = root.getBoundingClientRect(), z = B.width / root.offsetWidth;
  const rr = (e) => { const r = e.getBoundingClientRect(); return [(r.left - B.left) / z, (r.top - B.top) / z, r.width / z, r.height / z].map(Math.round); };
  const bd = (e) => { const s = getComputedStyle(e); return ['Top', 'Right', 'Bottom', 'Left'].map((q) => [s['border' + q + 'Width'], s['border' + q + 'Style'], s['border' + q + 'Color']].join(' ')).join(' | '); };
  return [...root.querySelectorAll(cellSel)].map((k) => ({ box: rr(k), bd: bd(k), lines: [...k.querySelectorAll(lineSel)].map(rr) }));
}`;
const snapOld = (page, id) => page.evaluate(({ id, SNAP }) => (0, eval)(SNAP)(document.getElementById(id).querySelector('.grd-inner'), ':scope > .grd-cell', ':scope > [data-line]'), { id, SNAP });
const snapNew = (page, id) => page.evaluate(({ id, SNAP }) => (0, eval)(SNAP)(document.getElementById(id), ':scope > [data-grid-cell="true"]', '.text-block [class^="tb-"], .gap-block'), { id, SNAP });
function diff(o, n) {
  const bad = [], near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 1);
  if (o.length !== n.length) return [`칸 수 ${o.length} ≠ ${n.length}`];
  o.forEach((k, i) => { const m = n[i];
    if (!near(k.box, m.box)) bad.push(`칸 ${i} 상자 ${k.box} ≠ ${m.box}`);
    if (k.bd !== m.bd) bad.push(`칸 ${i} 테두리 ${k.bd} ≠ ${m.bd}`);
    if (k.lines.length !== m.lines.length) return bad.push(`칸 ${i} 줄 수`);
    k.lines.forEach((l, j) => { if (!near(l, m.lines[j])) bad.push(`칸 ${i} 줄 ${j} ${l} ≠ ${m.lines[j]}`); }); });
  return bad;
}
const NORM = `(b) => { const m = window.getGridModel(b), ds = b.dataset;
  return { cols: m.cols.map((c) => c.width), rows: m.rows.map((r) => r.height), lines: m.cells.map((row) => row.map((c) => c.lines)),
    bd: [ds.cellBorderWidth, ds.cellBorderStyle, ds.cellBorderColor, ds.cellBorderEdges ?? null] }; }`;

test('K1 렌더 — 칸 상자·네 변 테두리·줄 상자 같음 · 칸 프레임 Stroke 칸(dataset.borderWidth/Style/Color) 채움', async ({ page }) => {
  const { errs, id } = await scene(page, BD);
  const before = await snapOld(page, id);
  expect(before[0].bd, '옛 칸이 네 변 긋는 장면').toBe(Array(4).fill('3px dashed rgb(255, 0, 0)').join(' | '));
  const r = await page.evaluate((id) => { const x = window.gfConvertGridToFrame(document.getElementById(id)); return { why: x.why || [], host: x.host ? x.host.id : null,
    ds: x.host ? [...x.host.children].filter((e) => e.dataset.gridCell === 'true').map((e) => [e.dataset.borderWidth, e.dataset.borderStyle, e.dataset.borderColor].join(' ')) : [] }; }, id);
  expect(r.why).toEqual([]);
  expect(diff(before, await snapNew(page, r.host))).toEqual([]);
  expect(r.ds).toEqual(Array(4).fill('3 dashed #ff0000'));
  expect(errs).toEqual([]);
});

test('K2 왕복 — 모델·dataset 칸 테두리 키 같음 · 변환 뒤 칸 stroke 를 바꾸면 되돌림 거절', async ({ page }) => {
  const { errs, id } = await scene(page, BD);
  const r = await page.evaluate(({ id, NORM }) => {
    const norm = (0, eval)(NORM), b0 = document.getElementById(id), m0 = norm(b0);
    const f = window.gfConvertGridToFrame(b0); if (!f.ok) return { why: f.why };
    const back = window.gfConvertFrameToGrid(f.host); if (!back.ok) return { why: back.why };
    const m1 = norm(back.block);
    const f2 = window.gfConvertGridToFrame(back.block);
    const cell = f2.host.querySelector('[data-grid-cell="true"]'); cell.style.border = '5px solid #000000';
    const no = window.gfConvertFrameToGrid(f2.host);
    return { why: [], m0, m1, no: no.ok, noWhy: (no.why || []).join(' ') };
  }, { id, NORM });
  expect(r.why).toEqual([]);
  expect(r.m1).toEqual(r.m0);
  expect(r.no).toBe(false);
  expect(r.noWhy).toContain('꾸밈을 바꾼 칸');
  expect(errs).toEqual([]);
});

for (const [name, ds, want] of [['간격 0(맞닿은 선 한 겹)', { ...BD, rowGap: '0', colGap: '0', gap: '0' }, '칸 테두리 변마다'], ['구분선 모드(edges)', { ...BD, cellBorderEdges: 'top,vsep' }, '칸 테두리 변마다']]) {
  test(`K3 거절 — ${name} · 이유 · DOM 무변`, async ({ page }) => {
    const { errs, id } = await scene(page, ds);
    const r = await page.evaluate((id) => { const b = document.getElementById(id), html = b.outerHTML, x = window.gfConvertGridToFrame(b); return { ok: x.ok, why: (x.why || []).join(' '), same: b.isConnected && b.outerHTML === html }; }, id);
    expect(r.ok).toBe(false);
    expect(r.why).toContain(want);
    expect(r.same).toBe(true);
    expect(errs).toEqual([]);
  });
}
