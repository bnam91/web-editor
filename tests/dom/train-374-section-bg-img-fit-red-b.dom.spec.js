/* train-374-section-bg-img-fit-red-b.dom.spec.js — #374 SECTION-BG-FIT-MODE-IGNORED-01 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 train 976a630e2 · 근거 인텔 hub-in/mikasa3/sec-bg-fit(실앱 train 5122f0d02 ✘)
 *   원문(미카사3): 섹션 배경 그림 = 색 칩 고르개 Image 탭 올림 = cover ✅ · 맞춤 Fit/Crop/Tile 고른 뒤 올려도 늘 cover · no-repeat ❌
 *     까닭(코드): color-picker.js 가 detail.fit = fill|fit|crop|tile · prop-section.js goya-cp:image 받이 = contain|auto 만 받고 나머지 cover → 낱말 안 맞음
 *     같은 결 = #370 NEWGRID-CELL-BG-FIT-MODE-IGNORED-01(ng-186-20-cell-bg-img-fit-red-b · 고침 참고 = ngopen frame-bg.js pickerFitToBgSize)
 *   길 = #370 꼴 그대로 섹션으로: 섹션 진짜 클릭 고름 → Design 탭 Fill 색 칩(#sec-bg-color) 진짜 클릭 → 고르개 Image 탭 → 맞춤 셀렉트 → 올림 칸 진짜 클릭 → 파일 창
 *   잼 = 섹션(또는 섹션 안 배경 층) computed background-size / background-repeat
 *   R1 Fit = contain · R2 Tile = repeat · R3a Fill · R3b Crop = cover(늘 cover 와 같은 값 = 지킴 몫일 수 있음)
 *   K1 [대조] 옛 «이미지 선택»(#sec-bg-img-input) 올림 → Size 셀렉트(#sec-bg-size) Contain = contain
 *   고칠 손 s0fill · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.applyZoom?.(100); document.querySelectorAll('#canvas .section-block').forEach((x) => x.remove());
    const s = await window.addSection(); s.id = 's374'; window.deselectAll(); window._activeFrame = null; s.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  await frames2(page);
  const p = await page.evaluate(() => { const r = document.getElementById('s374').getBoundingClientRect(); return { x: r.left + 20, y: r.top + r.height / 2 }; });
  for (let i = 0; i < 3 && !(await page.evaluate(() => document.getElementById('s374').classList.contains('selected'))); i++) { await page.mouse.click(p.x, p.y); await frames2(page); }
  if (!(await page.evaluate(() => document.getElementById('s374').classList.contains('selected')))) await page.evaluate(() => { window.selectSection(document.getElementById('s374')); });   // 고름 길 = 이 줄 뜻 밖
  await expect.poll(() => page.evaluate(() => document.getElementById('s374').classList.contains('selected')), { message: '[전제] 섹션 고름', timeout: 3000 }).toBe(true);
  await rpTab(page, 'design'); await frames2(page);
  return errs;
}
async function pickerUpload(page, fit) {
  const sw = page.locator('#panel-right #sec-bg-color').locator('xpath=..');
  expect(await sw.count(), '[전제] Fill 색 칩(#sec-bg-color)').toBe(1);
  await sw.scrollIntoViewIfNeeded(); await sw.click();
  await expect(page.locator('.goya-cp-popover')).toBeVisible();
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click(); await frames2(page);
  await page.locator('.goya-cp-popover [data-el="imgFit"]').selectOption(fit); await frames2(page);
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.goya-cp-popover [data-el="imgZone"]').click()]);
  await fc.setFiles({ name: 'fit.png', mimeType: 'image/png', buffer: PNG });
}
const bgOf = (page) => page.evaluate(() => { const k = document.getElementById('s374'); const e = [k, ...k.querySelectorAll('*')].find((x) => /url\(/.test(getComputedStyle(x).backgroundImage)); if (!e) return null;
  const cs = getComputedStyle(e); return { size: cs.backgroundSize, repeat: cs.backgroundRepeat, on: e === k ? 'section' : (e.className || e.tagName), key: k.dataset.bgSize ?? null }; });
const waitBg = (page) => page.waitForFunction(() => { const k = document.getElementById('s374'); return [k, ...k.querySelectorAll('*')].some((x) => /url\(/.test(getComputedStyle(x).backgroundImage)); });

for (const [n, fit, want] of [['R1', 'fit', { size: 'contain' }], ['R2', 'tile', { repeat: 'repeat' }], ['R3a', 'fill', { size: 'cover' }], ['R3b', 'crop', { size: 'cover' }]]) {
  test(`${n} ★섹션 고르개 이미지 «${fit}» 올림 = ${JSON.stringify(want)}`, async ({ page }) => {
    const errs = await scene(page);
    await pickerUpload(page, fit); await waitBg(page); await frames2(page);
    const b = await bgOf(page); console.log('#374', n, fit, JSON.stringify(b));
    expect(b, '[전제] 섹션 배경 그림 들어감').toBeTruthy();
    const got = Object.fromEntries(Object.keys(want).map((k) => [k, k === 'repeat' ? b.repeat.split(' ')[0] : b[k]]));
    expect(got, `★${n} ${fit}`).toEqual(want);
    expect(errs).toEqual([]);
  });
}
test('K1 [대조] 옛 «이미지 선택» 올림 → Size Contain = contain', async ({ page }) => {
  const errs = await scene(page);
  expect(await page.locator('#sec-bg-img-input').count(), '[전제] 옛 이미지 선택 칸').toBe(1);
  await page.setInputFiles('#sec-bg-img-input', { name: 'fit.png', mimeType: 'image/png', buffer: PNG }); await waitBg(page); await frames2(page);
  await page.waitForSelector('#sec-bg-size'); await page.selectOption('#sec-bg-size', 'contain'); await frames2(page);
  const b = await bgOf(page); console.log('#374 K1', JSON.stringify(b));
  expect(b?.size, 'K1').toBe('contain');
  expect(errs).toEqual([]);
});
