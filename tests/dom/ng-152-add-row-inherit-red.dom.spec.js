/* ng-152-add-row-inherit-red.dom.spec.js — #152 NEWGRID-ADD-ROW-INHERIT-01 빨 먼저(192 앞 · intel-탑-b-ov · 탑-b 261219 · 바탕 ng ea330a804 · 앱 0)
 *   원문(탑-b 줄): 행 추가 = 새 행 0열 꼴이 위 칸과 다름(span · 내용 · 고름 묶음)
 *   앱: [+] 행 = _copyPrevTrack(frame-grid.js) «앞 줄 베끼기» — 베낄 칸을 1×1(rs·cs 1) 칸만 찾음 → 위가 합친 칸이면 새 행 그 자리 = 꾸밈·내용·블럭 묶기 0
 *   장면: 3×2 새 그리드 · 끝 행(r1) c0~c1 합침(cs 2) + 글 tM + 칸 배경 · r1c2 = 글 tC + 칸 배경(대조) · 그리드 진짜 클릭 → «행 하나 더하기»(.fg-add[data-axis=row]) 진짜 클릭
 *   R1 새 행 0열 = 위 칸(합친 칸) 꼴 그대로: span cs 2 · 칸 배경 같음 · 글 베낌(새 id) · 베낀 글 묶임(_blockBound)
 *   K1 [대조] 새 행 2열 = 위 1×1 칸 꼴 그대로(배경 · 글 베낌 · 묶임)
 *   고정 대기 0 · 진짜 클릭(점 임자 전제) */
const { test, expect } = require('@playwright/test');
const { waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');
const { frames2, settle, scene, pickHost } = require('./_ng-clip-scene.js');

const BG = 'rgb(255, 230, 200)';
async function build(page) {
  const s = await scene(page, { cols: 3, rows: 2 });
  await page.evaluate(({ h }) => {
    const e = document.getElementById(h);
    window.frameGridMerge(e, 1, 0, 1, 1);
    const at = (r, c) => window.readFrameGrid(e).cells.find((k) => k.r === r && k.c === c)?.el;
    const put = (cell, tid, text) => { window.deselectAll(); window._activeFrame = cell; window.addTextBlock('body', { content: text }); [...cell.querySelectorAll('.text-block')].pop().id = tid; cell.style.backgroundColor = 'rgb(255, 230, 200)'; };
    put(at(1, 0), 'tM', '합친 칸 글'); put(at(1, 2), 'tC', '끝 칸 글');
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
  }, { h: s.host });
  await settle(page);
  return s;
}
const look = (page, h) => page.evaluate((h) => { const g = window.readFrameGrid(document.getElementById(h));
  const one = (r, c) => { const k = g.cells.find((x) => x.r === r && x.c === c); if (!k) return null; const t = [...k.el.querySelectorAll('.text-block')];
    return { cs: k.cs, rs: k.rs, bg: k.el.style.backgroundColor, text: t.map((b) => b.textContent.trim()).join('|'), freshId: t.every((b) => b.id && !['tM', 'tC'].includes(b.id)), bound: t.length > 0 && t.every((b) => b._blockBound === true) }; };
  return { rows: g.rows.length, up0: one(1, 0), new0: one(2, 0), up2: one(1, 2), new2: one(2, 2) }; }, h);

async function addRow(page, s) {
  await pickHost(page, s, 2);
  const q = '#ss-handles-overlay .fg-add[data-axis="row"]';
  const b = await waitStableRect(page, q);
  expect(await page.evaluate(({ x, y, q }) => { const e = document.elementFromPoint(x, y), t = document.querySelector(q); return !!e && (e === t || t.contains(e)); }, { x: b.cx, y: b.cy, q }), `[전제] 누를 점 = ${q}`).toBe(true);
  await page.mouse.click(b.cx, b.cy); await frames2(page); await settle(page);
}

test('R1 ★합친 칸(cs 2) 아래로 행 하나 더하기 = 새 행 0열 = 위 칸 꼴(span · 배경 · 글 베낌 · 묶임)', async ({ page }) => {
  const s = await build(page);
  const v0 = await look(page, s.host);
  expect({ rows: v0.rows, cs: v0.up0?.cs, bg: v0.up0?.bg }, '[전제] 끝 행 0열 = 합친 칸(cs 2 · 배경)').toEqual({ rows: 2, cs: 2, bg: BG });
  await addRow(page, s);
  const v = await look(page, s.host);
  console.log('#152 R1', JSON.stringify(v));
  expect(v.rows, '[전제] 행 하나 늘음').toBe(3);
  expect(v.new0 && { cs: v.new0.cs, bg: v.new0.bg, text: v.new0.text, freshId: v.new0.freshId, bound: v.new0.bound }, `R1 새 행 0열(받음 ${JSON.stringify(v.new0)})`)
    .toEqual({ cs: 2, bg: BG, text: '합친 칸 글', freshId: true, bound: true });
  expect(s.errs).toEqual([]);
});

test('K1 [대조] 1×1 칸 아래로 행 하나 더하기 = 새 행 2열 = 위 칸 꼴(배경 · 글 베낌 · 묶임)', async ({ page }) => {
  const s = await build(page);
  await addRow(page, s);
  const v = await look(page, s.host);
  console.log('#152 K1', JSON.stringify(v));
  expect(v.new2 && { cs: v.new2.cs, bg: v.new2.bg, text: v.new2.text, freshId: v.new2.freshId, bound: v.new2.bound }, `K1 새 행 2열(받음 ${JSON.stringify(v.new2)})`)
    .toEqual({ cs: 1, bg: BG, text: '끝 칸 글', freshId: true, bound: true });
  expect(s.errs).toEqual([]);
});
