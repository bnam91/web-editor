/* fx-shadows-asset.dom.spec.js — t13B-05 W3 에셋 그림자(현빈 261119 R2 «투명 PNG: spread 0 = 알파 윤곽 · spread>0 = 사각 상자»)
 *   Drop spread 0 = filter drop-shadow(옛 기법 · 알파 윤곽) · Drop spread≠0 = 에셋 box-shadow(상자) ·
 *   Inner = 상자 — 인라인 변수 --fxsh-inner → .asset-block[data-fx-shadows]::before 한 겹(그림 위 · 클릭 통과).
 *   ⚠Inner spread 0 의 «알파 윤곽»(FigCraft draw.rs:567-571 은 픽셀 알파)은 대성 물음 중 — 기본값 ⓐ(상자)로 둠.
 *   A1 Drop spread 5 → box-shadow 에 5px · 줄 값 spread 5 그대로(옛 «에셋 = spread 0 강제» 걷음)
 *   A2 Inner(빨강 · y 6 · blur 0) → 그림 위 위쪽 띠 빨강 · 가운데 그림 색 그대로 · 양성대조 = 걸기 전 위쪽 띠 = 그림 색
 *   A3 Drop spread 0 → filter drop-shadow(옛 기법) · box-shadow 없음
 *   A4 카드 — 에셋에도 종류·Spread 칸
 *   A5 줄 지움 → style 바이트 = 걸기 전
 * ⛔page.waitForTimeout 0곳.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, settledRect } = require('./_root-harness.js');
const { addFx } = require('./_fx-add.js');   // ★기대 바뀜(332 · 탑 261201): Effects 더하기 = 머리 ＋ → 종류 메뉴(옛 «효과 추가…» select 걷음)

async function setup(page) {
  await page.setViewportSize({ width: 1400, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="aS" data-section="1"><div class="section-hitzone"></div><div class="section-inner">
      <div class="gap-block" data-type="gap" style="height:60px"></div><div class="row" id="aR" data-layout="stack"></div>
      <div class="gap-block" data-type="gap" style="height:60px"></div></div></div>`);
    const cv = document.createElement('canvas'); cv.width = 120; cv.height = 80; const x = cv.getContext('2d'); x.fillStyle = '#00aa44'; x.fillRect(0, 0, 120, 80);
    const r = window.makeAssetBlock(); const ab = r.block || r; ab.id = 'aA'; document.getElementById('aR').appendChild(ab);
    window.rebindAll?.(); window.updateAssetBlock('aA', { imgSrc: cv.toDataURL('image/png') });
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
  });
  await waitZoomSettled(page, 100);
  await expect.poll(() => page.evaluate(() => { const i = document.querySelector('#aA img'); return !!(i && i.complete && i.naturalWidth); })).toBe(true);
  return errs;
}
const rect = (page, sel) => page.evaluate((sel) => { const e = document.querySelector(sel); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; }, sel);
const pix = async (page, pts) => {
  const buf = await page.screenshot();
  return page.evaluate(async ({ b64, pts }) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    return pts.map(([X, Y]) => { const d = x.getImageData(Math.round(X), Math.round(Y), 1, 1).data; return [d[0], d[1], d[2]]; });
  }, { b64: buf.toString('base64'), pts });
};
const isRed = ([r, g, b]) => r > 180 && g < 90 && b < 90;
const isGreen = ([r, g, b]) => g > 130 && r < 60 && b < 110;
const frame2 = (page) => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const set = (page, rows) => page.evaluate((rows) => window.setFxShadows(document.getElementById('aA'), rows, { history: false }).ok, rows);
const st = (page) => page.evaluate(() => { const e = document.getElementById('aA'); return { bs: e.style.boxShadow, fl: e.style.filter, v: e.style.getPropertyValue('--fxsh-inner') }; });

test('A1 Drop spread 5 → 상자 box-shadow · 줄 값 그대로', async ({ page }) => {
  const errs = await setup(page);
  expect(await set(page, [{ type: 'drop', x: 4, y: 4, blur: 0, spread: 5, color: '#000000', op: 100 }])).toBe(true);
  expect((await page.evaluate(() => window.fxShadowsOf(document.getElementById('aA'))))[0].spread).toBe(5);
  const s = await st(page);
  expect(s.bs).toContain('5px');
  expect(s.fl).toBe('');
  expect(errs).toEqual([]);
});

test('A2 Inner → 그림 위 위쪽 띠 · 가운데 그림 색 · 양성대조', async ({ page }) => {
  await setup(page);
  await page.evaluate(() => window.deselectAll?.());
  let q = await rect(page, '#aA img');
  expect(isGreen((await pix(page, [[(q.l + q.r) / 2, q.t + 3]]))[0]), '[양성대조] 걸기 전 = 그림 초록').toBe(true);
  expect(await set(page, [{ type: 'inner', x: 0, y: 6, blur: 0, spread: 0, color: '#ff0000', op: 100 }])).toBe(true);
  await frame2(page);
  q = await rect(page, '#aA img');
  const p = await pix(page, [[(q.l + q.r) / 2, q.t + 3], [(q.l + q.r) / 2, (q.t + q.b) / 2]]);
  expect(isRed(p[0]), `위쪽 띠 = Inner 빨강 ${p[0]}`).toBe(true);
  expect(isGreen(p[1]), `가운데 = 그림 그대로 ${p[1]}`).toBe(true);
  const s = await st(page);
  expect(s.v).toContain('inset');
  expect(s.bs).not.toContain('inset');
});

test('A3 Drop spread 0 → filter(옛 기법)', async ({ page }) => {
  await setup(page);
  await set(page, [{ type: 'drop', x: 2, y: 2, blur: 4, spread: 0, color: '#000000', op: 50 }, { type: 'drop', x: 1, y: 1, blur: 0, spread: 0, color: '#000000', op: 50 }]);
  const s = await st(page);
  expect(s.fl).toContain('drop-shadow');
  expect(s.bs).toBe('');
});

test('A4 카드 — 에셋에도 종류·Spread', async ({ page }) => {
  await setup(page);
  const p = await settledRect(page, '#aA').then((q) => [q.left + q.width / 2, q.top + q.height / 2]);
  await page.mouse.click(p[0], p[1]);
  await expect.poll(() => page.evaluate(() => !!document.getElementById('asset-fx-add-btn'))).toBe(true);
  await addFx(page, 'asset', 'shadow');
  await expect.poll(() => page.evaluate(() => !!document.getElementById('asset-fxsh-card'))).toBe(true);
  expect(await page.evaluate(() => !!document.getElementById('asset-fxsh-type') && !!document.getElementById('asset-fxsh-spread-num'))).toBe(true);
});

test('A5 줄 지움 → style 바이트 = 걸기 전', async ({ page }) => {
  await setup(page);
  const before = await page.evaluate(() => document.getElementById('aA').getAttribute('style'));
  await set(page, [{ type: 'inner', y: 6, color: '#ff0000', op: 100 }, { type: 'drop', spread: 4 }]);
  await set(page, []);
  expect(await page.evaluate(() => document.getElementById('aA').getAttribute('style'))).toBe(before);
});
