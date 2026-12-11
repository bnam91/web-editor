/* rpqa-shared-s9.dom.spec.js — 0.9.14 우측패널 검수 공용 S9(탑 asks.md · 공용 갈래)
 *   S9 카드 안(.prop-cell-card) 색 칸 % 잘림 0 — 표준 색 칸 바닥 폭(121)이 카드 안 폭보다 커서 끝(알파 % 칸)이 줄 밖으로 잘렸다 · g4#22 laurel «잎 색상»
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s9.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');   // FIXQ-0914 ⓐ·S S9 — ⑥ f6 켬: 로렐 카드 잎 색 = content(tabmove-⑥ #lrl-cell-leaf-0-color notab→component · 13590) → Component 탭에서 잼

async function insert(page, entry, arg) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ entry, arg }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    await (arg === undefined ? window[entry]() : window[entry](arg));
  }, { entry, arg });
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-block-name'), null, { timeout: 5000 });
  return errs;
}

test('S9 laurel 칸 카드 잎 색상 칸 잘림 0', async ({ page }) => {
  const errs = await insert(page, 'addLaurelBlock');
  await rpTabFor(page, '#panel-right .prop-cell-card .prop-color-field', 'component');
  const r = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-cell-card .prop-color-field')].filter((f) => f.offsetParent).map((f) => {
    const row = f.closest('.prop-color-row, .prop-row'), fr = f.getBoundingClientRect(), rr = row.getBoundingClientRect();
    const a = f.querySelector('.prop-color-alpha, input[type="number"], .prop-color-alpha-input'); const ar = a?.getBoundingClientRect();
    return { over: Math.round(fr.right - rr.right), alphaOver: ar ? Math.round(ar.right - rr.right) : null };
  }));
  console.log('S9', JSON.stringify(r));
  expect(r.length, '[전제] 카드 안 색 칸').toBeGreaterThan(0);
  for (const c of r) expect(c.over, '색 칸 끝이 줄 밖').toBeLessThanOrEqual(0);
  expect(errs, errs.join('\n')).toEqual([]);
});
