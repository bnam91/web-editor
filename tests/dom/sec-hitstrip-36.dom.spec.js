/* sec-hitstrip-36 — 324 SECTION-HITSTRIP-WIDER-01(현빈 11577 · 0.9.14_t1 «섹션 히트스트립 더 넉넉히» · 지디 261201 «36 좋음»)
 *   .section-hitzone(섹션 위 라벨 띠) 높이 26 → 36 «화면 px»(배율 무관 · --inv-zoom) · 폭 = 섹션 전폭 그대로.
 * S1 줌 100 · 40 에서 띠 높이 = 36 화면 px · 폭 = 섹션 폭 · 띠 아래 = 섹션 위 경계
 * S2 섹션 위 31px(옛 띠 26 밖 · 새 띠 36 안)을 진짜 클릭 → 그 섹션 고름 · [음성] 섹션 위 40px(띠 밖) = 그 섹션 안 고름
 * 양성대조: f4c02dff5(26) → S1 높이 · S2 고름 빨강.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, zoom) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async (zoom) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); await window.addSection();
    const ss = c.querySelectorAll('.section-block'); ss[0].id = 'sA'; ss[1].id = 'sB';
    window.deselectAll(); window.applyZoom?.(zoom);
  }, zoom);
  await waitZoomSettled(page, zoom);
  await page.evaluate(() => { document.getElementById('sB').scrollIntoView({ block: 'center' }); });
  await raf(page);
  return errs;
}
const hz = (page) => page.evaluate(() => {
  const s = document.getElementById('sB'), h = s.querySelector(':scope > .section-hitzone'), sr = s.getBoundingClientRect(), hr = h.getBoundingClientRect();
  return { h: Math.round(hr.height), w: Math.round(hr.width), sw: Math.round(sr.width), bottomAtTop: Math.abs(hr.bottom - sr.top) <= 1, top: sr.top, cx: sr.left + sr.width / 2 };
});

for (const zoom of [100, 40]) {
  test(`S1 줌 ${zoom} — 띠 높이 36 화면 px · 섹션 전폭`, async ({ page }) => {
    const errs = await scene(page, zoom);
    const r = await hz(page);
    expect([r.h, r.w, r.bottomAtTop], `★띠 = 36 화면 px · 폭 ${r.sw}`).toEqual([36, r.sw, true]);
    expect(errs).toEqual([]);
  });
}

test('S2 섹션 위 31px 진짜 클릭 = 그 섹션 고름 · 40px = 안 고름', async ({ page }) => {
  const errs = await scene(page, 100);
  await waitStableRect(page, '#sB');
  const r = await hz(page);
  await page.mouse.click(r.cx, r.top - 40); await raf(page);
  expect(await page.evaluate(() => document.getElementById('sB').classList.contains('selected')), '[음성] 40px 위(띠 밖) = 안 고름').toBe(false);
  await page.evaluate(() => window.deselectAll()); await raf(page);
  await page.mouse.click(r.cx, r.top - 31); await raf(page);
  expect(await page.evaluate(() => document.getElementById('sB').classList.contains('selected')), '★31px 위(새 띠 안) = 고름').toBe(true);
  expect(errs).toEqual([]);
});
