/* rp-typo-196-246-f4 — 우측패널 typo 몫 빨 먼저(f4 · 지디 배치 · 탑 261215 · 앱 0 · 바탕 ng df1ab98df · 판 기준 8910 표준)
 *   #196 T1-15360-5A Page «Reference images» 옆 숫자 배지 서식 — prop-page.js span.prop-count-badge#spl-link-count(css 0 = 맨 숫자) → 공용 «tb-badge tb-badge--pill» 꼴
 *     B1 [빨] 배지 = 공용 꼴(계산 배경 ≠ 투명 · 둥근 모서리 > 0)   B0 [대조] id spl-link-count · 글(숫자) 그대로
 *   #246 T2-15510-18 프레임 radius 상한 80 고정(prop-frame.js appearance max 80) → 에셋과 같은 assetRadiusMax(폭, 높이)
 *     R1 [빨] 400×300 프레임 radius 숫자칸 max = 150 · 100×80 프레임 = 120(에셋 바닥과 같음 · 지디 판) → 갈음(지디 ⓒ 261216): 숫자칸 상한 0 · 문지르기 끝 = 150 · 120   RC [대조] 같은 400×300 에셋 radius max = 150(지금 초)
 * 잼: 패널 = 앱 입구(showPageProperties · showFrameProperties · selectBlock) · 숫자칸 max 속성 + (있으면) 슬라이더 max · 고정 대기 0.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRectOrNull } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); });
  return errs;
}

test('B1 #196 Page 참고 이미지 숫자 배지 = 공용 배지 꼴(배경 · 둥근 모서리)', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(async () => { window.deselectAll(); await window.showPageProperties(); });
  await page.waitForFunction(() => !!document.getElementById('spl-link-count'), null, { timeout: 3000 });
  const b = await page.evaluate(() => { const e = document.getElementById('spl-link-count'); const cs = getComputedStyle(e); return { bg: cs.backgroundColor, br: parseFloat(cs.borderTopLeftRadius) || 0, cls: e.className }; });
  expect({ bg: !/rgba\(0, 0, 0, 0\)|transparent/.test(b.bg), round: b.br > 0 }, `#196 참고 이미지 숫자가 배지 꼴 아님(맨 숫자) · class ${b.cls} · 배경 ${b.bg} · 모서리 ${b.br}`).toEqual({ bg: true, round: true });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('B0 [대조] #196 숫자 배지 id spl-link-count · 글 = 숫자 그대로', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(async () => { window.deselectAll(); await window.showPageProperties(); });
  await page.waitForFunction(() => !!document.getElementById('spl-link-count'), null, { timeout: 3000 });
  expect(await page.evaluate(() => /^\d+$/.test(document.getElementById('spl-link-count').textContent.trim())), '[대조] 배지 글 = 숫자').toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});

/* 프레임·에셋 크기 = 블럭 style 폭·높이(레이아웃 px) */
async function frameMax(page, w, h) {
  const m = await page.evaluate(([w, h]) => { const s = document.querySelector('.section-block'); window.deselectAll(); window.selectSection(s);
    const b0 = new Set(document.querySelectorAll('.frame-block')); window.addFrameBlock(); const f = [...document.querySelectorAll('.frame-block')].find((e) => !b0.has(e));
    window.updateFrameBlock?.(f.id, { width: w, height: h }); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f);
    const P = document.getElementById('panel-right'), n = P.querySelector('#ss-radius-num'), sl = P.querySelector('#ss-radius-slider, #ss-radius-range');
    return { size: [f.offsetWidth, f.offsetHeight], num: n ? +n.max : null, slider: sl ? +sl.max : null, want: window.assetRadiusMax?.(f.offsetWidth, f.offsetHeight) ?? null }; }, [w, h]);
  /* 문지르기 끝(지디 ⓒ) — #ss-radius-num-scrub 를 진짜 마우스로 오른쪽 멀리 끎 → 칸 값 */
  const sc = page.locator('#panel-right #ss-radius-num-scrub'); await sc.scrollIntoViewIfNeeded(); const b = await waitStableRectOrNull(page, '#panel-right #ss-radius-num-scrub');
  if (b) { await page.mouse.move(b.left + b.width / 2, b.top + b.height / 2); await page.mouse.down(); await page.mouse.move(b.left + 1200, b.top + b.height / 2, { steps: 20 }); await page.mouse.up(); }
  m.scrub = b ? +(await page.locator('#panel-right #ss-radius-num').inputValue()) : null;
  return m;
}
test('R1 #246 프레임 radius 상한 = 에셋과 같은 assetRadiusMax(400×300 = 150 · 100×80 = 120)', async ({ page }) => {
  const errs = await boot(page);
  const big = await frameMax(page, 400, 300), small = await frameMax(page, 100, 80);
  expect({ big: big.size, small: small.size }, '[전제] 프레임 크기 400×300 · 100×80').toEqual({ big: [400, 300], small: [100, 80] });
  /* 기대 갈음(지디 ⓒ #307↔#246 · 탑 261216 · s0fill fce8426e6 · f5): 숫자칸 쳐 넣기 = 상한 0 → «_rMax» 는 문지르기 끝(scrubMax)으로 잼 · 400×300 = 150 · 100×80 = 120 */
  expect({ big: big.scrub, small: small.scrub, wantBig: big.want, wantSmall: small.want }, `#246 프레임 radius 문지르기 끝이 에셋 상한과 다름(400×300 ${big.scrub} · 100×80 ${small.scrub} · 기대 150 · 120)`).toEqual({ big: 150, small: 120, wantBig: 150, wantSmall: 120 });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('RC [대조] #246 같은 400×300 에셋 radius 상한 = 150', async ({ page }) => {
  const errs = await boot(page);
  const a = await page.evaluate(() => { const s = document.querySelector('.section-block'); window.deselectAll(); window.selectSection(s);
    const b0 = new Set(document.querySelectorAll('.asset-block')); window.addAssetBlock(); const ab = [...document.querySelectorAll('.asset-block')].find((e) => !b0.has(e));
    ab.style.width = '400px'; ab.style.height = '300px'; window.selectBlock?.(ab.id);
    const n = document.querySelector('#panel-right #asset-r-number'); return { size: [ab.offsetWidth, ab.offsetHeight], num: n ? +n.max : null }; });
  expect(a.size, '[전제] 에셋 400×300').toEqual([400, 300]);
  expect(a.num, '[대조] 400×300 에셋 radius 숫자칸 상한 150').toBe(150);
  expect(errs, errs.join('\n')).toEqual([]);
});
