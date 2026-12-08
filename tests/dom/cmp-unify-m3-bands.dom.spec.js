/* cmp-unify-m3-bands.dom.spec.js — M3 비교 머리띠(위 = 칼럼 · 왼 = 행) + M4 오른쪽 ＋ 칼럼(ds/0914-cmp-unify · 261125).
 * 꼴 = 그리드 머리띠 `.grd-headband`(#ss-handles-overlay) · ＋ = `.ln-add-btn[data-grd-add=col]`. 손잡이 모듈 = js/cmp-handles.js(⛔overlay-handles.js).
 * 고르기 = 그 칼럼/행 칸 전부 · 끌어 순서(칼럼 = 강조 인덱스 따라감 · 행 = 모든 칼럼 rows[r] + rowHeights 같이) · ⌫(칼럼 최소 2 · 강조 칼럼 지우면 강조 없음+알림 · 행 최소 1).
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/cmp-unify-m3-bands.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { setup, pickCell, cols } = require('./_cmpu-harness.js');
const { waitStableRect } = require('./_root-harness.js');

const band = (axis, i) => `#ss-handles-overlay > .grd-headband[data-cmp-band][data-axis="${axis}"][data-i="${i}"]`;
const titles = async (page) => (await cols(page)).map(c => c.title);
const feat = (page) => page.evaluate(() => document.getElementById(window.__bid).dataset.featured);
const toast = (page) => page.evaluate(() => document.getElementById('editor-toast')?.textContent || '');
const nSel = (page) => page.evaluate(() => (window.cmpGetSelCells?.(document.getElementById(window.__bid)) || []).length);
async function tapBand(page, axis, i) { const r = await waitStableRect(page, band(axis, i)); await page.mouse.click(r.cx, r.cy); }
async function dragBand(page, axis, from, toSel) {
  const a = await waitStableRect(page, band(axis, from));
  const b = await waitStableRect(page, toSel);
  await page.mouse.move(a.cx, a.cy); await page.mouse.down();
  await page.mouse.move(a.cx + (axis === 'col' ? 10 : 0), a.cy + (axis === 'row' ? 10 : 0));
  const x = axis === 'col' ? b.left + b.width - 4 : b.cx, y = axis === 'row' ? b.top + b.height - 4 : b.cy;
  await page.mouse.move(x, y, { steps: 5 }); await page.mouse.up();
}

test('B1 블럭 고르면 머리띠 칼럼 3 · 행 3 · 풀면 0', async ({ page }) => {
  const errs = await setup(page);
  await pickCell(page, 0, 0);
  await page.waitForFunction(() => document.querySelectorAll('#ss-handles-overlay > .grd-headband[data-cmp-band]').length === 6, null, { timeout: 3000 });
  expect(await page.evaluate(() => [...document.querySelectorAll('#ss-handles-overlay > .grd-headband[data-cmp-band][data-axis="col"]')].map(b => b.textContent))).toEqual(['A', 'B ★', 'C']);
  await page.evaluate(() => window.deselectAll());
  await page.waitForFunction(() => document.querySelectorAll('#ss-handles-overlay > .grd-headband[data-cmp-band]').length === 0, null, { timeout: 3000 });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('B2 칼럼 머리띠 누름 = 그 칼럼 칸 전부 · ⌫ = 칼럼 지움(강조 인덱스 따라감) · ⌘Z 한 번', async ({ page }) => {
  const errs = await setup(page);
  await pickCell(page, 0, 0);
  await tapBand(page, 'col', 0);
  await expect.poll(() => nSel(page)).toBe(3);
  await page.keyboard.press('Backspace');
  await expect.poll(() => titles(page)).toEqual(['B', 'C']);
  expect(await feat(page), '강조 B 가 0 으로 따라감').toBe('0');
  expect(await page.evaluate(() => !!document.getElementById(window.__bid)), '블럭은 안 지워짐').toBe(true);
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => page.evaluate(() => JSON.parse(document.querySelector('#sB .comparison-block').dataset.cols).map(c => c.title))).toEqual(['A', 'B', 'C']);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('B3 강조 칼럼 지우면 강조 없음 + 알림 · 2칼럼에서 ⌫ = 거절 알림', async ({ page }) => {
  const errs = await setup(page);
  await pickCell(page, 0, 0);
  await tapBand(page, 'col', 1);
  await page.keyboard.press('Delete');
  await expect.poll(() => titles(page)).toEqual(['A', 'C']);
  expect(await feat(page)).toBe('-1');
  expect(await toast(page)).toContain('강조');
  expect(await page.evaluate(() => document.querySelectorAll('#sB .cmp-col.cmp-feat').length), '강조 칼럼 그림 0').toBe(0);
  await tapBand(page, 'col', 0);
  await page.keyboard.press('Delete');
  await expect.poll(() => toast(page)).toContain('2개');
  expect(await titles(page)).toEqual(['A', 'C']);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('B4 칼럼 머리띠 끌어 순서 — A 를 C 뒤로 → B C A · 강조(B) 따라감', async ({ page }) => {
  const errs = await setup(page);
  await pickCell(page, 0, 0);
  await dragBand(page, 'col', 0, '#sB .cmp-col[data-col-idx="2"]');
  await expect.poll(() => titles(page)).toEqual(['B', 'C', 'A']);
  expect(await feat(page)).toBe('0');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('B5 행 머리띠 — 끌어 순서(모든 칼럼 rows + rowHeights 같이) · ⌫ 행 지움', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => { const b = document.getElementById(window.__bid); b.dataset.rowHeights = JSON.stringify([100, null, 90]); window.renderComparison(b); });
  await pickCell(page, 0, 0);
  await dragBand(page, 'row', 0, '#sB .cmp-row[data-col-idx="0"][data-row-idx="2"]');
  await expect.poll(async () => (await cols(page)).map(c => c.rows.map(r => r.text))).toEqual([['a1', 'a2', 'a0'], ['b1', 'b2', 'b0'], ['c1', 'c2', 'c0']]);
  expect(await page.evaluate(() => JSON.parse(document.getElementById(window.__bid).dataset.rowHeights))).toEqual([null, 90, 100]);
  await tapBand(page, 'row', 0);
  await expect.poll(() => nSel(page)).toBe(3);
  await page.keyboard.press('Backspace');
  await expect.poll(async () => (await cols(page)).map(c => c.rows.length)).toEqual([2, 2, 2]);
  expect(errs, errs.join('\n')).toEqual([]);
});

