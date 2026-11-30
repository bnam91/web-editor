/* layer-blur-strength — 0.9.14 LAYER-BLUR-REDACT-STRENGTH-01 (시트 0.9.14 162행) · 유닛 짝 = tests/unit/layer-blur-strength.test.mjs
 * 판정(FigCraft «보이는 대로 = 칸 값» · 탑 브리프 기본안): [흐림으로 바꾸기] = 겉 유지(화면 흐림 값 그대로) · 카드에 옛 세기를 있는 그대로.
 * S1 옛 가림 픽스처(세기 40) → 카드 «옛 가림 세기 40 · 화면 흐림 8» · 바꾸기 앞뒤 그림 computed filter 같음(양성) · 줄 사라짐 · ⌘Z 한 번 = 세기 40 · 열기/패널 저장 바이트 무변
 * S2 세기 37(5 의 배수 아님) → 카드 «… 37 · 화면 흐림 7.4» · 바꾸기 = 흐림 키는 정수 꼴이라 7 — 겉 차이 0.5 미만(저장 꼴 한계 · 탑 판정 261127 18:5x = 받아들임)
 */
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const FIX = fs.readFileSync(path.join(__dirname, '..', 'fixtures', 'legacy-redact-asset.html'), 'utf8').replace(/<!--[\s\S]*?-->\s*/, '').trim();
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, fix) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (fix) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.applyZoom?.(100);
    const sec = c.querySelector('.section-block'); sec.id = 'sL';
    sec.querySelector('.section-inner').insertAdjacentHTML('beforeend', fix); document.getElementById('abLR').id = 'abL'; window.rebindAll?.();
  }, fix);
  await waitZoomSettled(page, 100);
  await page.waitForFunction(() => document.querySelector('#abL .asset-img')?.complete, null, { timeout: 15000 });
  await page.evaluate(() => window.clearHistory?.());
  return errs;
}
async function openPanel(page) {
  await page.evaluate(() => { window.selectBlock?.('abL'); window.showAssetProperties?.(document.getElementById('abL')); });
  await page.waitForFunction(() => !!document.getElementById('asset-fx-section'), null, { timeout: 5000 });
  await raf(page);
}
const look = (page) => page.evaluate(() => {
  const d = document.getElementById('abL').dataset, v = document.getElementById('asset-fxlb-legacy-v');
  return { redact: d.redact ?? null, decor: d.decorBlur ?? null, filter: getComputedStyle(document.querySelector('#abL .asset-img')).filter, strength: v ? v.textContent.trim() : null };
});
const blurOf = (f) => Number((/blur\(([\d.]+)px\)/.exec(f) || [])[1]);

test('S1 옛 가림 세기 40 — 카드에 옛 세기 · 바꾸기 앞뒤 화면 흐림 같음 · ⌘Z 한 번 · 바이트 무변', async ({ page }) => {
  const errs = await scene(page, FIX);
  const h = await page.evaluate(() => window.getSerializedCanvas());
  await openPanel(page);
  const before = await look(page);
  expect(before, '★옛 가림 = 세기 있는 그대로 + 화면 흐림 값').toEqual({ redact: '40', decor: null, filter: 'blur(8px)', strength: '옛 가림 세기 40 · 화면 흐림 8' });
  expect(await page.evaluate(() => window.getSerializedCanvas()) === h, '★패널을 열어도 저장 바이트 무변').toBe(true);
  await page.click('#asset-fxlb-to-decor'); await raf(page);
  const after = await look(page);
  expect(after, '★바꾼 뒤 = 흐림 8 · 옛 세기 줄 0').toEqual({ redact: null, decor: '8', filter: 'blur(8px)', strength: null });
  expect(after.filter, '★양성: 바꾸기 앞뒤 computed filter 같음').toBe(before.filter);
  await page.evaluate(() => window.undo()); await raf(page);
  expect((await look(page)).redact, '★⌘Z 한 번 = 옛 가림 세기 40').toBe('40');
  expect(errs).toEqual([]);
});

test('S2 옛 가림 세기 37 — 카드 «37 · 7.4» · 바꾸기 겉 차이 0.5 미만(흐림 키 = 정수 꼴)', async ({ page }) => {
  const fix37 = FIX.replace('data-redact="40"', 'data-redact="37"').replace('--redact-blur: 8px;', '--redact-blur: 7.4px;').replace('filter: blur(8px);', 'filter: blur(7.4px);');
  const errs = await scene(page, fix37);
  await openPanel(page);
  const before = await look(page);
  expect(before).toEqual({ redact: '37', decor: null, filter: 'blur(7.4px)', strength: '옛 가림 세기 37 · 화면 흐림 7.4' });
  await page.click('#asset-fxlb-to-decor'); await raf(page);
  const after = await look(page);
  console.log(`[S2 실측] ${JSON.stringify({ before, after })}`);
  expect(after.redact).toBe(null);
  expect(Math.abs(blurOf(after.filter) - blurOf(before.filter)), '★겉 차이 = 반올림 한 칸 안').toBeLessThan(0.5);
  expect(errs).toEqual([]);
});
