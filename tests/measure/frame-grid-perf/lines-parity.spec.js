/* lines-parity.spec.js — P2 D4 «칸 테두리 gap 0 이면 이웃 선이 겹쳐 두 배인가» 옛/새 한 장면 (지디 261124 ①)
 * 장면: 2열×1행 · 간격 0 · 칸 테두리 2px 빨강. 가운데 가로줄을 따라 빨강 픽셀이 «이어진 길이»를 잰다(바깥 왼쪽 변 · 가운데 맞닿은 변).
 * 재기 전용(단언 0 · 값을 찍는다). 261124 실측(줌 100): 옛 [[0,2],[396,2],[794,2]] · 새(고치기 전) 가운데 4 → 고친 뒤 옛과 같음. 실행: npx playwright test --config=tests/measure/frame-grid-perf/playwright.config.js lines-parity.spec
 */
const { test } = require('@playwright/test');
const { boot } = require('./_scene.js');

async function runs(page, sel) {
  const el = page.locator(sel); await el.scrollIntoViewIfNeeded();
  const png = await el.screenshot({ type: 'png' });
  return page.evaluate(async (b64) => {
    const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
    const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
    const y = Math.floor(im.height / 2), d = x.getImageData(0, y, im.width, 1).data, out = []; let run = 0, at = -1;
    for (let i = 0; i < im.width; i++) { const red = d[i * 4] > 200 && d[i * 4 + 1] < 80 && d[i * 4 + 2] < 80; if (red) { if (!run) at = i; run++; } else if (run) { out.push([at, run]); run = 0; } }
    if (run) out.push([at, run]);
    return { w: im.width, runs: out };
  }, png.toString('base64'));
}

test('칸 테두리 gap 0 — 옛 그리드 vs 새 그리드 맞닿은 변 두께', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 1000 });
  await boot(page);
  await page.evaluate(() => { window.applyZoom?.(100); });
  const ids = await page.evaluate(() => {
    const sec = document.querySelector('.section-block'), inner = sec.querySelector('.section-inner');
    const cols = [{ width: 1, padding: 12, lines: [{ type: 'body', text: '옛' }] }, { width: 1, padding: 12, lines: [{ type: 'body', text: '옛' }] }];
    const row = document.createElement('div'); row.className = 'row'; row.dataset.layout = 'stack';
    const b = document.createElement('div'); b.className = 'grid-block'; b.id = 'grdOld'; b.dataset.type = 'grid';
    Object.assign(b.dataset, { cols: JSON.stringify(cols), cells: JSON.stringify([[{ lines: [{ type: 'body', text: '옛' }] }, { lines: [{ type: 'body', text: '옛' }] }]]), rows: JSON.stringify([{ height: 'auto' }]), rowGap: '0', colGap: '0', gap: '0' });
    row.appendChild(b); inner.appendChild(row);
    window.rebindAll();
    const u = window.updateGridBlock('grdOld', { cellBorderWidth: 2, cellBorderColor: '#ff0000', cellBorderStyle: 'solid', colGap: 0, rowGap: 0 });
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, cellPad: 12, colGap: 0, rowGap: 0 }); const h = document.getElementById(id);
    window.frameGridSetGap(h, 'col', 0); window.frameGridSetGap(h, 'row', 0);
    for (const k of h.children) { const g = document.createElement('div'); g.className = 'gap-block'; g.dataset.type = 'gap'; g.style.height = '40px'; k.appendChild(g); }
    window.frameGridSetLines(h, { box: { w: 2, color: '#ff0000' } });
    window.deselectAll();
    return { newId: id, oldOk: u && u.ok !== false, oldDs: { bw: b.dataset.cellBorderWidth, cg: b.dataset.colGap } };
  });
  const o = await runs(page, '#grdOld'), n = await runs(page, `#${ids.newId}`);
  console.log(JSON.stringify({ old: { setup: ids.oldOk, ds: ids.oldDs, ...o }, new: n }));
});
