/* ng-143-bbg-cell-scratch-drop-red-b.dom.spec.js — B#143 덧 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 ng de1b66df8 · 근거 인텔 hub-in/mikasa3/252-122-143(z5 · z8 · 실앱 ng 589e0c213 2/2)
 *   원문(미카사3 ❌): 블럭 배경 켠 새 그리드(감싼 틀 data-grid-bbg 안) 칸 빈 자리에 스크래치 그림 놓기 = 칸 안 아님 · 틀 다음 섹션 자식으로 감
 *   부르는 길 = frame-grid-143-scratch-drop-red 꼴(previewScratchDropAt → commitScratchDropAt → pushHistory 한 칸 · scratch-pad 부르는 자와 같은 차례)
 *   R1 bbg 틀 안 그리드 칸 A 가운데 놓기 = 그림이 칸 A 안 · 그림 하나
 *   K1 [대조] 맨 그리드(틀 없음) 칸 A 같은 놓기 = 칸 A 안
 *   고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
async function scene(page, bbg) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (bbg) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const wrap = bbg ? window.frameGridBlockBg(h) : null;
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, a: cells[0].id, wrapped: !!wrap && h.parentElement?.dataset.gridBbg === '1', sec: sec.id };
  }, bbg);
  await settle(page);
  return { errs, ...ids };
}
const drop = (page, s) => page.evaluate(({ a, png }) => {
  const r = document.getElementById(a).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const kind = window.previewScratchDropAt(x, y); const ok = window.commitScratchDropAt(x, y, png);
  if (ok) window.pushHistory?.('스크래치→섹션 변환');
  return { kind, ok };
}, { a: s.a, png: PNG });
const where = (page, s) => page.evaluate(({ a, host }) => { const as = [...document.querySelectorAll('#canvas .asset-block')], e = as[0];
  return { count: as.length, inA: !!e && document.getElementById(a).contains(e), parent: e ? (e.parentElement.id || e.parentElement.className.split(' ')[0]) : null }; }, s);

for (const [title, bbg] of [['R1 ★블럭 배경 틀 안 그리드 칸 A 가운데 스크래치 놓기 = 칸 A 안', true], ['K1 [대조] 맨 그리드(틀 없음) 칸 A 가운데 놓기 = 칸 A 안', false]]) {
  test(title, async ({ page }) => {
    const s = await scene(page, bbg);
    expect(s.wrapped, `[전제] 감싼 틀 ${bbg ? '있음' : '없음'}`).toBe(bbg);
    const d = await drop(page, s);
    expect(d.ok, `[전제] 놓기 됨(kind ${d.kind})`).toBe(true);
    await settle(page);
    const w = await where(page, s);
    console.log('#143bbg', title.slice(0, 3), JSON.stringify({ d, w }));
    expect({ count: w.count, inA: w.inA }, `${title.slice(0, 3)} 그림 하나 · 칸 A 안(부모 ${w.parent})`).toEqual({ count: 1, inA: true });
    expect(s.errs).toEqual([]);
  });
}
