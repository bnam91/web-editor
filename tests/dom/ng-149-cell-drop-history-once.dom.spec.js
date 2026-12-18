/* ng-149-cell-drop-history-once.dom.spec.js — #149 NEWGRID-CELL-DROP-HISTORY-TWICE-01 지킴(ⓐ 이미 고쳐짐 · 바탕 ×1 R1·K1 초 = ⌘Z 한 번 = 칸 A · 곁: 칸→칸 끌기 pushHistory 부름 2 · 칸 밖 1 — 되돌림 한 번이면 뜻 맞음 · 192 앞 · intel-탑-b-245 · 탑-b 261219 · 바탕 ng e80467f8d · 앱 0)
 *   원문(탑-b 줄): 칸→칸 끌어 놓기 한 번에 pushHistory 2(⌘Z 두 번 눌러야 제자리)
 *   장면 = ng-guard4-85 꼴: 새 그리드 2×1 · 칸 A 에 에셋 · 진짜 클릭 둘 = 에셋 고름 → 진짜 끌기(.dragging 전제) → 놓기 · 끌기 동안 pushHistory 부른 수 셈(감싸기만 · 뜻 손 0)
 *   R1 칸 A 에셋 → 칸 B 가운데 놓기 = 칸 B 안 · ⌘Z(진짜 키) 한 번 = 칸 A 로 돌아옴 (곁 기록: 끌기 한 번 pushHistory 수)
 *   K1 [대조] 칸 A 에셋 → 그리드 아래 섹션 글 뒤 놓기(칸 밖) · ⌘Z 한 번 = 칸 A
 *   고정 대기 0 · 진짜 클릭·끌기·키 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const reset = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; };
    reset(); const g = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 16 }); const h = document.getElementById(g);
    h.dataset.gridRows = JSON.stringify([{ s: '220px' }]); window.applyFrameGrid(h);
    reset(); { const b = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '그리드 아래 글' }); [...sec.querySelectorAll('.text-block')].find((e) => !b.has(e)).id = 'tSec'; }
    const ks = [...h.children].filter((x) => window.isFrameGridCell(x)).sort((a, b) => a.dataset.gc - b.dataset.gc);
    window.deselectAll(); window._activeFrame = ks[0];
    const before = new Set(c.querySelectorAll('.asset-block')); window.addAssetBlock(null);
    [...c.querySelectorAll('.asset-block')].find((e) => !before.has(e)).id = 'A149';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    const ph = window.pushHistory; window.__ph = 0; window.pushHistory = function (...a) { window.__ph++; return ph.apply(this, a); };
    return { host: g, a: ks[0].id, b: ks[1].id };
  });
  await settle(page);
  return { errs, ...s };
}
const where = (page, s) => page.evaluate(({ a, b }) => { const n = document.getElementById('A149'); if (!n) return 'gone'; return document.getElementById(a)?.contains(n) ? 'A' : document.getElementById(b)?.contains(n) ? 'B' : n.closest('[data-grid-cell]') ? 'cell?' : 'out'; }, s);
async function dragTo(page, to) {
  const r = await waitStableRect(page, '#A149');
  await page.mouse.click(r.cx, r.cy); await frames2(page); await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate(() => document.getElementById('A149').classList.contains('selected')), '[전제] 진짜 클릭으로 에셋 고름').toBe(true);
  await page.evaluate(() => { window.__ph = 0; });
  const t = await to();
  await page.mouse.move(r.cx, r.cy); await page.mouse.down(); await page.mouse.move(r.cx + 10, r.cy + 10, { steps: 3 });
  await page.mouse.move(t.x, t.y, { steps: 14 }); await frames2(page); await page.mouse.move(t.x + 1, t.y); await frames2(page);
  expect(await page.evaluate(() => !!document.querySelector('.dragging')), '[전제] 끌기 시작').toBe(true);
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging')); await settle(page);
  return page.evaluate(() => window.__ph);
}
async function undoOnce(page) {
  await page.evaluate(() => { document.activeElement?.blur?.(); window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  await page.keyboard.press('Meta+z'); await frames2(page); await settle(page);
}
test('R1 ★칸 A 에셋 → 칸 B 진짜 끌어 놓기 · ⌘Z 한 번 = 칸 A 로', async ({ page }) => {
  const s = await scene(page);
  expect(await where(page, s), '[전제] 칸 A').toBe('A');
  const ph = await dragTo(page, async () => { const k = await waitStableRect(page, `#${s.b}`); return { x: k.cx, y: k.cy }; });
  const w1 = await where(page, s);
  await undoOnce(page);
  const w2 = await where(page, s);
  console.log('#149 R1', JSON.stringify({ ph, w1, w2 }));
  expect(w1, '[전제] 놓기 = 칸 B').toBe('B');
  expect(w2, `★R1 ⌘Z 한 번 = 칸 A(끌기 한 번 pushHistory ${ph})`).toBe('A');
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 칸 A 에셋 → 그리드 아래 글 뒤(칸 밖) · ⌘Z 한 번 = 칸 A', async ({ page }) => {
  const s = await scene(page);
  const ph = await dragTo(page, async () => { const t = await waitStableRect(page, '#tSec'); return { x: t.cx, y: t.top + t.height * 0.75 }; });
  const w1 = await where(page, s);
  await undoOnce(page);
  const w2 = await where(page, s);
  console.log('#149 K1', JSON.stringify({ ph, w1, w2 }));
  expect(w1, '[전제] 칸 밖').toBe('out');
  expect(w2, `K1 ⌘Z 한 번 = 칸 A(pushHistory ${ph})`).toBe('A');
  expect(s.errs).toEqual([]);
});
