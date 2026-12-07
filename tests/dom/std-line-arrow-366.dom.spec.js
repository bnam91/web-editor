/* std-line-arrow-366.dom.spec.js — 366 갈래 끝(지디 ① 범위 30 · 23 선 · 24 화살표) — 표준 덤프 8910 58224a7: Position = [IAL · 펼치기(접힘)] · Layout = [슬라이드 · 접기(펼침)] · W·H 라벨 «Dimensions»
 *   A1 선(23) · 화살표(24) = Position 처음 접힘 · Layout 머리 끝 접기(처음 펼침) · W 칸 라벨 Dimensions · H 빈칸 · 칸 id 그대로(shape-w-num/shape-h-num)
 *   A2 [지킴] 사각형(범위 밖 도형) = 접기 0 · Width/Height 라벨
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/std-line-arrow-366.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function panel(page, type) {
  return page.evaluate(async (type) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); window.selectSection(s); window.addShapeBlock(type); const b = [...document.querySelectorAll('#canvas .shape-block')].pop(); window.deselectAll(); window.selectBlock?.(b.id); window.showShapeProperties(b);
    const f = (sel) => document.querySelector(`#panel-right ${sel} > .prop-sec-head > .ui-fold`); const lab = (id) => document.getElementById(id)?.closest('.ui-s2-cell')?.querySelector(':scope > span')?.textContent ?? null;
    return { pos: f('.prop-section[data-sec="position"]')?.getAttribute('aria-expanded') ?? null, lay: f('.prop-sec-group')?.getAttribute('aria-expanded') ?? null, w: lab('shape-w-num'), h: lab('shape-h-num') }; }, type);
}

for (const type of ['line', 'arrow']) {
  test(`A1 ${type} = Position 접힘 · Layout 접기(펼침) · Dimensions`, async ({ page }) => {
    await page.setViewportSize({ width: 1700, height: 1100 });
    const errs = await bootApp(page);
    const r = await panel(page, type); await raf(page);
    console.log(`[A1 ${type}]`, JSON.stringify(r));
    expect(r, `★${type} 표준 머리·라벨`).toEqual({ pos: 'false', lay: 'true', w: 'Dimensions', h: '' });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('A2 [지킴] 사각형 = 접기 0 · Width/Height', async ({ page }) => {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  expect(await panel(page, 'rectangle'), '[지킴] 범위 밖 도형 = 옛 꼴').toEqual({ pos: null, lay: null, w: 'Width', h: 'Height' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
