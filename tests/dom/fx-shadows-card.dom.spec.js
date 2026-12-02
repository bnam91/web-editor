/* fx-shadows-card.dom.spec.js — t13B-05 W1 «여러 줄 그림자 카드» (현빈 261119 피그마 Effects 꼴 · FigCraft crates/ui-egui/src/panels/right/effects.rs:11-112 · :141-202)
 *   실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/fx-shadows-card.dom.spec.js --workers=1
 *   C1 도형에 그림자 추가 → 줄 하나 · 종류 Drop · 칸 X·Y·Blur·Spread·불투명도·색상 · 저장 꼴 = 옛 6키(바이트 무변 꼴)
 *   C2 ＋ → 줄 둘 · 배열 꼴(옛 6키 0) · ⌘Z 한 번 = 한 줄로
 *   C3 둘째 줄 종류 → Inner → 배열 type inner · svg 필터에 inner 사슬(feComponentTransfer)
 *   C4 R4 범위: X 1234.5 → 1234.5(배열) · X 40000 → 30000 · Blur 300 → 250
 *   C5 줄 − → 한 줄 · 옛 6키로 돌아감(그 줄이 옛 꼴로 적힐 수 있을 때)
 *   C6 줄 눈 → 그 줄만 on:false · 머리 눈 → 전부 · 머리 ✕ → 키 0
 *   C7 에셋 카드 = 종류·Spread 칸 있음(W3 · 대성 ⓐ)
 *   바닥(f3049642d) 대조: 카드가 옛 한 줄 → C1~C6 빨강 예측.
 * ⛔page.waitForTimeout 0곳 — 조건 기다림만.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, settledRect } = require('./_root-harness.js');
const { addFx } = require('./_fx-add.js');   // ★기대 바뀜(332 · 탑 261201): Effects 더하기 = 머리 ＋ → 종류 메뉴(옛 «효과 추가…» select 걷음)

async function setup(page) {
  await page.setViewportSize({ width: 1400, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="cS" data-section="1"><div class="section-hitzone"></div><div class="section-inner">
      <div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="cR1" data-layout="stack"></div>
      <div class="gap-block" data-type="gap" style="height:60px"></div><div class="row" id="cR3" data-layout="stack"></div></div></div>`);
    const { block: sb } = window.makeShapeBlock('rectangle'); sb.id = 'cSh';
    const w = document.createElement('div'); w.className = 'frame-block'; w.id = 'cShF';
    w.dataset.width = '100'; w.dataset.height = '100'; w.style.width = '100px'; w.style.height = '100px';
    w.appendChild(sb); document.getElementById('cR1').appendChild(w);
    const r = window.makeAssetBlock(); const ab = r.block || r; ab.id = 'cA'; document.getElementById('cR3').appendChild(ab);
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
  });
  await waitZoomSettled(page, 100);
  return errs;
}
const pick = async (page, id, P) => {
  const p = await settledRect(page, '#' + id).then((q) => [q.left + q.width / 2, q.top + q.height / 2]);
  await page.evaluate(() => window.deselectAll?.()); await page.mouse.click(p[0], p[1]);
  await expect.poll(() => page.evaluate((P) => !!document.getElementById(`${P}-fx-add-btn`), P)).toBe(true);
};
const addShadow = async (page, P) => {
  await addFx(page, P, 'shadow');
  await expect.poll(() => page.evaluate((P) => !!document.getElementById(`${P}-fxsh-card`), P)).toBe(true);
  await page.evaluate((P) => { const b = document.getElementById(`${P}-fxsh-body`); if (b && b.hidden) document.getElementById(`${P}-fxsh-head`).click(); }, P);
};
const ds = (page, id) => page.evaluate((id) => ({ ...document.getElementById(id).dataset }), id);
const rowsOf = (page, id) => page.evaluate((id) => window.fxShadowsOf(document.getElementById(id)), id);
const nRows = (page, P) => page.evaluate((P) => document.querySelectorAll(`#${P}-fxsh-body .fxsh-row`).length, P);
const setNum = async (page, sel, v) => { await page.fill(sel, String(v)); await page.dispatchEvent(sel, 'change'); };
const shadowKeys = (d) => Object.keys(d).filter((k) => /^fxShadow/.test(k)).sort();

test('C1 도형 그림자 추가 → 줄 하나 · Drop · 칸 · 옛 6키 꼴', async ({ page }) => {
  const errs = await setup(page);
  await pick(page, 'cSh', 'shape'); await addShadow(page, 'shape');
  expect(await nRows(page, 'shape')).toBe(1);
  expect(await page.inputValue('#shape-fxsh-type')).toBe('drop');
  const labels = await page.evaluate(() => [...document.querySelectorAll('#shape-fxsh-body .fxsh-row .prop-label')].map((e) => e.textContent.trim()));
  expect(labels).toEqual(['X', 'Y', 'Blur', 'Spread', '불투명도', '색상']);
  expect(shadowKeys(await ds(page, 'cSh'))).toEqual(['fxShadow']);
  expect(errs).toEqual([]);
});

test('C2 ＋ → 줄 둘 · 배열 꼴 · ⌘Z 한 번 = 한 줄', async ({ page }) => {
  await setup(page);
  await pick(page, 'cSh', 'shape'); await addShadow(page, 'shape');
  await page.click('#shape-fxsh-add');
  await expect.poll(() => nRows(page, 'shape')).toBe(2);
  const d = await ds(page, 'cSh');
  expect(shadowKeys(d)).toEqual(['fxShadows']);
  expect(JSON.parse(d.fxShadows).length).toBe(2);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(() => rowsOf(page, 'cSh').then((r) => r.length)).toBe(1);
  expect(shadowKeys(await ds(page, 'cSh'))).toEqual(['fxShadow']);
});

test('C3 둘째 줄 Inner → 배열 type · svg 필터 inner 사슬', async ({ page }) => {
  await setup(page);
  await pick(page, 'cSh', 'shape'); await addShadow(page, 'shape');
  await page.click('#shape-fxsh-add');
  await expect.poll(() => nRows(page, 'shape')).toBe(2);
  await page.selectOption('#shape-fxsh-r1-type', 'inner');
  await expect.poll(() => rowsOf(page, 'cSh').then((r) => r.map((x) => x.type))).toEqual(['drop', 'inner']);
  expect(await page.evaluate(() => !!document.querySelector('#cSh svg.shape-svg > filter[id^="fxsh-"] feComponentTransfer'))).toBe(true);
});

test('C4 R4 범위 — 소수 · ±30000 · Blur 250', async ({ page }) => {
  await setup(page);
  await pick(page, 'cSh', 'shape'); await addShadow(page, 'shape');
  await setNum(page, '#shape-fxsh-x-num', 1234.5);
  await expect.poll(() => rowsOf(page, 'cSh').then((r) => r[0].x)).toBe(1234.5);
  expect(shadowKeys(await ds(page, 'cSh'))).toEqual(['fxShadows']);
  await setNum(page, '#shape-fxsh-x-num', 40000);
  await expect.poll(() => rowsOf(page, 'cSh').then((r) => r[0].x)).toBe(30000);
  await setNum(page, '#shape-fxsh-blur-num', 300);
  await expect.poll(() => rowsOf(page, 'cSh').then((r) => r[0].blur)).toBe(250);
});

test('C5 줄 − → 한 줄 · 옛 6키로', async ({ page }) => {
  await setup(page);
  await pick(page, 'cSh', 'shape'); await addShadow(page, 'shape');
  await page.click('#shape-fxsh-add');
  await expect.poll(() => nRows(page, 'shape')).toBe(2);
  await page.click('#shape-fxsh-r1-row-del');
  await expect.poll(() => nRows(page, 'shape')).toBe(1);
  expect(shadowKeys(await ds(page, 'cSh'))).toEqual(['fxShadow']);
});

test('C6 줄 눈 · 머리 눈 · 머리 ✕', async ({ page }) => {
  await setup(page);
  await pick(page, 'cSh', 'shape'); await addShadow(page, 'shape');
  await page.click('#shape-fxsh-add');
  await expect.poll(() => nRows(page, 'shape')).toBe(2);
  await page.click('#shape-fxsh-r1-row-eye');
  await expect.poll(() => rowsOf(page, 'cSh').then((r) => r.map((x) => x.on))).toEqual([true, false]);
  await page.click('#shape-fxsh-eye');
  await expect.poll(() => rowsOf(page, 'cSh').then((r) => r.map((x) => x.on))).toEqual([false, false]);
  await page.click('#shape-fxsh-eye');
  await expect.poll(() => rowsOf(page, 'cSh').then((r) => r.map((x) => x.on))).toEqual([true, true]);
  await page.click('#shape-fxsh-del');
  await expect.poll(() => ds(page, 'cSh').then(shadowKeys)).toEqual([]);
});

test('C7 에셋 카드 = 종류·Spread 칸 있음(★기대 바뀜 W3 · 대성 ⓐ)', async ({ page }) => {
  await setup(page);
  await pick(page, 'cA', 'asset'); await addShadow(page, 'asset');
  expect(await page.evaluate(() => !!document.getElementById('asset-fxsh-type'))).toBe(true);
  expect(await page.evaluate(() => !!document.getElementById('asset-fxsh-spread-num'))).toBe(true);
  const labels = await page.evaluate(() => [...document.querySelectorAll('#asset-fxsh-body .prop-label')].map((e) => e.textContent.trim()));
  expect(labels, 'effects-registry A6 과 같은 칸').toEqual(['X', 'Y', 'Blur', 'Spread', '불투명도', '색상']);
});
