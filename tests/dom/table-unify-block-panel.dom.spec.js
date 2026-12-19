/* table-unify-block-panel.dom.spec.js — 0.9.14 표 통일 7단계 «블럭 패널 표준 v1»(BRIEF-T1 · 시안 v3 renderBlockPanel).
 * 자: Content = 헤더 켬끔 + 그리드 피커(buildGridPicker · 최대 8 · 고르면 그 칸 수 · ⌘Z 한 번) · Layout = ± 줄 뺌 · 세로 정렬(새 키 cellVAlign) ·
 *   열·행 간격(새 키 colGap/rowGap · 0 = border-collapse 그대로).
 * [음성] 새 표·패널 열기만으로는 새 키 0 · 간격 0 으로 되돌리면 table 인라인 0(옛 바이트). */
const { test, expect } = require('@playwright/test');
const { rpTabFor } = require('./_comp-tab.js');
const { bootApp } = require('./_root-harness.js');

async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    window.addTableBlock({ headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y'], ['C', '3', 'z'], ['D', '4', 'w']] });
    window.__b = sec.querySelector('.table-block'); window.selectBlock(window.__b.id);
  });
  return errs;
}
const size = (page) => page.evaluate(() => { const t = document.querySelector('.table-block .tb-table'); return [t.querySelector('tbody tr').children.length, t.querySelectorAll('tbody > tr').length, t.querySelector('thead tr').children.length]; });

test('B1 Content 그리드 피커 → 4×5 · ± 줄 없음 · ⌘Z 한 번 = 3×4', async ({ page }) => {
  const errs = await setup(page);
  await expect(page.locator('#tbl-row-plus')).toHaveCount(0);
  await expect(page.locator('#psec-content-body #tbl-grid-picker, [data-sec="content"] #tbl-grid-picker')).toHaveCount(1);
  expect(await page.locator('#tbl-grid-picker .grid-picker-cell').count()).toBe(64);
  await rpTabFor(page, '#tbl-grid-picker', 'component');   // ★기대 바뀜(0d3262457 f6 켬 · 13590)
  await page.locator('#tbl-grid-picker .grid-picker-cell[data-r="5"][data-c="4"]').click();
  expect(await size(page)).toEqual([4, 5, 4]);
  expect(await page.evaluate(() => [document.getElementById('tbl-grid-cols')?.value, document.getElementById('tbl-grid-rows')?.value]), '★기대 바뀜(#214 f3 82663bbe6 · 공용 Grid picker 부품 PART-grid-picker-13671) — 옛 제목 «Table (4×5)»(#tbl-grid-picker-title) → 부품 머리 줄 열·행 숫자 칸 4·5').toEqual(['4', '5']);
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('ControlOrMeta+z');
  expect(await size(page)).toEqual([3, 4, 3]);
  expect(errs).toEqual([]);
});

test('B2 세로 정렬 위 → cellVAlign=top · 칸 vertical-align top · 가운데 = 키 없음', async ({ page }) => {
  const errs = await setup(page);
  await rpTabFor(page, '#tbl-valign-group', 'component');   // ★기대 바뀜(0d3262457 f6 켬 · 13590)
  await page.locator('#tbl-valign-group [data-va="top"]').click();
  const va = () => page.evaluate(() => [document.querySelector('.table-block').dataset.cellVAlign ?? null, getComputedStyle(document.querySelector('.table-block tbody td')).verticalAlign]);
  expect(await va()).toEqual(['top', 'top']);
  await page.locator('#tbl-valign-group [data-va="middle"]').click();
  expect(await va()).toEqual([null, 'middle']);
  expect(errs).toEqual([]);
});

test('B3 열 간격 6 → separate · 6px 0px · 0 으로 = 인라인 0 · 키 0', async ({ page }) => {
  const errs = await setup(page);
  await rpTabFor(page, '#tbl-col-gap', 'component');   // ★기대 바뀜(0d3262457 f6 켬 · 13590)
  await page.fill('#tbl-col-gap', '6'); await page.press('#tbl-col-gap', 'Enter');
  const st = () => page.evaluate(() => { const b = document.querySelector('.table-block'), t = b.querySelector('.tb-table'); const s = getComputedStyle(t); return [s.borderCollapse, s.borderSpacing, b.dataset.colGap ?? null, t.getAttribute('style') || '']; });
  const a = await st();
  expect(a.slice(0, 3)).toEqual(['separate', '6px 0px', '6']);
  await page.fill('#tbl-col-gap', '0'); await page.press('#tbl-col-gap', 'Enter');
  const b = await st();
  expect(b[0]).toBe('collapse');
  expect(b[2]).toBeNull();
  expect(b[3]).not.toMatch(/border-(collapse|spacing)/);
  expect(errs).toEqual([]);
});

test('[음성] B4 새 표 + 패널 열기 = 새 키 0', async ({ page }) => {
  const errs = await setup(page);
  const ks = await page.evaluate(() => Object.keys(document.querySelector('.table-block').dataset));
  for (const k of ['cellVAlign', 'colGap', 'rowGap']) expect(ks).not.toContain(k);
  expect(errs).toEqual([]);
});
