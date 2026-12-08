/* rpqa-shared-s16.dom.spec.js — 0.9.14 우측패널 검수 공용 S16(탑 브리프 더함 2 · g1#40)
 *   S16 Layout 묶음 — 조각(Size→Padding 등) 사이 틈 8 · 줄 사이 6 = 한 절 안 틈 두 값 → 하나(줄 틈 --ui-space-1_5)
 *   잼 = 이웃 조각 경계 틈(앞 조각 마지막 보이는 자식 아래 → 뒤 조각 첫 보이는 자식 위) = 줄 틈 토큰(--ui-space-1_5)
 *   (조각 안 줄 틈은 슬라이더·select 자리 등 줄마다 꼴이 달라 이 시험이 재지 않는다)
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s16.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

for (const entry of ['addGridBlock'])   // 조각 둘 넘게 보이는 묶음(글·갭 = 오늘 Size 하나뿐)
  test(`S16 Layout 묶음 조각 사이 틈 = 줄 틈 — ${entry}`, async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (entry) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec); await window[entry]();
  }, entry);
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-sec-group .prop-sec-part'), null, { timeout: 5000 });
  const r = await page.evaluate(() => {
    const vis = (e) => !!(e.offsetWidth || e.offsetHeight);
    const g = document.querySelector('#panel-right .prop-sec-group');
    const parts = [...g.querySelectorAll('.prop-section.prop-sec-part[data-sec]')].filter(vis);
    const kids = (p) => [...p.querySelectorAll('*')].filter((e) => vis(e) && e.getBoundingClientRect().height > 0);
    const bounds = [];
    for (let i = 1; i < parts.length; i++) {
      const a = kids(parts[i - 1]), b = kids(parts[i]); if (!a.length || !b.length) continue;
      const bot = Math.max(...a.map((e) => e.getBoundingClientRect().bottom)), top = Math.min(...b.map((e) => e.getBoundingClientRect().top));
      bounds.push({ at: parts[i - 1].dataset.sec + '→' + parts[i].dataset.sec, g: Math.round(top - bot) });
    }
    return { parts: parts.map((p) => p.dataset.sec), bounds, row: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui-space-1_5')) };
  });
  console.log('S16', JSON.stringify(r));
  expect(r.bounds.length, '[전제] 조각 경계 하나 이상').toBeGreaterThan(0);
  for (const b of r.bounds) expect(b.g, `★조각 사이 틈 ${b.at} = 줄 틈 ${r.row}`).toBe(r.row);
  expect(errs, errs.join('\n')).toEqual([]);
});
