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
  /* ★기대 바뀜(dstd 표준 절 켬 85aabc7a7): Layout 묶음(size·layout·padding) = 한 표준 절(계약 v2.1 A · 대표 절 data-std-doc · 나머지 hidden) → «조각 경계» 0 · 뜻(한 절 안 틈 한 값) = 표준 줄 사이 틈 4px(section-layout@main · 줄 사이 4px) 한 값 */
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-section[data-std-doc="section-layout@main"] .prop-std > .lrow'), null, { timeout: 5000 });
  const r = await page.evaluate(() => {
    const vis = (e) => !!(e.offsetWidth || e.offsetHeight);
    const secs = [...document.querySelectorAll('#panel-right .prop-section[data-std-doc="section-layout@main"]')].filter(vis);
    const rows = secs.length ? [...secs[0].querySelectorAll(':scope .prop-std > .lrow')].filter(vis) : [];
    const gaps = rows.slice(1).map((e, i) => ({ at: rows[i].dataset.rid + '→' + e.dataset.rid, g: Math.round(e.getBoundingClientRect().top - rows[i].getBoundingClientRect().bottom) }));
    return { secs: secs.length, gaps };
  });
  console.log('S16', JSON.stringify(r));
  expect(r.secs, '[전제] 보이는 Layout 표준 절 = 하나').toBe(1);
  expect(r.gaps.length, '[전제] 줄 경계 하나 이상').toBeGreaterThan(0);
  for (const b of r.gaps) expect(b.g, `★줄 사이 틈 ${b.at} = 4`).toBe(4);
  expect(errs, errs.join('\n')).toEqual([]);
});
