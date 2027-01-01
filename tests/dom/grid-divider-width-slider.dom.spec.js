/* grid-divider-width-slider.dom.spec.js — 현빈QA GRID-DIVIDER-SLIDER
 *   구분선 너비(%) #grd-divider-w → 「슬라이더 + 숫자」(굵기 #grd-border-w-slider/-number 와 같은 bindSlider).
 *   D1 마크업이 굵기 줄과 같은 꼴(prop-label · range.prop-slider · number.prop-number) · 진짜 마우스로 끌면 숫자·모델이 따라온다 ·
 *      ⌘Z 한 번 = 끌기 전(꽉 참)
 *   D2 숫자 입력 → 슬라이더 따라옴 · 확정 · 빈 칸 확정 = 꽉 참(widthPct 없음 · 예전 뜻 그대로)
 * ★양성대조: prop-grid.js 를 6c56d4620 판으로 되돌리면 D1·D2 빨강(슬라이더가 없다). */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect, ROOT } = require('./_root-harness.js');
const { showAny } = require('./_grid-comp.js');   // 켬 찾개 — 칸 id 로 바로 그 칸이 보이는 탭
/* all-off 판 = js/dstd/apply.js FAMILY 를 시험 때만 다 false 로 덮어씀(overlay · 앱 파일 손 0) */
const offOverlay = () => { const fs = require('fs'), path = require('path');
  return new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]); };
const { rpTabFor } = require('./_comp-tab.js');   // 0.9.14 ② 탭 이사(e02ef0d47) — 줄 꾸미기·중첩 칸 = Component Content · 칸 보이기·잼 전에 그 탭

