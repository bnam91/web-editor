/* cmp-unify-m4-addcol.dom.spec.js — M4 비교 오른쪽 ＋ = 칼럼 추가(ds/0914-cmp-unify · 261125). 꼴 = `.ln-add-btn[data-grd-add=col]`(행 ＋ t13C-10 과 같은 층·꼴) · 상한 8 = 흐림.
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/cmp-unify-m4-addcol.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { setup, pickCell, cols } = require('./_cmpu-harness.js');
const { waitStableRect } = require('./_root-harness.js');

test('M4 오른쪽 ＋ = 칼럼 추가(빈 칸 · 행 수 같음) · 8 이면 흐림', async ({ page }) => {
  const errs = await setup(page);
  await pickCell(page, 0, 0);
  const plus = '.ln-add-btn[data-grd-add="col"]';
  await page.waitForSelector(plus, { timeout: 3000 });
  const r = await waitStableRect(page, plus);
  await page.mouse.click(r.cx, r.cy);
  await expect.poll(async () => (await cols(page)).length).toBe(4);
  const c = await cols(page);
  expect(c[3].rows.map(x => x.text)).toEqual(['', '', '']);
  await page.evaluate(() => { const b = document.getElementById(window.__bid); const cs = JSON.parse(b.dataset.cols); while (cs.length < 8) cs.push({ title: '', rows: [{ type: 'text', text: '' }, { type: 'text', text: '' }, { type: 'text', text: '' }] }); b.dataset.cols = JSON.stringify(cs); window.renderComparison(b); });
  await page.waitForFunction((s) => document.querySelector(s)?.disabled === true, plus, { timeout: 3000 });
  expect(errs, errs.join('\n')).toEqual([]);
});
