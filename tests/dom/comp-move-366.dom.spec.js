/* comp-move-366.dom.spec.js — 366 L(현빈 12601 · 지디·탑): 한 블럭에만 있는 칸 = Component 절로 · id·배선·저장 그대로 · 자리만
 *   M1 인용구(12) «한 줄/스택» qt-layout-group = Marks(special) 절 안 · Layout 묶음 밖 · Gap(qt-gap-number)은 Layout 그대로(표준 간격 슬롯)
 *   M2 옮긴 자리에서 «스택» 누름 = block.dataset.layout 'stack' · 단추 active 옮김(배선 그대로)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/comp-move-366.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); window.selectSection(s); await window.addQuoteBlock(); const b = [...document.querySelectorAll('#canvas .quote-block')].pop(); window.deselectAll(); window.selectBlock?.(b.id); window.showQuoteProperties(b); });
  await raf(page);
  return errs;
}
const where = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); if (!e) return null; const s = e.closest('.prop-section[data-sec]');
  return { sec: s?.dataset.sec ?? null, inLayGroup: !!e.closest('.prop-sec-group') }; }, id);

test('M1 인용구 한 줄/스택 = Marks(special) 절 · Layout 밖 · Gap 은 Layout', async ({ page }) => {
  const errs = await scene(page);
  expect(await where(page, 'qt-layout-group'), '★한 줄/스택 = special 절 · Layout 묶음 밖').toEqual({ sec: 'special', inLayGroup: false });
  expect(await where(page, 'qt-gap-number'), '[지킴] Gap = Layout 묶음 그대로').toEqual({ sec: 'layout', inLayGroup: true });
  expect(await page.evaluate(() => document.querySelectorAll('#qt-layout-group').length), 'id 하나').toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('M2 옮긴 자리 스택 누름 = 저장 키 layout stack · active 옮김', async ({ page }) => {
  const errs = await scene(page);
  await page.click('#qt-layout-group [data-qt-layout="stack"]'); await raf(page);
  const r = await page.evaluate(() => { const b = [...document.querySelectorAll('#canvas .quote-block')].pop(); return { layout: b.dataset.layout ?? null, act: document.querySelector('#qt-layout-group .active')?.dataset.qtLayout ?? null }; });
  expect(r, '★배선 그대로').toEqual({ layout: 'stack', act: 'stack' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
