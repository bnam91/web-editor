/* frame-grid-280-row-checker-red.dom.spec.js — 시트 0.9.15 280행 T5-15628-06 [버그] 빨 먼저(intel-탑-b-ngopen · 탑-b 261216 · 바탕 ng 25578fbfa · 앱 0)
 *   원문: «핸들 눌러 특정 로우 선택 후 «체크 배경으로 두기» 누르면 그리드블럭 전체가 체크블럭이 됨»
 *   짐작 뿌리: 행 머리띠 고름(_bandSel · frame-grid.js:978) 뒤 패널 = 그리드 호스트 패널 · Fill «Show checker»(#ss-bg-img-empty) 배선이 패널 대상 ss(= 호스트)에 바로 씀(js/props/prop-frame.js:1095)
 *   R1(빨 기대) 2×2 · 그리드 고름 → 행 1 머리띠 진짜 클릭 → «Show checker» 진짜 클릭 = 행 1 칸 둘만 체크(data-bg-img-empty=1) · 행 2 칸·호스트 0 · ⌘Z 한 번 = 다 0
 *        + 체크 켠 채 톤 엔드슬롯(#ss-checker-tone-on) 진짜 클릭 = 행 1 칸 둘만 checkerTone 'dark' · 행 2·호스트 0(탑-b 덧 261216)
 *   K1(대조 초) 칸 하나 고름(진짜 클릭 둘) → «Show checker» = 그 칸만 체크 · 다른 칸·호스트 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-280-row-checker-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 만들기 = 관리자 입구(13579 ④)
const { rpTab } = require('./_comp-tab.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 12 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '90px' }, { s: '90px' }]); window.applyFrameGrid(h);
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc));
    return { host: id, cells: cells.map((k) => k.id) };
  });
  await settle(page);
  return { errs, ...ids };
}
/* 체크 켠 것: 호스트 · 칸 넷(읽는 차례 r1c1 r1c2 r2c1 r2c2) */
const checked = (page, s) => page.evaluate(({ host, cells }) => { const on = (id) => document.getElementById(id).dataset.bgImgEmpty === '1';
  return { host: on(host), cells: cells.map(on) }; }, s);
async function pickHost(page, s) {
  const r = await waitStableRect(page, `#${s.cells[3]}`);
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate((h) => window._activeFrame?.id === h && document.getElementById(h).classList.contains('selected'), s.host), '[전제] 첫 클릭 = 그리드 고름').toBe(true);
  return r;
}
async function pressChecker(page) {
  await rpTab(page, 'design');
  const loc = page.locator('#ss-bg-img-empty');
  expect(await loc.count(), '[전제] 패널 Fill «Show checker»(#ss-bg-img-empty) 있음').toBe(1);
  await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox();
  expect(b && b.width > 0, '[전제] «Show checker» 보임').toBe(true);
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page); await settle(page);
}

test('K1 [대조] 칸 하나 고름 → «Show checker» = 그 칸만 체크 · 다른 칸·호스트 0', async ({ page }) => {
  const s = await scene(page);
  const r = await pickHost(page, s);
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate(() => window._activeFrame?.id || null), '[전제] 둘째 클릭 = 칸 r2c2').toBe(s.cells[3]);
  await pressChecker(page);
  expect(await checked(page, s), 'K1 칸 r2c2 만 체크').toEqual({ host: false, cells: [false, false, false, true] });
  expect(s.errs).toEqual([]);
});

test('R1 행 1 머리띠 고른 채 «Show checker» = 행 1 칸만 체크(그리드 전체 아님) · ⌘Z 한 번 = 다 0', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s);
  const sel = '#ss-handles-overlay .fg-band[data-axis="row"][data-i="0"]';
  const b = await waitStableRect(page, sel);
  expect(await page.evaluate(({ x, y, sel }) => document.elementFromPoint(x, y) === document.querySelector(sel), { x: b.cx, y: b.cy, sel }), `[전제] 누를 점 = 행 1 머리띠`).toBe(true);
  await page.mouse.click(b.cx, b.cy); await frames2(page);
  expect(await page.evaluate(() => !!document.querySelector('#ss-handles-overlay > .grd-range-rect')), '[전제] 행 1 범위 상자(머리띠 고름)').toBe(true);
  await pressChecker(page);
  expect.soft(await checked(page, s), 'R1 행 1 칸 둘만 체크 · 행 2·호스트 0').toEqual({ host: false, cells: [true, true, false, false] });
  const tone = page.locator('#ss-checker-tone-on');
  expect(await tone.count(), 'R1 체크 켠 뒤 톤 엔드슬롯(#ss-checker-tone-on) 보임').toBe(1);
  await tone.scrollIntoViewIfNeeded(); const tb = await tone.boundingBox();
  await page.mouse.click(tb.x + tb.width / 2, tb.y + tb.height / 2); await frames2(page); await settle(page);
  expect.soft(await page.evaluate(({ host, cells }) => { const d = (id) => document.getElementById(id).dataset.checkerTone === 'dark'; return { host: d(host), cells: cells.map(d) }; }, s),
    'R1 톤 = 행 1 칸 둘만 dark · 행 2·호스트 0').toEqual({ host: false, cells: [true, true, false, false] });
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z'); await settle(page);   // 톤 한 칸 되돌림
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z'); await settle(page);
  expect(await checked(page, s), 'R1 ⌘Z 한 번 = 다 0').toEqual({ host: false, cells: [false, false, false, false] });
  expect(s.errs).toEqual([]);
});
