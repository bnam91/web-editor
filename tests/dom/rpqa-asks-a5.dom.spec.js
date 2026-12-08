/* rpqa-asks-a5 — 0.9.14 우측패널 검수 판정 A5(지디 261128 · g3#4) 그리드 Fill 머리 ＋/−
 *   G1 블럭만 고름 · 배경 꺼짐 → Fill 머리 ＋(#grd-bbg-fill-add) · «켜기» 체크(#grd-bbg-toggle) 0 · 몸 = 표준 «칠 없음» 줄
 *   G2 ＋ = blockBgOn '1' · − 산다 · − = blockBgOn 지움 · ⌘Z 한 번 = 다시 켜짐 (키 그대로 · 새 키 0)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection();
    window.deselectAll(); window.selectSection(sec); window.addGridBlock(); const g = [...sec.querySelectorAll('.grid-block')].pop(); g.id = 'gA5';
    window.selectBlock?.(g.id); window.showGridProperties?.(g); window.clearHistory?.();
  });
  await page.waitForSelector('#grd-bbg-section', { state: 'attached' });
  return errs;
}
const on = (page) => page.evaluate(() => document.getElementById('gA5').dataset.blockBgOn || '');

test('A5 G1 그리드 Fill — 머리 ＋ · 체크 0 · 몸 = 칠 없음', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => ({
    add: !!document.querySelector('#panel-right .prop-section[data-sec="fill"] #grd-bbg-fill-add'),
    toggle: !!document.getElementById('grd-bbg-toggle'),
    empty: !!document.querySelector('#grd-bbg-section .ui-fill[data-empty="1"]'),
  }));
  expect(r).toEqual({ add: true, toggle: false, empty: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A5 G2 ＋ 켬 · − 끔 · ⌘Z 한 칸', async ({ page }) => {
  const errs = await scene(page);
  await page.locator('#grd-bbg-fill-add').click();
  await page.waitForSelector('#grd-bbg-color', { state: 'attached' });
  expect(await on(page)).toBe('1');
  const rm = await page.evaluate(() => ({ dis: document.getElementById('grd-bbg-fill-remove')?.getAttribute('aria-disabled') || null, add: !!document.getElementById('grd-bbg-fill-add') }));
  expect(rm, '− 산다 · ＋ 없음').toEqual({ dis: null, add: false });
  await page.locator('#grd-bbg-fill-remove').click();
  await page.waitForSelector('#grd-bbg-fill-add', { state: 'attached' });
  expect(await on(page)).toBe('');
  await page.evaluate(() => window.undo?.());
  await expect.poll(() => on(page), '⌘Z 한 번 = 다시 켬').toBe('1');
  expect(errs, errs.join(' | ')).toEqual([]);
});