const COND_MS = 15000;
async function setup(page, { off = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  await bootApp(page, off ? { overlay: offOverlay() } : undefined);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="gS" data-section="1"><div class="section-hitzone"></div><div class="section-inner">
      <div class="gap-block" data-type="gap" style="height:60px"></div><div class="row" id="gR" data-layout="stack"></div><div class="gap-block" data-type="gap" style="height:400px"></div></div></div>`);
    const lines = [{ type: 'body', text: 'A' }, { type: 'divider', height: 4, color: '#000000' }, { type: 'body', text: 'C' }];
    const { block: g } = window.makeGridBlock({ cols: [{ width: 1, lines }, { width: 1, lines: [{ type: 'body', text: 'B' }] }], rows: [{ height: 'auto' }] });
    g.id = 'gG'; document.getElementById('gR').appendChild(g); window.rebindAll?.(); window.renderGridBlock(g); window.deselectAll?.();
    window.selectBlock(g); window.showGridProperties(g, { r: 0, c: 0, li: 1 }); window.clearHistory?.();
  });
  await page.waitForFunction(() => !!document.getElementById('grd-divider-w-slider'), null, { timeout: COND_MS });
  /* 켬(FAMILY.chart) = 칸 id 로 바로(다리가 줄 절 머리 걷음 · 찾는 자리만) · 끔 = 옛 rpTabFor */
  if (await page.evaluate(() => !!window.dstdApply?.FAMILY?.chart)) { await showAny(page, '#grd-divider-w'); return; }
  await rpTabFor(page, '#grd-divider-w', 'component');
}
const st = (page) => page.evaluate(() => ({
  slider: document.getElementById('grd-divider-w-slider')?.value, number: document.getElementById('grd-divider-w')?.value,
  pct: JSON.parse(document.getElementById('gG').dataset.cols)[0].lines[1].widthPct ?? null,
}));

/* 끌기 잣대 = 끔 D1 그대로(한 곳에 두고 끔·켬 둘 다 씀 · 단언 손 0) */
async function dragCheck(page) {
  expect(await st(page)).toEqual({ slider: '100', number: '', pct: null });
  const r = await waitStableRect(page, '#grd-divider-w-slider');
  await page.mouse.move(r.left + r.width - 2, r.cy); await page.mouse.down();
  await page.mouse.move(r.left + r.width * 0.6, r.cy, { steps: 4 });
  await page.mouse.move(r.left + r.width * 0.5, r.cy, { steps: 4 });
  await page.mouse.up();
  const s = await st(page);
  expect(Number(s.slider)).toBeGreaterThan(5); expect(Number(s.slider)).toBeLessThan(80);
  expect(s.number).toBe(s.slider); expect(s.pct).toBe(Number(s.slider));
  await page.waitForFunction((p) => new RegExp(`width:${p}%`).test(document.querySelector('#gG .grd-divider')?.getAttribute('style') || ''), s.pct, { timeout: COND_MS });
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => (await page.evaluate(() => JSON.parse(document.getElementById('gG').dataset.cols)[0].lines[1])))
    .toMatchObject({ height: 4 });
  expect((await page.evaluate(() => JSON.parse(document.getElementById('gG').dataset.cols)[0].lines[1])).widthPct, '⌘Z 한 번에 끌기 전체가 풀린다').toBeUndefined();
}

test('D1 굵기 줄과 같은 꼴 · 끌면 숫자·모델이 따라온다 · ⌘Z 한 번 = 끌기 전', async ({ page }) => {
  await setup(page, { off: true });   /* 꼴·끌기 = all-off 판에서 그대로(기대 손 0) */
  expect(await page.evaluate(() => !!window.dstdApply?.FAMILY?.chart), '[전제] all-off 판').toBe(false);
  const shape = await page.evaluate(() => [...document.getElementById('grd-divider-w').closest('.prop-row').children].map(e => e.tagName + '.' + e.className + (e.type ? ':' + e.type : '')));
  expect(shape).toEqual(['SPAN.prop-label', 'INPUT.prop-slider:range', 'INPUT.prop-number:number']);
  await dragCheck(page);
});

/* D1 켬 짝(지디 판 ② · 대성 산 화면 ③: 켬 다리 chart.js:74 가 grd-divider-w-slider 와 숫자를 첫 칸 하나에 같이 꽂음 · 막대 12px) — 늘 돎(빈 통과 0)
 *   꼴 = 카탈로그 29 mol-slider 두 칸: 막대·숫자 서로 다른 .slot · 막대 offsetWidth ≥ 40(대성 제안 값 · 판 f8) · 끌기 = 끔 D1 잣대 그대로 */
test('D1 켬 짝 — 막대·숫자 다른 .slot · 막대 ≥ 40 · 끌면 숫자·모델·캔버스 따라옴 · ⌘Z 한 번 = 끌기 전', async ({ page }) => {
  await setup(page);
  expect(await page.evaluate(() => !!window.dstdApply?.FAMILY?.chart), '[전제] 켬 판(FAMILY.chart)').toBe(true);
  const g = await page.evaluate(() => { const s = document.getElementById('grd-divider-w-slider'), n = document.getElementById('grd-divider-w');
    const vis = (e) => !!e && e.getClientRects().length > 0; const ss = s?.closest('.slot'), ns = n?.closest('.slot');
    return { slider: vis(s), number: vis(n), slots: !!ss && !!ns, sameSlot: !!ss && ss === ns, barOk: !!s && s.offsetWidth >= 40 }; });
  expect(g, '★켬 막대·숫자 둘 다 보이고 서로 다른 .slot · 막대 ≥ 40(대성 ③)').toEqual({ slider: true, number: true, slots: true, sameSlot: false, barOk: true });
  await dragCheck(page);
});

test('D2 숫자 → 슬라이더 따라옴 · 빈 칸 확정 = 꽉 참', async ({ page }) => {
  await setup(page);
  await page.locator('#grd-divider-w').fill('40');
  await page.locator('#grd-divider-w').press('Enter');
  expect(await st(page)).toEqual({ slider: '40', number: '40', pct: 40 });
  await page.locator('#grd-divider-w').fill('');
  await page.locator('#grd-divider-w').press('Enter');
  await page.locator('#grd-divider-w').blur();
  await expect.poll(() => st(page)).toEqual({ slider: '100', number: '', pct: null });
});
