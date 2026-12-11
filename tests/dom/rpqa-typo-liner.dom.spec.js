/* rpqa-typo-liner — 0.9.14 우측패널 검수 g1 #20(탑 261128 out-g1 · 0.9.13 감) 라이너 Curve 절
 *   C1 라벨 한글 0(프리셋 다섯 판 · .prop-label · .ui-check-label) — 한글 이름은 title · 같은 패널 다른 절 = 영어
 *   C2 외곽선 색 = 표준 색 칸(.prop-color-field 안 스와치 + HEX) · 손짠 native color 0 · id lnr-outline-color 그대로
 *   C3 HEX 칸에 쓰면 dataset.liner.strokeColor 가 그 색 · change = ⌘Z 한 칸 · 스와치 값도 그 색
 * (단위 «°»·px = 표준 슬롯 숫자 부품에 단위 칸이 없어 공용 필요 — 여기선 안 잰다)
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const { rpTab, showComp } = require('./_comp-tab.js');   // 차례 5 Component 틀 공용 도우미(Design 숨음 + Component 보이고 눌림 · 지디 C7 조건)
/* ★기대 바뀜(차례 5 · pos ad894f04b — Type 띠(kind) = Design 숨김 · Component 에서만): 타입 단추 = «Design 숨음 + Component 보이고 눌림» 단언 뒤 누름 → Design 으로 돌아옴(뒤 칸은 옛 길 그대로) */
const typeClick = async (page, sel) => { await (await showComp(page, sel, { what: `타입 단추 ${sel}` })).click(); await rpTab(page, 'design'); };

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.applyZoom?.(100);
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window.addLinerBlock('arc-up');
    const blk = sec.querySelector('.liner-block'); blk.id = 'lnQ'; window.applyLiner(blk); window.clearHistory?.();
  });
  await waitZoomSettled(page, 100);
  const xy = await page.evaluate(() => { const e = document.getElementById('lnQ'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + 10]; });
  await page.mouse.click(xy[0], xy[1]); await raf(page);
  await page.evaluate(() => { if (!document.getElementById('lnr-preset')) window.showTextProperties?.(document.getElementById('lnQ')); });
  await page.waitForFunction(() => !!document.getElementById('lnr-preset'), null, { timeout: 5000 });
  await showComp(page, '#lnr-preset', { what: 'Curve 프리셋(special · f41843736 · 12829)' });
  return errs;
}

test('C1 Curve 절 보이는 라벨 한글 0(프리셋 다섯 판)', async ({ page }) => {
  const errs = await scene(page);
  const all = {};
  for (const pv of ['round', 'arc-up', 'arc-down', 'wave', 'circle']) {
    await page.selectOption('#lnr-preset', pv); await raf(page);
    const k = await page.evaluate(() => [...document.querySelectorAll('#liner-controls-section .prop-label, #liner-controls-section .ui-check-label')]
      .filter((e) => e.offsetParent).map((e) => e.textContent.trim()).filter((t) => /[가-힣]/.test(t)));
    if (k.length) all[pv] = k;
  }
  expect(all, '한글 라벨(프리셋 → 글)').toEqual({});
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C2 외곽선 색 = 표준 색 칸(스와치 + HEX) · id 그대로', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => {
    const c = document.getElementById('lnr-outline-color');
    return { inField: !!c?.closest('.prop-color-field .prop-color-swatch'), hex: !!c?.closest('.prop-color-field')?.querySelector('input.prop-color-hex'),
      bare: [...document.querySelectorAll('#liner-controls-section input[type="color"]')].filter((e) => !e.closest('.prop-color-swatch')).length };
  });
  expect(r).toEqual({ inField: true, hex: true, bare: 0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C3 HEX 칸 → strokeColor · 스와치 값 · change = ⌘Z 한 칸', async ({ page }) => {
  const errs = await scene(page);
  const hexSel = '#lnr-stroke-section .prop-color-field:has(#lnr-outline-color) input.prop-color-hex';   // FIXQ-0914 ⓐ·S(지디) — 라이너 외곽선 = Curve(#liner-controls-section) → Design 표준 Stroke 절(#lnr-stroke-section) · 현빈 13540 ② · d141b92f8 · id·키 무변
  expect(await page.locator(hexSel).count(), 'HEX 칸').toBe(1);
  /* strokeColor 는 두께 > 0 일 때만 저장된다(liner-transform serialize · liner-arc R5 와 같은 순서) */
  await page.locator('#lnr-outline-width').evaluate((e) => { e.value = '3'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.locator(hexSel).evaluate((e) => { e.value = 'D0021B'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
  await raf(page);
  const r = await page.evaluate(() => ({ ds: JSON.parse(document.getElementById('lnQ').dataset.liner || '{}').strokeColor, pick: document.getElementById('lnr-outline-color').value }));
  expect(r).toEqual({ ds: '#d0021b', pick: '#d0021b' });
  await page.evaluate(() => window.undo?.()); await raf(page);
  const back = await page.evaluate(() => JSON.parse(document.getElementById('lnQ').dataset.liner || '{}').strokeColor || '');
  expect(back, '⌘Z 한 번에 옛 색').not.toBe('#d0021b');
  expect(errs, errs.join(' | ')).toEqual([]);
});
