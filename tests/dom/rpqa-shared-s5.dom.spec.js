/* rpqa-shared-s5.dom.spec.js — 0.9.14 우측패널 검수 공용 S5(탑 브리프 · g1 typo#18 · g1#18)
 *   S5 블럭 고유 절(special)이 Templates·Export 밑 맨 끝 → SECTION_ORDER 에서 special 을 template 앞으로(… Effects → [GIF] → [Special] → Templates → Export)
 *   잼 = #panel-right 맨 위 절(data-sec) 순서 — special 이 template 보다 앞 · GIF(special 제목 GIF)는 그대로 Effects 바로 뒤
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s5.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const ENTRIES = {
  quote: async () => { await window.addQuoteBlock(); },
  coin: async () => { const sec = document.querySelector('.section-block'); const b = window.makeStickerBlock({ shape: 'coin', seed: 201, x: 120, y: 80 }); (sec.querySelector('.section-inner') || sec).appendChild(b); window.bindStickerSelect?.(b); window.deselectAll?.(); window.selectBlock?.(b.id) ?? b.click(); },
};
for (const [name, body] of Object.entries(ENTRIES))
  test(`S5 블럭 고유 절 = Templates 앞 — ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async (src) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
      const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec); await (0, eval)(`(${src})`)();
    }, body.toString());
    await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-section[data-sec="special"]') && !!document.querySelector('#panel-right .prop-section[data-sec="template"]'), null, { timeout: 5000 });
    const order = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].filter((s) => !s.parentElement.closest('.prop-section[data-sec]')).map((s) => s.dataset.sec));
    console.log('S5', name, JSON.stringify(order));
    const sp = order.indexOf('special'), tp = order.indexOf('template');
    expect(sp, '[전제] special 절').toBeGreaterThan(-1);
    expect(sp, `★special 이 Templates 앞 ${JSON.stringify(order)}`).toBeLessThan(tp);
    expect(errs, errs.join('\n')).toEqual([]);
  });
