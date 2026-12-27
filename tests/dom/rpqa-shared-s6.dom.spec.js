/* rpqa-shared-s6.dom.spec.js — 0.9.14 우측패널 검수 공용 S6(탑 asks.md · 공용 갈래)
 *   S6 Fill 부품 안 VAR 칩 줄(.ui-fill > .cv-chips · slotsBelow) 한 줄 — 끝 칼럼 규칙이 절 몸 직속 칩 줄에만 닿아 «강조» 칩이 둘째 줄로 꺾였다 · g4#32 quote
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s6.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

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

test('S6 quote Fill 슬롯 VAR 칩 한 줄', async ({ page }) => {
  const errs = await insert(page, 'addQuoteBlock');
  const r = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec="fill"] .cv-chips')].filter((c) => c.offsetParent)
    .map((c) => ({ inSlot: !!c.closest('.ui-fill, .prop-std .slot'), tops: [...new Set([...c.children].filter((k) => k.offsetParent).map((k) => { const r = k.getBoundingClientRect(); return Math.round((r.top + r.bottom) / 2); }))].length   /* 줄 = 가운데 높이(VAR 라벨은 칩보다 낮아 top 이 달라도 같은 줄) */, n: c.children.length, w: Math.round(c.getBoundingClientRect().width), pw: Math.round(c.parentElement.getBoundingClientRect().width), pd: getComputedStyle(c.parentElement).display + '/' + getComputedStyle(c.parentElement).flexDirection, kids: [...c.children].map((k) => Math.round(k.getBoundingClientRect().width)) })));
  console.log('S6', JSON.stringify(r));
  expect(r.filter((c) => c.inSlot).length, '[전제] Fill 부품 안 칩 줄').toBeGreaterThan(0);
  for (const c of r) expect(c.tops, '칩 줄 수').toBe(1);
  expect(errs, errs.join('\n')).toEqual([]);
});
