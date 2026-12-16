/* ng-276-cmdm-toggle-red-b.dom.spec.js — #276 T5-15628-02 새 그리드 ⌘M 켜고 끄기(지디 판 · Google Sheets 꼴 · 빨 먼저 · imac-탑-b-빨 · 앱 0)
 *   뜻: 합친 칸(rs·cs > 1) «하나» 고른 채 ⌘M = 풀기(패널 #ss-gcell-unmerge «풀기» 와 같은 문 frameGridUnmerge · 이력 한 칸 · ⌘Z 한 번 = 다시 합친 꼴)
 *   지금(ng c0fad2d36): editor.js ⌘M 새 그리드 갈래 = 칸 범위(.fg-cell-selected 2칸+)만 → 합친 칸 하나 = 조용한 no-op
 *   대조(초 · 같은 꼴 버그 아닌 자리): K1 범위 ⇧클릭 ⌘M = 합침 그대로 · K2 안 합친 칸 하나 ⌘M = no-op 그대로(13249 C3a 같은 뜻)
 *   차림 = frame-grid-9470-cmdm-13249 scene·pickOneCell 꼴(진짜 클릭 · 진짜 ⌘M) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const cmdM = async (page) => { await page.keyboard.press('Meta+m'); await frames2(page); };
const saved = (page) => page.evaluate(() => window.serializeProject().replace(/\s?\b(fg-cell-selected|multi-selected|selected|frame-entered)\b/g, ''));
const histLen = (page) => page.evaluate(() => window.getHistoryTip?.().len);
const ONE = { r: 0, c: 0, rs: 1, cs: 1 }, FOUR = [ONE, { r: 0, c: 1, rs: 1, cs: 1 }, { r: 1, c: 0, rs: 1, cs: 1 }, { r: 1, c: 1, rs: 1, cs: 1 }];

async function scene(page, merged) {   // merged = 첫 행 두 칸 합친 채 시작(A1 cs2)
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async (merged) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '80px' }, { s: '80px' }]); window.applyFrameGrid(h);
    if (merged) window.frameGridMerge(h, 0, 0, 0, 1);
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  }, merged);
  await settle(page);
  return { errs, host };
}
const cellAt = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c); const b = k.getBoundingClientRect(); return { id: k.id, cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, { host, r, c });
const model = (page, host) => page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host)); return g.cells.map((k) => ({ r: k.r, c: k.c, rs: k.rs, cs: k.cs })).sort((a, b) => (a.r - b.r) || (a.c - b.c)); }, host);
async function pickOneCell(page, host, r, c, bx = 1) {   // 9470 ① 첫 클릭 = 그리드(빈 칸) · 둘째 클릭 = 칸
  const B = await cellAt(page, host, 1, bx);
  await page.mouse.click(B.cx, B.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 진짜 클릭 한 번 = 그리드 고름').toBe(true);
  const K = await cellAt(page, host, r, c);
  await page.mouse.click(K.cx, K.cy); await frames2(page);
  expect(await page.evaluate((id) => window._activeFrame?.id === id && document.getElementById(id).classList.contains('selected'), K.id), `[전제] 둘째 클릭 = 칸 ${r}·${c} 고름`).toBe(true);
  return K;
}

test('R1 ★합친 칸(A1 cs2) 하나 고른 채 진짜 ⌘M = 풀기 · 이력 한 칸 · ⌘Z 한 번 = 다시 합친 꼴', async ({ page }) => {
  const s = await scene(page, true);
  expect(await model(page, s.host), '[전제] 첫 행 두 칸 합친 채(A1 cs2 · 칸 셋)').toEqual([{ r: 0, c: 0, rs: 1, cs: 2 }, { r: 1, c: 0, rs: 1, cs: 1 }, { r: 1, c: 1, rs: 1, cs: 1 }]);
  await pickOneCell(page, s.host, 0, 0);
  expect(await page.evaluate((h) => document.getElementById(h).querySelectorAll(':scope > .fg-cell-selected').length, s.host), '[전제] 칸 범위 고름 0(한 칸 고름)').toBe(0);
  const sv0 = await saved(page), len0 = await histLen(page);
  await cmdM(page);
  expect(await model(page, s.host), '★R1 합친 칸 ⌘M = 풀기(Google Sheets 꼴 · 지디 판 #276) — 기대 칸 넷 1×1').toEqual(FOUR);
  expect(await histLen(page), 'R1 이력 한 칸').toBe(len0 + 1);
  await page.keyboard.press('Meta+z'); await frames2(page);
  expect((await saved(page)) === sv0, 'R1 ⌘Z 한 번 = 합친 저장본').toBe(true);
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 칸 A 고름 → 칸 B ⇧클릭 범위 → 진짜 ⌘M = 합침 그대로', async ({ page }) => {
  const s = await scene(page, false);
  await pickOneCell(page, s.host, 0, 0);
  const B = await cellAt(page, s.host, 0, 1);
  await page.keyboard.down('Shift'); await page.mouse.click(B.cx, B.cy); await page.keyboard.up('Shift'); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).querySelectorAll(':scope > .fg-cell-selected').length, s.host), '[전제] ⇧클릭 범위 두 칸').toBe(2);
  await cmdM(page);
  expect(await model(page, s.host), 'K1 ⌘M = 가로 두 칸 합침').toEqual([{ r: 0, c: 0, rs: 1, cs: 2 }, { r: 1, c: 0, rs: 1, cs: 1 }, { r: 1, c: 1, rs: 1, cs: 1 }]);
  expect(s.errs).toEqual([]);
});
test('K2 [대조] 안 합친 칸 하나 고름 → 진짜 ⌘M = no-op(저장본·이력 그대로)', async ({ page }) => {
  const s = await scene(page, false);
  await pickOneCell(page, s.host, 0, 0);
  const sv0 = await saved(page), len0 = await histLen(page);
  await cmdM(page);
  expect({ same: (await saved(page)) === sv0, len: await histLen(page) }, 'K2 1×1 칸 ⌘M = 그대로').toEqual({ same: true, len: len0 });
  expect(s.errs).toEqual([]);
});
