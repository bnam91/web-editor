/* ng-354-merged-row-copy-paste.dom.spec.js — #354 NEWGRID-MERGED-ROW-COPY-PASTE-01 «합친 칸 걸친 행 복사/잘라/붙임 정식 지원(지금 토스트로 막음)» ★지킴(ⓐ 이미 고쳐짐 · 바탕 ×1 3/3 초 · #277d 가 고침)
 *   (intel-탑-b-245 · 탑-b 261219 · 현빈 GO · 바탕 ng ea330a804 · 앱 0 · 원문 = 대성 시트 #354 · 원문 글은 탑-b 한 줄만 받음)
 *   바탕엔 #277d(5be0cfdc2 · 3c754ee86 · 막음 토스트 39f48be76 걷음)가 이미 있음 → 277d spec 이 안 잰 갈래만 덧: 가로 합침 행 cut · 세로 합침 아래 조각 cut · 붙임 ⌘Z 한 번 · 막는 토스트 0
 *   장면 = 277d 와 같음(_ng-clip-scene 2열×3행 · 행 0 = 칸 A 글 · 칸 B 글) · 행 고름 = 머리띠 진짜 클릭 · copy/cut/paste = ClipboardEvent 합성(진짜 ⌘C/V/X 0) · 고정 대기 0
 *   R1 가로 합친 칸(행 0 · cs2) 행 0 cut → 행 2개 · paste(맨 아래 행 아래) = 새 행에 cs2 + 칸 A 글 · 막는 토스트 0
 *   R2 세로 합친 칸(c0 · rs2) 아래 조각 행 1 cut → 합친 칸 rs1 로 줄고 글 남음 · paste = 새 행 c0 빈 칸 · 막는 토스트 0
 *   R3 세로 합친 칸 머리 행 0 copy → 행 2 아래 paste → ⌘Z 한 번 = 붙이기 전 모델 */
const { test, expect } = require('@playwright/test');
const { frames2, settle, scene, clip, pickHost, tapBand } = require('./_ng-clip-scene.js');
require('./_ng-admin.js');

const spyToast = (page) => page.evaluate(() => { window.__toasts = []; const o = window.showToast; window.showToast = function (m) { window.__toasts.push(String(m)); return o?.apply(this, arguments); }; });
/* 칸 [r, c, rs, cs, 글] 읽는 차례 */
const model = (page, host) => page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host));
  return { rows: g.rows.length, cols: g.cols.length, cells: g.cells.map((k) => [k.r, k.c, k.rs, k.cs, [...k.el.querySelectorAll('.text-block')].map((t) => t.textContent.trim()).join('|')]).sort((a, b) => (a[0] - b[0]) || (a[1] - b[1])) }; }, host);
const liveCells = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc)).map((k) => k.id), host);
async function mergedScene(page, merge) {   // 2열 × 3행 · merge = [r0,c0,r1,c1] | null
  const s = await scene(page, { cols: 2, rows: 3 });
  await page.evaluate(({ host, m }) => { const h = document.getElementById(host); if (m) window.frameGridMerge(h, ...m); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); }, { host: s.host, m: merge });
  await frames2(page);
  return { ...s, cells: await liveCells(page, s.host) };
}
async function bandOn(page, s, i, first = true) {
  if (first) await pickHost(page, s, s.cells.length - 1);   // 첫 클릭 = 그리드(맨 끝 칸 · 합친 칸 밖)
  await tapBand(page, 'row', i);
  expect(await page.evaluate(() => { const b = window.frameGridBandSel?.(); return b ? `${b.axis}:${b.i}` : null; }), `[전제] 행 ${i} 머리띠 고름`).toBe(`row:${i}`);
}
const row3 = (m) => m.cells.filter((k) => k[0] === 3);
const BLOCK = /막|아직 안 돼|할 수 없|못 /;
const blocked = (page) => page.evaluate((re) => (window.__toasts || []).filter((t) => new RegExp(re).test(t)), BLOCK.source);
const undo = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page); await settle(page); };

test('R1 가로 합친 칸(cs2) 행 0 cut → paste = 새 행 cs2 + 글 · 막는 토스트 0', async ({ page }) => {
  const s = await mergedScene(page, [0, 0, 0, 1]); await spyToast(page);
  await bandOn(page, s, 0); await clip(page, 'cut'); await settle(page);
  const m1 = await model(page, s.host);
  await bandOn(page, s, m1.rows - 1, false); await clip(page, 'paste'); await settle(page);
  const m = await model(page, s.host), last = m.cells.filter((k) => k[0] === m.rows - 1);
  expect({ rows1: m1.rows, rows: m.rows, last, blocked: await blocked(page) }, 'R1').toEqual({ rows1: 2, rows: 3, last: [[2, 0, 1, 2, '칸 A 글']], blocked: [] });
  expect(s.errs).toEqual([]);
});
test('R2 세로 합친 칸(rs2) 아래 조각 행 1 cut → 합친 칸 rs1 · 글 남음 · paste = 새 행 c0 빈 칸 · 막는 토스트 0', async ({ page }) => {
  const s = await mergedScene(page, [0, 0, 1, 0]); await spyToast(page);
  await bandOn(page, s, 1); await clip(page, 'cut'); await settle(page);
  const m1 = await model(page, s.host);
  await bandOn(page, s, m1.rows - 1, false); await clip(page, 'paste'); await settle(page);
  const m = await model(page, s.host), last = m.cells.filter((k) => k[0] === m.rows - 1);
  expect({ rows1: m1.rows, head: m1.cells.find((k) => k[0] === 0 && k[1] === 0), rows: m.rows, c0: last.find((k) => k[1] === 0)?.slice(2), blocked: await blocked(page) }, 'R2')
    .toEqual({ rows1: 2, head: [0, 0, 1, 1, '칸 A 글'], rows: 3, c0: [1, 1, ''], blocked: [] });
  expect(s.errs).toEqual([]);
});
test('R3 세로 합친 칸 머리 행 0 copy → 행 2 paste → ⌘Z 한 번 = 붙이기 전', async ({ page }) => {
  const s = await mergedScene(page, [0, 0, 1, 0]); await spyToast(page);
  await bandOn(page, s, 0); await clip(page, 'copy');
  const m0 = await model(page, s.host);
  await bandOn(page, s, 2, false); await clip(page, 'paste'); await settle(page);
  expect((await model(page, s.host)).rows, '[전제] 붙임 = 행 4').toBe(4);
  await undo(page);
  expect({ m: await model(page, s.host), blocked: await blocked(page) }, 'R3 ⌘Z 한 번').toEqual({ m: m0, blocked: [] });
  expect(s.errs).toEqual([]);
});
