/* rpqa-g3-featured.dom.spec.js — RPQA-G3-FEATURED-01(시트 0.9.14 255 · #39 · 탑 넘김 · 지디 배정 261202)
 *   comparison «강조 크기» 숫자 칸 끝에 단위 «×»(공용 .prop-unit) · 값 칸 id·값·featScale 무변.
 * ⛔아이맥 DOM 0 — 대성 인텔. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/rpqa-g3-featured.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

test('#39 comparison 강조 크기 = 숫자 칸 + 단위 «×»', async ({ page }) => {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    window.addComparisonBlock(); document.activeElement?.blur?.();
    const b = [...document.querySelectorAll('#canvas .comparison-block')].pop(); window.__b = b;
    window.deselectAll?.(); b.classList.add('selected'); window.showComparisonProperties(b);
  });
  await page.waitForFunction(() => !!document.getElementById('cmp-scale-num'), null, { timeout: 5000 });
  const r = await page.evaluate(() => { const n = document.getElementById('cmp-scale-num'); const box = n.closest('[data-part="number"]');
    return { unit: box?.querySelector('.prop-unit')?.textContent.trim() || null, v: n.value, step: n.step }; });
  expect(r).toEqual({ unit: '×', v: String(parseFloat(await page.evaluate(() => window.__b.dataset.featScale || '1.2'))), step: '0.05' });
  expect(errs, errs.join('\n')).toEqual([]);
});
