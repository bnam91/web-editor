/* rpqa-shared-s17.dom.spec.js — 0.9.14 우측패널 검수 공용 S17(탑 브리프 더함 2 · g2#13 · asks 1ac36d052 K2 chipTops)
 *   S17 코인 각인 기호 칩 줄 — 라벨 없음(라벨 칸을 주면 칩 다섯이 공용 .prop-align-btn 최소 폭 때문에 두 줄) →
 *         공용 칩 줄(라벨 + 칩 다섯 이하)이 한 줄을 버팀 · 코인 «기호» 라벨 되살림 · 칩 글자 안 잘림
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s17.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

test('S17 코인 기호 칩 줄 = 라벨 + 칩 다섯 한 줄', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    const b = window.makeStickerBlock({ shape: 'coin', seed: 201, x: 120, y: 80 }); (sec.querySelector('.section-inner') || sec).appendChild(b); window.bindStickerSelect?.(b);
    window.deselectAll?.(); window.selectBlock?.(b.id) ?? b.click();
  });
  await page.waitForSelector('#stk-coin-glyphs [data-coin-glyph]');
  const r = await page.evaluate(() => { const g = document.getElementById('stk-coin-glyphs'); const chips = [...g.querySelectorAll('[data-coin-glyph]')];
    const row = g.closest('.prop-row'), metal = document.getElementById('stk-coin-metal')?.closest('.prop-row');
    return { label: row.querySelector(':scope > .prop-label')?.textContent.trim() || '', tops: new Set(chips.map((b) => Math.round(b.getBoundingClientRect().top))).size,
      fit: chips.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent.trim()), rowH: Math.round(row.getBoundingClientRect().height), metalH: Math.round(metal.getBoundingClientRect().height),
      w: chips.map((b) => Math.round(b.getBoundingClientRect().width)) }; });
  console.log('S17', JSON.stringify(r));
  expect(r.label, '★기호 줄 라벨').toBe('기호');
  expect(r.tops, '★칩 다섯 한 줄').toBe(1);
  expect(r.fit, '★칩 글자 안 잘림').toEqual([]);
  expect(r.rowH, '줄 높이 = 재질 줄').toBe(r.metalH);
  expect(errs, errs.join('\n')).toEqual([]);
});
