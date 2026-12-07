/* frame-grid-9470-fit.dom.spec.js — 현빈 12895 ④ · 0.9.15 시트 81 · 대성 261207
 *   칸에 에셋·사각형을 넣으면 칸 너비 기준 비율 크기 — 옛 그리드 칸 그림 = 칸 안 너비 100%(grid-block.js:2448-2450 widthPct 100) · 높이 = 그림 비율(:2584 width:100%;height:auto)
 *   · 빈 그림 자리 = 최소 180(GRID_IMG_EMPTY_MIN_H :245) · 사각형 = 옛 그리드엔 칸 도형이 없어 «칸 너비 · 제 비율(100×100 = 1:1)»
 *   지금: 에셋 = 프리셋 780 높이(칸보다 훨씬 큼) · 사각형 = 100×100 고정
 *   T1 사각형 → 칸 안 너비 × 같은 높이(1:1)
 *   T2 그림 에셋(120×80) → 칸 안 너비 × 너비·80/120
 *   T3 빈 에셋 → 칸 안 너비 × 180
 *   T4 [지킴] 그리드 밖 사각형 = 100×100 그대로
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-fit.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 24, rowGap: 24, cellPad: 16 });
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.();
    return { host: id };
  });
  return { errs, ...ids };
}
/* 칸 k 에 넣기 = 칸을 활성 프레임으로(넣기 문 · 앱 길 그대로) · 새로 생긴 것 = 넣기 전후 차 */
const putIn = (page, host, k, kind) => page.evaluate(({ host, k, kind }) => {
  const c = document.getElementById('canvas'), sec = c.querySelector('.section-block'), cell = document.getElementById(host).children[k];
  const SEL = kind === 'rect' ? '.frame-block' : '.asset-block'; const before = new Set(c.querySelectorAll(SEL));
  window.deselectAll(); window.selectSection(sec); window._activeFrame = cell;
  if (kind === 'rect') window.addShapeBlock('rectangle');
  else if (kind === 'img') { const cv = document.createElement('canvas'); cv.width = 120; cv.height = 80; cv.getContext('2d').fillRect(0, 0, 120, 80); window.addAssetBlock(null, { imgSrc: cv.toDataURL('image/png') }); }
  else window.addAssetBlock(null, {});
  const n = [...c.querySelectorAll(SEL)].find((e) => !before.has(e) && e.dataset.gridCell !== 'true' && e.dataset.layout !== 'grid');
  n.id = 'NEW'; const cs = getComputedStyle(cell);
  return { inCell: cell.contains(n), cw: cell.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) };
}, { host, k, kind });
const size = (page) => page.evaluate(() => { const n = document.getElementById('NEW'); return { w: n.offsetWidth, h: n.offsetHeight }; });

test('T1 사각형 → 칸 안 너비 × 1:1', async ({ page }) => {
  const s = await scene(page);
  const p = await putIn(page, s.host, 1, 'rect');
  expect(p.inCell, '[전제] 칸 안').toBe(true);
  const z = await size(page);
  expect(Math.abs(z.w - p.cw), `★너비 ${z.w} = 칸 안 너비 ${p.cw}`).toBeLessThanOrEqual(1);
  expect(Math.abs(z.h - z.w), `★높이 ${z.h} = 너비(1:1)`).toBeLessThanOrEqual(1);
  expect(s.errs).toEqual([]);
});

test('T2 그림 에셋(120×80) → 칸 안 너비 × 그림 비율', async ({ page }) => {
  const s = await scene(page);
  const p = await putIn(page, s.host, 0, 'img');
  expect(p.inCell, '[전제] 칸 안').toBe(true);
  await expect.poll(() => size(page).then((z) => Math.abs(z.w - p.cw) <= 1 && Math.abs(z.h - Math.round(p.cw * 80 / 120)) <= 1), `★칸 안 너비 ${p.cw} × ${Math.round(p.cw * 80 / 120)}`).toBe(true);
  expect(s.errs).toEqual([]);
});

test('T3 빈 에셋 → 칸 안 너비 × 180', async ({ page }) => {
  const s = await scene(page);
  const p = await putIn(page, s.host, 0, 'empty');
  expect(p.inCell, '[전제] 칸 안').toBe(true);
  const z = await size(page);
  expect({ w: Math.abs(z.w - p.cw) <= 1, h: z.h }, `받음 ${z.w}×${z.h} · 칸 안 너비 ${p.cw}`).toEqual({ w: true, h: 180 });
  expect(s.errs).toEqual([]);
});

test('T4 [지킴] 그리드 밖 사각형 = 100×100', async ({ page }) => {
  const s = await scene(page);
  const z = await page.evaluate(() => { const c = document.getElementById('canvas'), sec = c.querySelector('.section-block'); const before = new Set(c.querySelectorAll('.frame-block'));
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.addShapeBlock('rectangle');
    const n = [...c.querySelectorAll('.frame-block')].find((e) => !before.has(e)); return { w: n.offsetWidth, h: n.offsetHeight, inGrid: !!n.closest('[data-layout="grid"]') }; });
  expect(z).toEqual({ w: 100, h: 100, inGrid: false });
  expect(s.errs).toEqual([]);
});
