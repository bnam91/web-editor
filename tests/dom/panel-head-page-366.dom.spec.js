/* panel-head-page-366.dom.spec.js — PANEL-HEAD-NAME-PAGE-01(현빈 12578 · 지디 · 366 P/L 갈래 합침)
 *   블럭 패널 머리 = 공용 blockHeaderHTML(_helpers.js) · 페이지 패널(75 · 아무것도 안 고름)은 손짠 마크업이라 공용 꼴(.prop-block-info 감쌈)이 아니었다
 *   H1 페이지 패널 머리 = 공용 꼴: .prop-block-label > .prop-block-icon(앱 페이지 아이콘 그대로) + .prop-block-info > .prop-block-name «Page»
 *   H2 [지킴] 다른 패널(섹션 70) 머리 = 공용 꼴 그대로(이 고침이 안 닿음)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/panel-head-page-366.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const head = (page) => page.evaluate(() => { const l = document.querySelector('#panel-right .prop-block-label'); if (!l) return null;
  return { info: !!l.querySelector(':scope > .prop-block-info > .prop-block-name'), name: l.querySelector('.prop-block-name')?.textContent.trim() ?? null,
    icon: !!l.querySelector(':scope > .prop-block-icon > svg'), kids: [...l.children].map((c) => c.className) }; });

test('H1 페이지 패널 머리 = 공용 blockHeaderHTML 꼴 · 이름 «Page» · 아이콘 그대로', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties?.(); });
  await page.waitForSelector('#panel-right .prop-block-label');
  const h = await head(page);
  console.log('[H1 실측]', JSON.stringify(h));
  expect(h && h.kids, '★머리 자식 = 아이콘 · 정보(공용 꼴)').toEqual(['prop-block-icon', 'prop-block-info']);
  expect([h.info, h.name, h.icon], '★.prop-block-info > .prop-block-name «Page» · 아이콘 svg').toEqual([true, 'Page', true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H2 [지킴] 섹션 패널 머리 = 공용 꼴 그대로', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const s = await window.addSection(); window.selectSection(s); window.showSectionProperties(s); });
  await page.waitForSelector('#panel-right .prop-block-label');
  const h = await head(page);
  expect(h && h.info, '[지킴] 섹션 머리 = .prop-block-info 감쌈').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
