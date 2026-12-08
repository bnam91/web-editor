/* cmp-unify-m1-select.dom.spec.js — M1 비교 칸 여럿 고르기(ds/0914-cmp-unify · 261125).
 * 블럭 골라진 뒤 두 번째 클릭 = 칸 · ⇧ = 기준 칸부터 사각 · ⌘ = 한 칸 넣고/빼기 · 표식 = cmp-cell-selected(그림 칸) / ln-cell-selected(글 칸) 그대로(런타임).
 * 시안 정본 ~/.gd-work/block-unify-mocks/cmp/cmp.js 고르기 절. ⛔고정 대기 0.
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js cmp-unify-m1 --workers=1 */
const { test, expect } = require('@playwright/test');
const { setup, pickCell, clickCell, marked } = require('./_cmpu-harness.js');

const sel = (page) => page.evaluate(() => (window.cmpGetSelCells?.(document.getElementById(window.__bid)) || []).map(a => a.colIdx + ',' + a.rowIdx).sort());

test('S1 ⇧ 사각 — (0,0) 고르고 ⇧(1,2) → 6칸(그림 칸 포함) · 블럭 하나만 골라짐', async ({ page }) => {
  const errs = await setup(page);
  await pickCell(page, 0, 0);
  await clickCell(page, 1, 2, ['Shift']);
  await page.waitForFunction(() => (window.cmpGetSelCells?.(document.getElementById(window.__bid)) || []).length === 6, null, { timeout: 3000 });
  const want = ['0,0', '0,1', '0,2', '1,0', '1,1', '1,2'];
  expect(await sel(page)).toEqual(want);
  expect(await marked(page), '표식 = 고른 6칸').toEqual(want);
  expect(await page.evaluate(() => document.querySelector('#sB .cmp-row[data-col-idx="1"][data-row-idx="0"]').classList.contains('cmp-cell-selected')), '그림 칸 = cmp-cell-selected').toBe(true);
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .selected:not(.section-block)').length), '블럭 고르기는 그대로 하나').toBe(1);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('S2 ⌘ 한 칸 — 넣고(2칸) 다시 ⌘ 로 빼기(1칸) · 재렌더 뒤에도 표식 유지', async ({ page }) => {
  const errs = await setup(page);
  await pickCell(page, 0, 0);
  await clickCell(page, 2, 2, ['Meta']);
  await page.waitForFunction(() => (window.cmpGetSelCells?.(document.getElementById(window.__bid)) || []).length === 2, null, { timeout: 3000 });
  expect(await marked(page)).toEqual(['0,0', '2,2']);
  await page.evaluate(() => window.renderComparison(document.getElementById(window.__bid)));
  expect(await marked(page), '재렌더 뒤 그대로').toEqual(['0,0', '2,2']);
  await clickCell(page, 2, 2, ['Meta']);
  await page.waitForFunction(() => (window.cmpGetSelCells?.(document.getElementById(window.__bid)) || []).length === 1, null, { timeout: 3000 });
  expect(await marked(page)).toEqual(['0,0']);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('S3 그냥 클릭 = 한 칸으로 돌아감 · 블럭 풀면 고른 칸 0 · 저장본에 표식 없음', async ({ page }) => {
  const errs = await setup(page);
  await pickCell(page, 0, 0);
  await clickCell(page, 2, 1, ['Shift']);
  await page.waitForFunction(() => (window.cmpGetSelCells?.(document.getElementById(window.__bid)) || []).length === 6, null, { timeout: 3000 });
  expect(await page.evaluate(() => document.getElementById(window.__bid).outerHTML.includes('-cell-selected')), '전제 — 표식이 DOM 에 있다').toBe(true);
  await clickCell(page, 2, 0);
  await page.waitForFunction(() => (window.cmpGetSelCells?.(document.getElementById(window.__bid)) || []).length === 1, null, { timeout: 3000 });
  expect(await marked(page)).toEqual(['2,0']);
  await page.evaluate(() => window.deselectAll());
  expect(await sel(page), '풀면 0').toEqual([]);
  expect(await marked(page)).toEqual([]);
  expect(errs, errs.join('\n')).toEqual([]);
});
