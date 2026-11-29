/* banner02-typo-b7.dom.spec.js — 0.9.14 RP-STD2-MATRIX-B7 (탑 W6) · banner02 줄 글 칸 → 표준 Typography
 * 칸
 *   T1 Typography 절 = 표준 부품(글꼴 고르개·굵기·크기·자간) · 손짠 select 0 · 크기 칸 data-line-size-num 그대로
 *   T2 크기 입력 → 줄 size 같은 키 · ⌘Z 한 걸음
 *   T3 굵기·자간 → fontWeight(수)·letterSpacing 같은 키
 *   T4 글꼴 고르개에서 Inter → fontFamily 에 Inter · ⌘Z 한 걸음
 *   N1 옛 문서 바이트 무변 — 패널 열기만으로 직렬화가 안 바뀐다
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { expectOneUndoStep } = require('./_history-step.js');

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    window.addBanner02Block();
  });
  await expect(page.locator('#bn2-line-0-typo-size-number')).toHaveCount(1);
  return errs;
}
const line0 = (page) => page.evaluate(() => window._bn2Lines.read([...document.querySelectorAll('#canvas .banner02-block')].pop())[0]);
const setNum = (page, sel, v) => page.evaluate(([sel, v]) => {
  const n = document.querySelector(sel); n.value = String(v);
  n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true }));
}, [sel, v]);

test('T1 Typography 절 = 표준 부품 · 손짠 0 · 크기 칸 옛 표식', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => {
    const sec = document.querySelector('#panel-right .prop-section[data-sec="typography"]');
    return { sec: !!sec, picker: !!sec?.querySelector('#bn2-line-0-typo-font-trigger'), weight: !!sec?.querySelector('#bn2-line-0-typo-font-weight'),
      size: !!sec?.querySelector('[data-line-size-num="0"]#bn2-line-0-typo-size-number'), ls: !!sec?.querySelector('#bn2-line-0-typo-ls-number'),
      old: document.querySelectorAll('#panel-right [data-line-font], #panel-right [data-line-weight], #panel-right [data-line-ls]').length };
  });
  expect(r).toEqual({ sec: true, picker: true, weight: true, size: true, ls: true, old: 0 });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('T2 크기 → size 키 · ⌘Z 한 걸음', async ({ page }) => {
  const errs = await scene(page);
  const s0 = (await line0(page)).size;
  await expectOneUndoStep(page, () => setNum(page, '[data-line-size-num="0"]', 33), '배너 줄 크기');
  expect((await line0(page)).size, '⌘Z 뒤 옛 크기').toBe(s0);
  await setNum(page, '[data-line-size-num="0"]', 33);
  expect((await line0(page)).size).toBe(33);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('T3 굵기·자간 → fontWeight · letterSpacing 키', async ({ page }) => {
  const errs = await scene(page);
  await page.selectOption('#bn2-line-0-typo-font-weight', '700');
  expect((await line0(page)).fontWeight).toBe(700);
  await setNum(page, '#bn2-line-0-typo-ls-number', 2.5);
  expect((await line0(page)).letterSpacing).toBe(2.5);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('T4 글꼴 고르개 Inter → fontFamily · ⌘Z 한 걸음', async ({ page }) => {
  const errs = await scene(page);
  const f0 = (await line0(page)).fontFamily || '';
  await page.click('#bn2-line-0-typo-font-trigger');
  const item = page.locator('#bn2-line-0-typo-font-list .font-item', { hasText: 'Inter' }).first();
  await expect(item).toBeVisible();
  await expectOneUndoStep(page, () => item.click(), '배너 줄 글꼴');
  expect((await line0(page)).fontFamily || '', '⌘Z 뒤 옛 글꼴').toBe(f0);
  await page.click('#bn2-line-0-typo-font-trigger');
  await page.locator('#bn2-line-0-typo-font-list .font-item', { hasText: 'Inter' }).first().click();
  expect((await line0(page)).fontFamily).toMatch(/Inter/);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('N1 패널 열기만으로 저장 바이트 무변', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => {
    const b = [...document.querySelectorAll('#canvas .banner02-block')].pop();
    window.deselectAll?.();
    const a = window.getSerializedCanvas();
    window.showBanner02Properties(b);
    window.showBanner02Properties(b, null);   // «전체» 줄 — 줄마다 한 벌
    return { same: a === window.getSerializedCanvas(), n: document.querySelectorAll('#panel-right [data-line-size-num]').length,
      lines: window._bn2Lines.read(b).length };
  });
  expect(r.same, '패널 열기가 직렬화를 바꿨다').toBe(true);
  expect(r.n, '«전체» = 줄마다 크기 칸').toBe(r.lines);
  expect(errs, errs.join('\n')).toEqual([]);
});
