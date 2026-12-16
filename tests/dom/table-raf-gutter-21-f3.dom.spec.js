/* table-raf-gutter-21-f3 — 갈래 F #21 TABLE-REVIEW1-RAF-GUTTER-01(탑 261217 · 빨 손 f3 · 고칠 손 = 다른 손 · 앱 0 · 바탕 train aece5f46a)
 *   «표 손잡이 rAF 가 매 프레임 재기(바뀐 것 없어도) · 8px 거터가 옆 칸·블록 클릭을 먹음» (js/table-handles.js loop → placeOv 매 프레임 · GUT 8 = 경계 ±4)
 *   R1 [빨] 표 고름(손잡이 뜸) 뒤 아무것도 안 바뀐 rAF 20 프레임 동안 표(table·tr·td·th) getBoundingClientRect 부름 = 0
 *   G1 [빨] 1열·2열 경계에서 2열 안쪽 3px 점 = 칸(td) · 거터(.tbl-gutter) 아님(옆 칸 누름을 거터가 먹지 않음)
 *   RC [대조] 같은 자로 칸 하나를 손으로 재면 1 로 셈(자 산 것) · GC [대조] 경계 바로 위 점 = 거터(거터 자리 지킴) — 지금 초
 *   고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addTableBlock({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3'], ['4', '5', '6']] }); const t = [...c.querySelectorAll('.table-block')].pop(); t.id = 'tR'; window.deselectAll(); t.scrollIntoView({ block: 'center' }); });
  await f2(page);
  const td = await page.evaluate(() => { const r = document.querySelector('#tR tbody td').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(td[0], td[1]); await f2(page);
  await page.waitForFunction(() => document.querySelectorAll('#ss-handles-overlay .tbl-gutter').length > 0);
  await f2(page); await f2(page);
  /* 자 — 표 안 요소(table·tr·td·th)에 대한 getBoundingClientRect 부름 수(다른 블럭·오버레이 재기는 안 셈) */
  await page.evaluate(() => { const T = document.querySelector('#tR table'); const o = Element.prototype.getBoundingClientRect; window.__t21n = 0;
    Element.prototype.getBoundingClientRect = function () { if (window.__t21on && T.contains(this)) window.__t21n++; return o.call(this); }; });
  return errs;
}
const frames = (page, n) => page.evaluate((n) => new Promise((r) => { let i = 0; const s = () => (++i >= n ? r() : requestAnimationFrame(s)); requestAnimationFrame(s); }), n);
async function count(page, n, extra) {
  await page.evaluate(() => { window.__t21n = 0; window.__t21on = true; });
  if (extra) await page.evaluate(extra);
  await frames(page, n);
  return page.evaluate(() => { window.__t21on = false; return window.__t21n; });
}
test('R1 [빨] #21 고른 표 · 바뀐 것 없는 20 프레임 = 표 재기 0', async ({ page }) => {
  const errs = await scene(page);
  const n = await count(page, 20);
  expect(n, `#21 R1 바뀐 것 없는 20 프레임 동안 표 getBoundingClientRect ${n}번`).toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('RC [대조] 같은 자 = 손으로 한 번 재면 1', async ({ page }) => {
  const errs = await scene(page);
  const base = await count(page, 2);
  const n = await count(page, 2, () => { document.querySelector('#tR tbody td').getBoundingClientRect(); });
  expect(n - base >= 1, `[대조] 손 재기 셈(${base} → ${n})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
const pt = (page, off) => page.evaluate((off) => { const a = document.querySelector('#tR tbody tr:first-child > td:nth-child(1)').getBoundingClientRect(), b = document.querySelector('#tR tbody tr:first-child > td:nth-child(2)'), br = b.getBoundingClientRect();
  const x = a.right + off, y = br.top + br.height / 2, e = document.elementFromPoint(x, y);
  return { gutter: !!e?.closest('.tbl-gutter'), cell: e?.closest('td,th') === b, tag: e ? (e.className || e.tagName).toString().slice(0, 40) : null }; }, off);
test('G1 [빨] #21 1·2열 경계에서 2열 안쪽 3px = 2열 칸(거터 아님)', async ({ page }) => {
  const errs = await scene(page);
  const r = await pt(page, 3);
  expect({ gutter: r.gutter, cell: r.cell }, `#21 G1 경계 +3px 점 = ${r.tag}`).toEqual({ gutter: false, cell: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('GC [대조] 경계 바로 위 점 = 거터', async ({ page }) => {
  const errs = await scene(page);
  const r = await pt(page, 0);
  expect(r.gutter, `[대조] 경계 점 = ${r.tag}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
