/* layout-dims-366.dom.spec.js — 366 L(layout_v1.13 ④ · v1.23) W·H 줄 위 라벨 = «Dimensions»(Figma UI3 · FigCraft layout_panel.rs:167) · H 칸 라벨 빈칸
 *   표준 덤프(8910 58224a7 stdlive) 기준: 글 01~08·10·11·13 · 28 프레임 · 70·71·74 섹션 = Dimensions · 26 다각형·69 벡터 = Width/Height 그대로(표준도 앱 Size 줄 그대로 · v1.23)
 *   D1 글(04) · D2 프레임(28) · D3 섹션(70) = W 칸 라벨 «Dimensions» · H 칸 라벨 «» · 칸 id 그대로
 *   D4 [지킴] 범위 밖(모달 38) = 옛 Width/Height 라벨
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/layout-dims-366.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const s = await window.addSection(); s.id = 'dmS'; window.selectSection(s); });
  return errs;
}
const labels = (page, wId, hId) => page.evaluate(([w, h]) => { const lab = (id) => document.getElementById(id)?.closest('.ui-s2-cell')?.querySelector(':scope > span')?.textContent ?? null; return [lab(w), lab(h)]; }, [wId, hId]);

test('D1 글(04) = Dimensions · H 빈칸', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.addTextBlock('body'); const tb = [...document.querySelectorAll('#canvas .text-block')].pop(); window.deselectAll(); window.selectBlock?.(tb.id); window.showTextProperties(tb); }); await raf(page);
  expect(await labels(page, 'txt-width-number', 'txt-height-number'), '★글 W·H 라벨').toEqual(['Dimensions', '']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('D2 프레임(28) = Dimensions · H 빈칸', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.addFrameBlock(); const f = [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].pop(); window.deselectAll(); window.selectBlock?.(f.id); window.showFrameProperties(f); }); await raf(page);
  expect(await labels(page, 'ss-width-num', 'ss-height-num'), '★프레임 W·H 라벨').toEqual(['Dimensions', '']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('D3 섹션(70) = Dimensions · H 빈칸', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { const s = document.getElementById('dmS'); window.deselectAll(); window.selectSection(s); window.showSectionProperties(s); }); await raf(page);
  expect(await labels(page, 'sec-width-value', 'sec-height-value'), '★섹션 W·H 라벨').toEqual(['Dimensions', '']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('D4 [지킴] 범위 밖(모달 38) = Width · Height', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.addModalBlock(); const b = [...document.querySelectorAll('#canvas .modal-block')].pop(); window.deselectAll(); window.selectBlock?.(b.id); window.showModalProperties(b); }); await raf(page);
  const ids = await page.evaluate(() => [...document.querySelectorAll('#panel-right .ui-layout [data-field="layout-w"] input, #panel-right .ui-layout [data-field="layout-h"] input')].map((i) => i.id));
  expect(await labels(page, ids[0], ids[1]), '[지킴] 모달 = 옛 라벨').toEqual(['Width', 'Height']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
