/* rpqa-shared-s3.dom.spec.js — 0.9.14 우측패널 검수 공용 S3(탑 asks.md · 공용 갈래)
 *   S3 표준 Effects 줄 이름(.ui-fx-row-label) 글자 크기 = 패널 라벨(.prop-label) 크기 — 규칙 없어 상속(큼) · g1 typo#10 · g4#30
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s3.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function open(page, add, cls, openFn) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls, openFn }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('.' + cls)); (0, eval)(add);
    const b = [...sec.querySelectorAll('.' + cls)].find((x) => !before.has(x)); if (!b) throw new Error('새 ' + cls + ' 없음');
    window.__b = b; window[openFn](b);
  }, { add, cls, openFn });
  return errs;
}

for (const [name, add, cls, fn] of [
  ['modal', 'window.addModalBlock()', 'modal-block', 'showModalProperties'],
  ['mockup', 'window.addMockupBlock()', 'mockup-block', 'showMockupProperties'],
  ['cert', 'window.addCertBlock()', 'cert-block', 'showCertProperties'],
]) {
  test(`S3 ${name} 효과 줄 이름 글자 크기 = 라벨 크기`, async ({ page }) => {
    const errs = await open(page, add, cls, fn);
    const r = await page.evaluate(() => {
      const fs = (el) => el && getComputedStyle(el).fontSize;
      const lab = [...document.querySelectorAll('#panel-right .prop-label')].find((l) => l.offsetParent);
      return { fx: [...document.querySelectorAll('#panel-right .ui-fx-row-label')].map(fs), label: fs(lab) };
    });
    console.log('S3', name, JSON.stringify(r));
    expect(r.fx.length, '효과 줄 이름 있음').toBeGreaterThan(0);
    for (const f of r.fx) expect(f, '효과 줄 이름 크기').toBe(r.label);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
