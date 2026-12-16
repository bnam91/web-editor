/* ng-143-bbg-cell-scratch-drop-red-b.dom.spec.js — B#143 덧 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 ng de1b66df8 · 근거 인텔 hub-in/mikasa3/252-122-143(z5 · z8 · 실앱 ng 589e0c213 2/2)
 *   원문(미카사3 ❌): 블럭 배경 켠 새 그리드(감싼 틀 data-grid-bbg 안) 칸 빈 자리에 스크래치 그림 놓기 = 칸 안 아님 · 틀 다음 섹션 자식으로 감
 *   부르는 길 = frame-grid-143-scratch-drop-red 꼴(previewScratchDropAt → commitScratchDropAt → pushHistory 한 칸 · scratch-pad 부르는 자와 같은 차례)
 *   R1 bbg 틀 안 그리드 칸 A 가운데 놓기 = 그림이 칸 A 안 · 그림 하나
 *   K1 [대조] 맨 그리드(틀 없음) 칸 A 같은 놓기 = 칸 A 안
 *   R2 ★(실앱 미카사 덧 1/1) 그리드 넣고 «바로» 블럭 배경 켬 단추 진짜 클릭(칸 고름 → Component 탭 #ss-grid-bbg-toggle) · 칸 다 빔 → 빈 칸 B 가운데 스크래치 놓기 = 칸 B 안(섹션 몸 row 0)
 *   고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showComp, rpTab } = require('./_comp-tab.js');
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

test('R2 ★그리드 넣고 바로 블럭 배경 켬(단추 진짜 클릭 · 칸 빔) → 빈 칸 B 스크래치 놓기 = 칸 B 안', async ({ page }) => {
  const s = await scene(page, false);
  const b = await page.evaluate((host) => { const h = document.getElementById(host), k = [...h.children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === 0 && +x.dataset.gc === 1);
    return { id: k.id, empty: [...h.querySelectorAll('[data-grid-cell]')].every((c) => !c.querySelector('.text-block, .asset-block')) }; }, s.host);
  expect(b.empty, '[전제] 칸 다 빔').toBe(true);
  const k = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; }, s.a);
  await page.mouse.click(k.cx, k.cy); await settle(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  await rpTab(page, 'design'); const loc = await showComp(page, '#ss-grid-bbg-toggle', { what: '블럭 배경 켬' });
  const bb = await loc.boundingBox(); await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await settle(page); await rpTab(page, 'design');
  expect(await page.evaluate((h) => document.getElementById(h).parentElement?.dataset.gridBbg === '1', s.host), '[전제] 단추로 켬 = 감싼 틀').toBe(true);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await settle(page);
  const d = await drop(page, { a: b.id });
  expect(d.ok, `[전제] 놓기 됨(kind ${d.kind})`).toBe(true);
  await settle(page);
  const w = await page.evaluate((id) => { const as = [...document.querySelectorAll('#canvas .asset-block')], e = as[0]; return { count: as.length, inB: !!e && document.getElementById(id).contains(e), parent: e ? (e.parentElement.id || e.parentElement.className.split(' ')[0]) : null }; }, b.id);
  console.log('#143bbg R2', JSON.stringify({ d, w }));
  expect({ count: w.count, inB: w.inB }, `R2 그림 하나 · 칸 B 안(부모 ${w.parent})`).toEqual({ count: 1, inB: true });
  expect(s.errs).toEqual([]);
});
