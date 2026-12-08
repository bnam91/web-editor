/* table-unify-cellimg-wheel.dom.spec.js — 0.9.14 표 칸 그림 휠 = 틱마다 +10%(QA 261125 ⓔ · 실앱 9471 «휠 3틱에 +10 만»).
 * 까닭: table-cell-img.js 휠 손이 preventDefault 만 하고 전파를 안 막아 #canvas-wrap 트랙패드 팬(editor.js initTrackpadGestures)도 같이 돈다
 *   → 첫 틱에 캔버스가 밀려 그림이 마우스 밑을 벗어나고 뒤 틱은 그림을 못 맞힌다. 비교(comparison-img-edit)·카드(canvas-block) 휠은 stopPropagation 한다.
 *   W1 고른 칸 그림 위 휠 3틱 = 130% · 캔버스 팬 0(#canvas-wrap scroll·panOffset 그대로)
 *   W2 [음성] 그림 밖(같은 표의 다른 칸) 휠 = 그림 무변(캔버스 팬은 옛 그대로) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const IMG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (src) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); await window.addSection();
    const sec = c.querySelector('.section-block'); window.selectSection(sec); window.addTableBlock();
    const b = sec.querySelector('.table-block'); window.__id = b.id;
    b.scrollIntoView({ block: 'center' }); window.selectBlock(b.id);
    window.tblSelectRect(b, 0, 1, 0, 1); window.tblCellImgSet(b, src); window.tblSelectRect(b, 0, 1, 0, 1);
  }, IMG);
  await page.waitForFunction(() => !!document.querySelector(`#${window.__id} td.cell-selected > .tbl-img-cell`), null, { timeout: 4000 });
  return errs;
}
const view = (page) => page.evaluate(() => { const w = document.getElementById('canvas-wrap'); const d = document.querySelector(`#${window.__id} .tbl-img-cell`); return { size: d.style.backgroundSize, scroll: [w.scrollLeft, w.scrollTop], tf: document.getElementById('canvas-scaler')?.style.transform || '' }; });

test('W1 고른 칸 그림 위 휠 3틱 = 130% · 캔버스 팬 0', async ({ page }) => {
  const errs = await setup(page);
  const r = await waitStableRect(page, `#${await page.evaluate(() => window.__id)} td.cell-selected > .tbl-img-cell`);
  await page.mouse.move(r.cx, r.cy);
  const v0 = await view(page);
  for (let i = 0; i < 3; i++) { await page.mouse.wheel(0, -100); await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)))); }
  const v1 = await view(page);
  expect(v1.size, `휠 3틱 → 130%(지금 ${v1.size})`).toBe('130%');
  expect([v1.scroll, v1.tf], '캔버스는 안 밀린다').toEqual([v0.scroll, v0.tf]);
  expect(errs).toEqual([]);
});

test('W2 [음성] 그림 밖 칸 위 휠 = 그림 무변', async ({ page }) => {
  await setup(page);
  const id = await page.evaluate(() => window.__id);
  const r = await waitStableRect(page, `#${id} tbody tr:nth-child(3) td:nth-child(1)`);
  await page.mouse.move(r.cx, r.cy);
  await page.mouse.wheel(0, -100); await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
  expect((await view(page)).size).toBe('cover');
});
