/* gf-convert-lines.dom.spec.js — 그리드=프레임모드 7·8 «칸 사이 줄»(말뭉치 거절 37) → 호스트 data-grid-lines col/row · «블럭 외곽선» → 호스트 프레임 Stroke.
 * 기준: PLAN ③ 표 «col/rowRule* → data-grid-lines» · 새 그리드 칸 선 모델(js/frame-grid.js:81-176 · 손 0) · 앱 프레임 Stroke = 네 변 한 값(prop-frame.js:699-715).
 *   칸 사이 줄 = 옛도 «겹친 층»(칸 안 absolute div · grid-block.js:386) ↔ 새 .fg-lines 층 — 상자 모델 무관. 외곽선 = 옛 블럭 자기 border(내용을 민다) ↔ 호스트 border(같이 민다).
 * 자: 옛 줄 div 사각형 ≡ 새 층 선 사각형(±1 · 색) · 칸·줄 상자 ±1(바깥 상자 기준) · 외곽선 네 변 계산값 같음 · 왕복 = 모델 + dataset 줄·외곽선 키 같음 ·
 *     변환 뒤 칸 선·호스트 Stroke 를 바꾸면 되돌림 거절 · 거절(굵기 20 넘음 · 여러 행 합친 칸 옆 «칸마다» 경계 · 외곽선 일부 변)은 이유 + DOM 무변.
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-lines.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const T = (type, text, x) => ({ type, text, ...x });
const OPTS = {
  cols: [{ width: 1, bg: '#eeeeee', padding: 12, lines: [T('h2', '제목')] }, { width: 2, lines: [T('label', '라벨')] }, { width: 1, lines: [T('body', '셋')] }],
  rows: [{ height: 'auto' }, { height: 100 }],
  cells: [[{}, { bg: '#123456' }, {}], [{ lines: [T('h3', '아래')] }, { lines: [T('caption', '끝')] }, { lines: [] }]],
  gap: 16,
};
const RULES = { colRuleOn: '1,1', rowRuleOn: '1', colRuleWidth: '4', colRuleColor: '#ff0000', colRuleInset: '10', rowRuleWidth: '2', rowRuleColor: '#0000ff', rowRuleSpan: 'through' };
const OUTLINE = { blockOutline: 'top,right,bottom,left', cellBorderStyle: 'dashed', cellBorderColor: '#00aa55' };   // 칸 테두리 0 → 외곽선 1px(렌더러 _gridBlockOutline) · 줄+칸 테두리는 G3 거절
async function scene(page, ds, merges) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async ({ o, ds, merges }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    const { block } = window.addGridBlock(o);
    Object.assign(block.dataset, { rowGap: '10', ...ds }); if (merges) block.dataset.merges = JSON.stringify(merges);
    window.renderGridBlock(block);
    window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    return block.id;
  }, { o: OPTS, ds, merges });
  return { errs, id };
}
/* 바깥 상자(옛 = 블럭 · 새 = 호스트) 왼위 기준 · 캔버스 배율로 나눔 */
const SNAP = `(outer, cellSel, lineSel, ruleSel) => {
  const B = outer.getBoundingClientRect(), z = B.width / outer.offsetWidth;
  const rr = (e) => { const r = e.getBoundingClientRect(); return [(r.left - B.left) / z, (r.top - B.top) / z, r.width / z, r.height / z].map(Math.round); };
  const bd = (e) => { const s = getComputedStyle(e); return ['Top', 'Right', 'Bottom', 'Left'].map((q) => [s['border' + q + 'Width'], s['border' + q + 'Style'], s['border' + q + 'Color']].join(' ')).join(' | '); };
  const cells = [...outer.querySelectorAll(cellSel)].map((k) => ({ box: rr(k), lines: [...k.querySelectorAll(lineSel)].map(rr) }));
  const mergeSegs = (a) => { const out = []; for (const r of a.slice().sort((p, q) => (p[2] > p[3]) - (q[2] > q[3]) || p[4].localeCompare(q[4]) || (p[2] > p[3] ? p[1] - q[1] || p[0] - q[0] : p[0] - q[0] || p[1] - q[1]))) { const l = out[out.length - 1], hz = r[2] > r[3]; if (l && (l[2] > l[3]) === hz && l[4] === r[4] && (hz ? Math.abs(l[1] - r[1]) <= 1 && Math.abs(l[3] - r[3]) <= 1 && r[0] <= l[0] + l[2] + 1 : Math.abs(l[0] - r[0]) <= 1 && Math.abs(l[2] - r[2]) <= 1 && r[1] <= l[1] + l[3] + 1)) { if (hz) l[2] = Math.max(l[0] + l[2], r[0] + r[2]) - l[0]; else l[3] = Math.max(l[1] + l[3], r[1] + r[3]) - l[1]; } else out.push(r.slice()); } return out; };   // 옛 통짜 = 칸마다 div 여럿(맞닿음) ↔ 새 = 이은 선 하나 — 맞닿은 같은 선을 이어 붙여 «덮은 자리»로 견준다
  const rules = mergeSegs([...outer.querySelectorAll(ruleSel)].map((e) => [...rr(e), getComputedStyle(e).backgroundColor])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return { outline: bd(outer), cells, rules };
}`;
const snapOld = (page, id) => page.evaluate(({ id, SNAP }) => (0, eval)(SNAP)(document.getElementById(id), '.grd-inner > .grd-cell', ':scope > [data-line]', '.grd-crule, .grd-rrule'), { id, SNAP });
const snapNew = (page, id) => page.evaluate(({ id, SNAP }) => (0, eval)(SNAP)(document.getElementById(id), ':scope > [data-grid-cell="true"]', '.text-block [class^="tb-"], .gap-block', ':scope > .fg-lines > i'), { id, SNAP });
function diff(o, n) {
  const bad = [], near = (a, b) => a.length === b.length && a.every((v, i) => (typeof v === 'number' ? Math.abs(v - b[i]) <= 1 : v === b[i]));
  if (o.outline !== n.outline) bad.push(`외곽선 ${o.outline} ≠ ${n.outline}`);
  if (o.rules.length !== n.rules.length) bad.push(`줄 수 ${o.rules.length} ≠ ${n.rules.length}`);
  else o.rules.forEach((r, i) => { if (!near(r, n.rules[i])) bad.push(`줄 ${i} ${r} ≠ ${n.rules[i]}`); });
  if (o.cells.length !== n.cells.length) return [...bad, `칸 수 ${o.cells.length} ≠ ${n.cells.length}`];
  o.cells.forEach((k, i) => { const m = n.cells[i];
    if (!near(k.box, m.box)) bad.push(`칸 ${i} 상자 ${k.box} ≠ ${m.box}`);
    if (k.lines.length !== m.lines.length) return bad.push(`칸 ${i} 줄 수`);
    k.lines.forEach((l, j) => { if (!near(l, m.lines[j])) bad.push(`칸 ${i} 글 ${j} ${l} ≠ ${m.lines[j]}`); }); });
  return bad;
}
const KEYS = ['colRuleOn', 'colRuleWidth', 'colRuleColor', 'colRuleInset', 'colRuleSpan', 'rowRuleOn', 'rowRuleWidth', 'rowRuleColor', 'rowRuleInset', 'rowRuleSpan', 'blockOutline', 'cellBorderWidth', 'cellBorderStyle', 'cellBorderColor'];
const NORM = `(b) => { const m = window.getGridModel(b); return { cols: m.cols.map((c) => c.width), rows: m.rows.map((r) => r.height), lines: m.cells.map((row) => row.map((c) => c.lines)),
  ds: ${JSON.stringify(KEYS)}.map((k) => b.dataset[k] ?? null) }; }`;

