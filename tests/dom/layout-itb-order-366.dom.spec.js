/* layout-itb-order-366.dom.spec.js — 366 L(layout_v1.23 · 표준 덤프 8910 58224a7 · 10 아이콘글) Layout 묶음 차례 = Dimensions → Padding → Direction·Icon Y·Gap
 *   앱 지금 = Size → Layout(Direction·Icon Y·Gap) → Padding · 표준 = 블럭 고유 줄(방향·아이콘 세로·간격)이 Padding 아래(v1.6 «3군 = Layout 맨 아래»)
 *   O1 아이콘글 = 묶음 몸 차례 size → padding → layout · 칸 id 그대로(itb-dir-*·itb-dy-*·itb-gap-number)
 *   O2 [지킴] 보통 글(04) = 옛 차례(size → layout → padding · Text align 은 T 갈래 몫)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/layout-itb-order-366.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, make) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (make) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); window.selectSection(s); await eval(make); const tb = [...document.querySelectorAll('#canvas .text-block')].pop(); window.deselectAll(); window.selectBlock?.(tb.id); window.showTextProperties(tb); }, make);
  await raf(page);
  return errs;
}
const order = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-sec-group > .prop-sec-part')].map((p) => p.dataset.sec));

test('O1 아이콘글 = Dimensions → Padding → Direction·Icon Y·Gap', async ({ page }) => {
  const errs = await scene(page, 'window.addIconTextBlock()');
  const o = await order(page);
  console.log('[O1 실측]', JSON.stringify(o));
  expect(o, '★묶음 몸 차례 = size → padding → layout').toEqual(['size', 'padding', 'layout']);
  expect(await page.evaluate(() => !!document.getElementById('itb-gap-number')), '칸 id 그대로').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('O2 [지킴] 보통 글 = 옛 차례', async ({ page }) => {
  const errs = await scene(page, "window.addTextBlock('body')");
  expect(await order(page), '[지킴] size → layout → padding').toEqual(['size', 'layout', 'padding']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
