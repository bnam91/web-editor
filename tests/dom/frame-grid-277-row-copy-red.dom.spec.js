/* frame-grid-277-row-copy-red.dom.spec.js — 시트 0.9.15 277행 T5-15628-03 [기능] «행·열 복사» 빨 먼저(intel-탑-b-ngopen · 지디 판 261216 ⑤ · 바탕 ng 25578fbfa · 앱 0)
 *   원문: «로우 전체 선택 후 복붙 · 붙여넣으면 선택한 로우 아래에 추가 · 섹션을 선택한 채 붙여넣으면 별도 그리드블럭으로 · 잘라내기도 동일»
 *   지디 판: 행 셋 다 빨(복사→고른 행 아래 · 섹션 = 새 그리드 · 잘라내기) · 열 = 같은 코드 길이면 같은 판 · 따로 길이면 적기만
 *     → 지금 행·열 복사 길이 둘 다 없어 «같은 길» 여부 못 봄 · 열은 적기만(고침 뒤 같은 길이면 C 판 덧)
 *   행 고름 = 행 머리띠 진짜 클릭 · copy/cut/paste = ClipboardEvent 합성만(진짜 키 0 · 시스템 클립보드 0) · 섹션 고름 = selectSection
 *   장면 = _ng-clip-scene 2×2 · 행 1 = «칸 A 글»·«칸 B 글»(칸 B 체크) · 행 2 빈
 *   R1 행 1 copy → 행 2 머리띠 고름 → paste = 3행 · 새 행 3 = 칸 A 글·칸 B 글 · 행 1·2 그대로 · ⌘Z 한 번 = 2행
 *   R2 행 1 copy → 섹션 고름 → paste = 섹션에 새 그리드 1×2(칸 A 글·칸 B 글 · 칸 B 체크) · 처음 그리드 그대로
 *   R3 행 1 cut = 처음 그리드 1행(빈 행만) → 섹션 고름 → paste = 새 그리드 1×2(칸 A 글·칸 B 글)
 *   K1 [대조] 칸 A 고름 copy → 칸 11 고름 paste = 칸 11 에 «칸 A 글»(지금 한 칸 고름 copy = 블럭 복사 길 · 칸 범위 클립 frameGridCopyCells 는 .fg-cell-selected 범위만)
 *   첫 ×3(인텔 자물쇠): R1 = 2행 그대로(붙이기 0) · R2 = 새 그리드가 2×2(그리드 통째 복사) · R3 = 잘라내기가 그리드 통째 지움 → 빨 3/3 · K1 초 3/3
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-277-row-copy-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene, clip, pickHost, pickCell, tapBand, grid } = require('./_ng-clip-scene.js');

const pickRow = async (page, s, i, first = true) => { if (first) await pickHost(page, s); await tapBand(page, 'row', i);
  expect(await page.evaluate(() => { const b = window.frameGridBandSel?.(); return b ? `${b.axis}${b.i}` : null; }), `[전제] 행 ${i + 1} 머리띠 고름`).toBe(`row${i}`); };
const pickSec = async (page, s) => { await page.evaluate((sec) => { window.deselectAll(); window._activeFrame = null; window.selectSection(document.getElementById(sec)); }, s.sec); await frames2(page); };
/* 섹션 안 다른 그리드(처음 그리드 밖) */
const newGrids = (page, s) => page.evaluate(({ host, sec }) => [...document.getElementById(sec).querySelectorAll('.frame-block[data-layout="grid"]')].filter((h) => h.id !== host).map((h) => {
  const g = window.readFrameGrid(h); return { cols: g.cols.length, rows: g.rows.length, text: g.cells.map((k) => `${k.r}${k.c}:${[...k.el.querySelectorAll('.text-block')].map((t) => t.textContent.trim()).join('|')}`), checker: g.cells.map((k) => k.el.dataset.bgImgEmpty === '1') }; }), s);
const G0 = { cols: 2, rows: 2, text: ['00:칸 A 글', '01:칸 B 글', '10:', '11:'] };

test('K1 [대조] 칸 A copy → 칸 11 paste = 칸 붙이기 길', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s, 0); await clip(page, 'copy');
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  await pickCell(page, s, 3); await clip(page, 'paste'); await settle(page);
  expect((await grid(page, s.host)).text, 'K1').toEqual(['00:칸 A 글', '01:칸 B 글', '10:', '11:칸 A 글']);
  expect(s.errs).toEqual([]);
});
test('R1 행 1 copy → 행 2 고르고 paste = 행 2 아래 새 행(칸 A·B 글) · ⌘Z 한 번 = 되돌림', async ({ page }) => {
  const s = await scene(page);
  expect(await grid(page, s.host), '[전제]').toEqual(G0);
  await pickRow(page, s, 0); await clip(page, 'copy');
  await pickRow(page, s, 1, false); await clip(page, 'paste'); await settle(page);
  expect(await grid(page, s.host), 'R1 3행 · 새 행 3 = 행 1 사본').toEqual({ cols: 2, rows: 3, text: ['00:칸 A 글', '01:칸 B 글', '10:', '11:', '20:칸 A 글', '21:칸 B 글'] });
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z'); await settle(page);
  expect(await grid(page, s.host), 'R1 ⌘Z 한 번').toEqual(G0);
  expect(s.errs).toEqual([]);
});
test('R2 행 1 copy → 섹션 고르고 paste = 새 그리드 1×2 · 처음 그리드 그대로', async ({ page }) => {
  const s = await scene(page);
  await pickRow(page, s, 0); await clip(page, 'copy');
  await pickSec(page, s); await clip(page, 'paste'); await settle(page); await frames2(page);
  expect(await newGrids(page, s), 'R2 새 그리드 하나').toEqual([{ cols: 2, rows: 1, text: ['00:칸 A 글', '01:칸 B 글'], checker: [false, true] }]);
  expect(await grid(page, s.host), 'R2 처음 그리드 그대로').toEqual(G0);
  expect(s.errs).toEqual([]);
});
test('R3 행 1 cut → 섹션 고르고 paste = 처음 그리드 1행 · 새 그리드 1×2', async ({ page }) => {
  const s = await scene(page);
  await pickRow(page, s, 0); await clip(page, 'cut'); await settle(page);
  expect.soft(await grid(page, s.host), 'R3 잘라낸 뒤 처음 그리드 = 빈 행 하나').toEqual({ cols: 2, rows: 1, text: ['00:', '01:'] });
  await pickSec(page, s); await clip(page, 'paste'); await settle(page); await frames2(page);
  expect(await newGrids(page, s), 'R3 새 그리드 하나').toEqual([{ cols: 2, rows: 1, text: ['00:칸 A 글', '01:칸 B 글'], checker: [false, true] }]);
  expect(s.errs).toEqual([]);
});