for (const [name, ds, merges] of [['칸 사이 줄(칸마다·들임 / 통짜)', RULES, null], ['칸 사이 줄 + 가로 병합(통짜 축)', RULES, [{ r: 0, c: 1, rs: 1, cs: 2 }]], ['블럭 외곽선 네 변', OUTLINE, null], ['줄 + 외곽선', { ...RULES, ...OUTLINE }, null]]) {
  test(`G1 렌더 — ${name} · 선 사각형·색 · 칸·글 상자 ±1 · 외곽선 네 변`, async ({ page }) => {
    const { errs, id } = await scene(page, ds, merges);
    const before = await snapOld(page, id);
    const r = await page.evaluate((id) => { const x = window.gfConvertGridToFrame(document.getElementById(id)); return { why: x.why || [], host: x.host ? x.host.id : null }; }, id);
    expect(r.why).toEqual([]);
    expect(diff(before, await snapNew(page, r.host))).toEqual([]);
    expect(errs).toEqual([]);
  });
}

test('G2 왕복 — 모델·dataset 줄·외곽선 키 같음 · 칸 선을 바꾸면 / 호스트 Stroke 를 바꾸면 되돌림 거절', async ({ page }) => {
  const { errs, id } = await scene(page, { ...RULES, ...OUTLINE });
  const r = await page.evaluate(({ id, NORM }) => {
    const norm = (0, eval)(NORM), b0 = document.getElementById(id), m0 = norm(b0);
    const f = window.gfConvertGridToFrame(b0); if (!f.ok) return { why: f.why };
    const back = window.gfConvertFrameToGrid(f.host); if (!back.ok) return { why: back.why };
    const m1 = norm(back.block);
    const f2 = window.gfConvertGridToFrame(back.block);
    const L = window.readFrameGridLines(f2.host); L.col.w = 9; window.frameGridSetLines(f2.host, L);
    const no1 = window.gfConvertFrameToGrid(f2.host);
    window.frameGridSetLines(f2.host, JSON.parse(f2.host.dataset.gfLines)); f2.host.style.borderTopWidth = '7px';
    const no2 = window.gfConvertFrameToGrid(f2.host);
    return { why: [], m0, m1, no1: (no1.why || []).join(' '), no2: (no2.why || []).join(' ') };
  }, { id, NORM });
  expect(r.why).toEqual([]);
  expect(r.m1).toEqual(r.m0);
  expect(r.no1).toContain('칸 선을 바꾼');
  expect(r.no2).toContain('호스트 꾸밈을 바꾼');
  expect(errs).toEqual([]);
});

for (const [name, ds, merges, want] of [
  ['줄 굵기 30', { ...RULES, colRuleWidth: '30' }, null, '칸 사이 줄 굵기'],
  ['여러 행 합친 칸 옆 «칸마다» 경계', RULES, [{ r: 0, c: 0, rs: 2, cs: 1 }], '합친 칸 옆'],
  ['외곽선 일부 변', { ...OUTLINE, blockOutline: 'top,bottom' }, null, '블럭 외곽선 변 일부'],
  ['줄 + 칸 테두리 함께', { ...RULES, cellBorderWidth: '3' }, null, '칸 사이 줄 + 칸 테두리'],
]) {
  test(`G3 거절 — ${name} · 이유 · DOM 무변`, async ({ page }) => {
    const { errs, id } = await scene(page, ds, merges);
    const r = await page.evaluate((id) => { const b = document.getElementById(id), html = b.outerHTML, x = window.gfConvertGridToFrame(b); return { ok: x.ok, why: (x.why || []).join(' '), same: b.isConnected && b.outerHTML === html }; }, id);
    expect(r.ok).toBe(false);
    expect(r.why).toContain(want);
    expect(r.same).toBe(true);
    expect(errs).toEqual([]);
  });
}
