/* rpqa-shared-s4.dom.spec.js — 0.9.14 우측패널 검수 공용 S4(탑 asks.md · 공용 갈래)
 *   S4 표준 Typography(_typo-section) 굵기 select 글 잘림 0 — 가장 긴 굵기 이름(ExtraBold 800)도 select 글 자리에 든다 · g1 typo#5 · g3#16 modal
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s4.dom.spec.js */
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

for (const [name, entry, arg] of [['h2', 'addTextBlock', 'h2'], ['body', 'addTextBlock', 'body'], ['modal', 'addModalBlock']]) {
  test(`S4 ${name} 굵기 select 잘림 0`, async ({ page }) => {
    const errs = await insert(page, entry, arg);
    const r = await page.evaluate(() => {
      const s = [...document.querySelectorAll('#panel-right select[id$="-font-weight"]')].find((x) => x.offsetParent);
      if (!s) return null;
      const cs = getComputedStyle(s), probe = document.createElement('span');
      probe.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${cs.font};letter-spacing:${cs.letterSpacing}`;
      document.body.appendChild(probe);
      const need = Math.max(...[...s.options].map((o) => { probe.textContent = o.textContent.trim(); return probe.getBoundingClientRect().width; }));
      probe.remove();
      const room = s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      return { id: s.id, need: Math.ceil(need), room: Math.floor(room), w: Math.round(s.getBoundingClientRect().width) };
    });
    console.log('S4', name, JSON.stringify(r));
    expect(r, '보이는 굵기 select').not.toBeNull();
    expect(r.need, `굵기 이름 ${r.need} > 글 자리 ${r.room}`).toBeLessThanOrEqual(r.room);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
