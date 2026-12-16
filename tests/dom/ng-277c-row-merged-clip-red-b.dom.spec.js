/* ng-277c-row-merged-clip-red-b.dom.spec.js — #277 덧 c(지디 판) 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 pos 380847342(#277 행 복사 든 판)
 *   R1 세로 합친 칸(rs 2 · 행 0·1 걸침) 든 행 0 머리띠 고름 → 합성 copy(ClipboardEvent → _appCopy → frameGridCopyRow) = 토스트 «합친 칸이 걸친 행은 아직 복사할 수 없어요» · 클립 안 바뀜(frameGridClipInfo·_internalClipboardTime·OS 쓰기 0) · 이력 0
 *   R2 가로 합친 칸(cs 2 · 행 0) 든 행 0 머리띠 → 합성 cut = 같은 토스트 · 행·칸 그대로 · 이력 0
 *   대조 K1 합친 칸 없는 행(2) 머리띠 copy = 옛 그대로(토스트 «행 2칸 복사했어요» · 클립 새로 · 이력 0)
 *   진짜 ⌘C/⌘X 0 · 고정 대기 0 · 장면 = _ng-clip-scene(OS 클립 막음 · 합성 사건 길) */
const { test, expect } = require('@playwright/test');
const { frames2, scene, clip, pickHost, tapBand } = require('./_ng-clip-scene.js');
require('./_ng-admin.js');

const MSG = '합친 칸이 걸친 행은 아직 복사할 수 없어요';
const spyToast = (page) => page.evaluate(() => { window.__toasts = []; const o = window.showToast; window.showToast = function (m) { window.__toasts.push(String(m)); return o?.apply(this, arguments); }; });
const model = (page, host) => page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host)); return { rows: g.rows.length, cols: g.cols.length, cells: g.cells.map((k) => [k.r, k.c, k.rs, k.cs, k.el.id]).sort() }; }, host);
const clipNow = (page) => page.evaluate(() => ({ info: window.frameGridClipInfo?.() ?? null, t: window._internalClipboardTime || 0, os: window.__osWrites }));
const histLen = (page) => page.evaluate(() => window.getHistoryTip?.().len);
async function mergedScene(page, merge) {   // 2열 × 3행 · merge = [r0,c0,r1,c1]
  const s = await scene(page, { cols: 2, rows: 3 });
  await page.evaluate(({ host, m }) => { const h = document.getElementById(host); if (m) window.frameGridMerge(h, ...m); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); }, { host: s.host, m: merge });
  await frames2(page);
  const live = await page.evaluate((host) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc)).map((k) => k.id), s.host);
  return { ...s, cells: live };
}
async function bandOn(page, s, i) {
  await pickHost(page, s, s.cells.length - 1);   // 9470 ① 첫 클릭 = 그리드(맨 끝 칸 · 합친 칸 밖)
  await tapBand(page, 'row', i);
  expect(await page.evaluate(() => { const b = window.frameGridBandSel?.(); return b ? `${b.axis}:${b.i}` : null; }), '[전제] 행 머리띠 고름').toBe(`row:${i}`);
}

test('R1 ★세로 합친 칸(rs 2) 걸친 행 0 머리띠 → 합성 copy = 토스트 · 클립 안 바뀜 · 이력 0', async ({ page }) => {
  const s = await mergedScene(page, [0, 0, 1, 0]);
  expect((await model(page, s.host)).cells.some((k) => k[2] === 2), '[전제] 세로 합친 칸 rs 2').toBe(true);
  await bandOn(page, s, 0); await spyToast(page);
  const c0 = await clipNow(page), m0 = await model(page, s.host), l0 = await histLen(page);
  await clip(page, 'copy');
  const r = { toast: await page.evaluate((m) => window.__toasts.includes(m), MSG), clip: JSON.stringify(await clipNow(page)) === JSON.stringify(c0), grid: JSON.stringify(await model(page, s.host)) === JSON.stringify(m0), len: (await histLen(page)) - l0 };
  console.log('#277c R1', JSON.stringify(r), JSON.stringify(await page.evaluate(() => window.__toasts)), JSON.stringify(c0), JSON.stringify(await clipNow(page)));
  expect(r, '★R1 합친 칸 걸친 행 copy = 토스트 · 클립 그대로 · 칸 그대로 · 이력 0').toEqual({ toast: true, clip: true, grid: true, len: 0 });
  expect(s.errs).toEqual([]);
});
test('R2 ★가로 합친 칸(cs 2) 든 행 0 머리띠 → 합성 cut = 같은 토스트 · 행·칸 그대로 · 이력 0', async ({ page }) => {
  const s = await mergedScene(page, [0, 0, 0, 1]);
  expect((await model(page, s.host)).cells.some((k) => k[3] === 2), '[전제] 가로 합친 칸 cs 2').toBe(true);
  await bandOn(page, s, 0); await spyToast(page);
  const c0 = await clipNow(page), m0 = await model(page, s.host), l0 = await histLen(page);
  await clip(page, 'cut');
  const r = { toast: await page.evaluate((m) => window.__toasts.includes(m), MSG), clip: JSON.stringify(await clipNow(page)) === JSON.stringify(c0), grid: JSON.stringify(await model(page, s.host)) === JSON.stringify(m0), len: (await histLen(page)) - l0 };
  console.log('#277c R2', JSON.stringify(r), JSON.stringify(await page.evaluate(() => window.__toasts)), JSON.stringify(m0), JSON.stringify(await model(page, s.host)));
  expect(r, '★R2 합친 칸 든 행 cut = 토스트 · 클립 그대로 · 행·칸 그대로 · 이력 0').toEqual({ toast: true, clip: true, grid: true, len: 0 });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 합친 칸 없는 행 2 머리띠 copy = 옛 그대로(토스트 «행 2칸 복사했어요» · 클립 새로 · 이력 0)', async ({ page }) => {
  const s = await mergedScene(page, [0, 0, 1, 0]);
  await bandOn(page, s, 2); await spyToast(page);
  const m0 = await model(page, s.host), l0 = await histLen(page);
  await clip(page, 'copy');
  const c1 = await clipNow(page);
  const r = { toast: await page.evaluate(() => window.__toasts.includes('행 2칸 복사했어요')), fresh: !!c1.info?.fresh, w: c1.info?.w, grid: JSON.stringify(await model(page, s.host)) === JSON.stringify(m0), len: (await histLen(page)) - l0 };
  console.log('#277c K1', JSON.stringify(r));
  expect(r, 'K1 = 옛 행 복사').toEqual({ toast: true, fresh: true, w: 2, grid: true, len: 0 });
  expect(s.errs).toEqual([]);
});
