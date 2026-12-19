/* ng-148-colfr-drag-short.dom.spec.js — #148 NEWGRID-COLFR-DRAG-SHORT-01 지킴(ⓐ 이미 고쳐짐 · 바탕 ×1 R1·K1 초 = d [40,−40,0] · 192 앞 · intel-탑-b-245 · 탑-b 261219 · 바탕 ng e80467f8d · 앱 0)
 *   원문(탑-b 줄): 열 비율 끌기 — 첫 열 경계 +40 끌면 첫 열이 +37 만(fr 섞임 3px)
 *   장면: 새 그리드 3×1(_ng-clip-scene scene · 열 1fr ×3 · 줌 100) · 그리드 진짜 클릭 고름(pickHost · 점 임자 전제) → 열 0|1 경계(.fg-gutter col 0) 진짜 끌기 +40
 *   R1 첫 열 그려진 너비 = 끌기 앞 +40 ±1 · 둘째 열 = −40 ±1(셋째 열 무변 ±1)
 *   K1 [대조] 같은 끌기 ⌥(자석 끔) = 같은 기대 — 자석 탓 갈라 봄
 *   고정 대기 0 · 진짜 끌기 */
const { test, expect } = require('@playwright/test');
const { waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');
const { frames2, settle, scene, pickHost } = require('./_ng-clip-scene.js');

const widths = (page, s) => page.evaluate((cells) => cells.map((id) => document.getElementById(id).getBoundingClientRect().width), s.cells);
async function dragGutter(page, s, dx, mods = []) {
  await pickHost(page, s, 0);
  const q = '#ss-handles-overlay .fg-gutter[data-axis="col"][data-i="0"]';
  const g = await waitStableRect(page, q);
  expect(await page.evaluate(({ x, y, q }) => document.elementFromPoint(x, y) === document.querySelector(q), { x: g.cx, y: g.cy, q }), `[전제] 누를 점 = ${q}`).toBe(true);
  for (const m of mods) await page.keyboard.down(m);
  await page.mouse.move(g.cx, g.cy); await page.mouse.down(); await page.mouse.move(g.cx + dx / 2, g.cy, { steps: 5 }); await page.mouse.move(g.cx + dx, g.cy, { steps: 8 }); await page.mouse.up();
  for (const m of mods) await page.keyboard.up(m);
  await frames2(page); await settle(page);
}
for (const [name, mods] of [['R1 ★', []], ['K1 [대조 · ⌥ 자석 끔] ', ['Alt']]]) {
  test(`${name}열 0|1 경계 진짜 끌기 +40 = 첫 열 +40 · 둘째 −40`, async ({ page }) => {
    const s = await scene(page, { cols: 3, rows: 1 });
    const w0 = await widths(page, s);
    await dragGutter(page, s, 40, mods);
    const w1 = await widths(page, s);
    const d = w1.map((w, i) => Math.round((w - w0[i]) * 10) / 10);
    console.log('#148', name, JSON.stringify({ w0, w1, d, cols: await page.evaluate((h) => document.getElementById(h).dataset.gridCols, s.host) }));
    expect({ a: Math.abs(d[0] - 40) <= 1, b: Math.abs(d[1] + 40) <= 1, c: Math.abs(d[2]) <= 1 }, `${name}첫·둘·셋 열 바뀜 ${d.join(' · ')}`).toEqual({ a: true, b: true, c: true });
    expect(s.errs).toEqual([]);
  });
}
