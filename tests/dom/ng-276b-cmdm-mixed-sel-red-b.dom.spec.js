/* ng-276b-cmdm-mixed-sel-red-b.dom.spec.js — #276 덧(지디 판 · 샤샤 REVIEW-f6eb6d31f 가벼움 1) 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 ng a0935b06e(#276 든 머리)
 *   뜻: 새 그리드 칸 고름 + 그리드 «밖» 블럭이 같이 골라진 채 진짜 ⌘M = 아무 일 0(칸 그대로 · 이력 0 · 블럭 그대로)
 *   R1 합친 칸(A1 cs2) 고름 → 밖 글 블럭 진짜 ⇧클릭 → 진짜 ⌘M = 그대로(지금 = 풀림)
 *   R2 1×1 칸 범위(A2 고름 → B2 ⇧클릭 = 2칸) → 밖 글 블럭 진짜 ⇧클릭 → 진짜 ⌘M = 합치기도 0
 *   K1 [대조] 밖 블럭 없이 합친 칸 하나 ⌘M = 풀림(#276 R1 · 초) · K2 [대조] 밖 블럭 없이 범위 ⌘M = 합침(초)
 *   차림 = ng-276-cmdm-toggle-red-b · frame-grid-9470-cmdm-13249 꼴(진짜 클릭 · 진짜 ⌘M) */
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
    window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    window.addTextBlock?.('body'); const t = [...c.querySelectorAll('.section-block .text-block')].filter((x) => !h.contains(x)).pop(); if (t) t.id = 'outT';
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

const outSel = (page) => page.evaluate(() => !!document.getElementById('outT')?.classList.contains('selected'));
async function shiftOut(page) {
  const p = await page.evaluate(() => { const t = document.getElementById('outT'); if (!t) return null; const b = t.getBoundingClientRect(); return { x: b.left + Math.min(30, b.width / 4), y: b.top + b.height / 2 }; });
  expect(p, '[전제] 그리드 밖 글 블럭 있음').toBeTruthy();
  await page.keyboard.down('Shift'); await page.mouse.click(p.x, p.y); await page.keyboard.up('Shift'); await frames2(page);
}
const pickCount = (page, host) => page.evaluate((h) => document.getElementById(h).querySelectorAll(':scope > .fg-cell-selected').length, host);
const cellSel = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c); return k.classList.contains('selected') || k.classList.contains('fg-cell-selected'); }, { host, r, c });
const MERGED = [{ r: 0, c: 0, rs: 1, cs: 2 }, { r: 1, c: 0, rs: 1, cs: 1 }, { r: 1, c: 1, rs: 1, cs: 1 }];

test('R1 ★합친 칸(A1 cs2) + 그리드 밖 블럭 같이 고름 → 진짜 ⌘M = 아무 일 0(칸 rs1 cs2 · 이력 0 · 블럭 그대로)', async ({ page }) => {
  const s = await scene(page, true);
  expect(await model(page, s.host), '[전제] A1 cs2 · 칸 셋').toEqual(MERGED);
  await pickOneCell(page, s.host, 0, 0);
  await shiftOut(page);
  expect({ cell: await cellSel(page, s.host, 0, 0), out: await outSel(page) }, '[전제] 합친 칸 + 밖 글 블럭 둘 다 골라짐').toEqual({ cell: true, out: true });
  const sv0 = await saved(page), len0 = await histLen(page);
  await cmdM(page);
  const r = { model: await model(page, s.host), same: (await saved(page)) === sv0, len: await histLen(page) - len0 };
  console.log('#276b R1', JSON.stringify(r));
  expect(r, '★R1 섞어 고름 ⌘M = 아무 일 0').toEqual({ model: MERGED, same: true, len: 0 });
  expect(s.errs).toEqual([]);
});
test('R2 ★1×1 칸 범위(A2·B2) + 그리드 밖 블럭 같이 고름 → 진짜 ⌘M = 합치기도 0', async ({ page }) => {
  const s = await scene(page, false);
  await pickOneCell(page, s.host, 1, 0, 0);
  const B = await cellAt(page, s.host, 1, 1);
  await page.keyboard.down('Shift'); await page.mouse.click(B.cx, B.cy); await page.keyboard.up('Shift'); await frames2(page);
  expect(await pickCount(page, s.host), '[전제] ⇧클릭 범위 두 칸').toBe(2);
  await shiftOut(page);
  expect({ picks: await pickCount(page, s.host), out: await outSel(page) }, '[전제] 칸 범위 둘 + 밖 글 블럭 같이 골라짐').toEqual({ picks: 2, out: true });
  const sv0 = await saved(page), len0 = await histLen(page);
  await cmdM(page);
  const r = { model: await model(page, s.host), same: (await saved(page)) === sv0, len: await histLen(page) - len0 };
  console.log('#276b R2', JSON.stringify(r));
  expect(r, '★R2 섞어 고름 ⌘M = 합치기 0').toEqual({ model: FOUR, same: true, len: 0 });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 밖 블럭 없이 합친 칸 하나 ⌘M = 풀림(#276 R1)', async ({ page }) => {
  const s = await scene(page, true);
  await pickOneCell(page, s.host, 0, 0);
  expect(await outSel(page), '[전제] 밖 블럭 안 골라짐').toBe(false);
  await cmdM(page);
  expect(await model(page, s.host), 'K1 풀림').toEqual(FOUR);
  expect(s.errs).toEqual([]);
});
test('K2 [대조] 밖 블럭 없이 칸 범위(A2·B2) ⌘M = 합침', async ({ page }) => {
  const s = await scene(page, false);
  await pickOneCell(page, s.host, 1, 0, 0);
  const B = await cellAt(page, s.host, 1, 1);
  await page.keyboard.down('Shift'); await page.mouse.click(B.cx, B.cy); await page.keyboard.up('Shift'); await frames2(page);
  expect(await pickCount(page, s.host), '[전제] 범위 두 칸').toBe(2);
  await cmdM(page);
  expect(await model(page, s.host), 'K2 합침').toEqual([{ r: 0, c: 0, rs: 1, cs: 1 }, { r: 0, c: 1, rs: 1, cs: 1 }, { r: 1, c: 0, rs: 1, cs: 2 }]);
  expect(s.errs).toEqual([]);
});
