/* ng-365r5-gf-path-after-cell-out-red-b.dom.spec.js — #365 R5 빨(지디 채점 ❌ · 탑-b 261220 · imac-탑-b-빨 · 앱 0 · 바탕 ng 5011c2175 · 고칠 손 s0pos)
 *   원문(채점): 칸 에셋을 섹션으로 뺀 뒤 ★보이는 머리 경로 #gf-path(그리드 빵부스러기 줄)가 안 바뀜 · 옛 고침은 숨은 .prop-breadcrumb 만 · 근거 미카사2 실앱 #365
 *   장면 = ng-crumb-stale-after-cell-out-red-b 그대로(새 그리드 2×1 · 칸 B1 에셋 · 레이어 줄 진짜 클릭 고름 → 레이어 줄 진짜 끌기로 섹션 줄 끝)
 *   R5 뺀 직후 #gf-path 보이는 글 = 지금 자리(칸·그리드 마디 0) · [전제] 뺀 앞 #gf-path 보임 + 그리드·칸 마디 있음
 *   K5 [대조] 다시 고른 뒤 #gf-path 보이는 글(칸·그리드 마디 0) · 고정 대기 0 · 진짜 클릭·끌기 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const crumb = (page) => page.evaluate(() => (document.querySelector('#panel-right .prop-block-label .prop-breadcrumb')?.textContent || '').replace(/\s+/g, ' ').trim());
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    window.deselectAll(); window.selectSection(sec); window._activeFrame = cells[1]; window.addAssetBlock('small'); const a = [...cells[1].querySelectorAll('.asset-block')].pop(); a.id = 'aB';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    window.buildLayerPanel(); window.highlightBlock?.(a); window.deselectAll(); window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    return { host: id, b: cells[1].id, sec: sec.id };
  });
  await frames2(page);
  return { errs, ...ids };
}
const rowBox = (page, id) => page.evaluate((id) => { const row = document.getElementById(id)?._layerItem; if (!row || !row.isConnected) return null;
  row.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = row.getBoundingClientRect(); return { x: r.left + Math.min(60, r.width / 2), y: r.top + r.height / 2 }; }, id);
async function drag(page, from, to) {
  await page.mouse.move(from.x, from.y); await page.mouse.down();
  await page.mouse.move(from.x + 4, from.y + 6, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 12 }); await page.mouse.move(to.x, to.y + 1); await frames2(page);
  await page.mouse.up(); await frames2(page);
}
async function pickByRow(page) {
  const r = await rowBox(page, 'aB'); expect(r, '[전제] 에셋 레이어 줄 보임').toBeTruthy();
  await page.mouse.click(r.x, r.y); await frames2(page);
  expect(await page.evaluate(() => document.getElementById('aB').classList.contains('selected')), '[전제] 레이어 줄 클릭 = 에셋 고름').toBe(true);
}

const gfPath = (page) => page.evaluate(() => { const b = document.getElementById('gf-path'); if (!b || !b.getClientRects().length) return { shown: false, segs: [] };
  return { shown: true, segs: [...b.querySelectorAll('.gf-path-seg')].filter((x) => x.getClientRects().length).map((x) => x.textContent.trim()) }; });
const gridy = (g) => g.segs.some((t) => /^Grid$|그리드|•\d|^Cell |칸 \d/.test(t));
async function outOfCell(page, s) {
  await pickByRow(page);
  const g0 = await gfPath(page);
  const src = await rowBox(page, 'aB');
  const end = await page.evaluate((sec) => { const L = document.getElementById(sec)._layerItem?.closest?.('.layer-section') || document.querySelector('#layer-panel-body .layer-section');
    const kids = L.querySelector('.layer-children'); const last = kids.lastElementChild.getBoundingClientRect(); return { x: last.left + 60, y: last.bottom - 3 }; }, s.sec);
  await drag(page, src, end);
  const moved = await page.evaluate(() => { const a = document.getElementById('aB'); return { inCell: !!a?.closest('[data-grid-cell]'), inSec: !!a?.closest('.section-block') }; });
  expect(moved, '[전제] 레이어 끌기 = 칸 밖 섹션으로 뺌').toEqual({ inCell: false, inSec: true });
  return g0;
}
test('R5 ★칸 에셋을 섹션으로 뺀 직후 — 보이는 머리 경로 #gf-path = 지금 자리(칸·그리드 마디 0)', async ({ page }) => {
  const s = await scene(page);
  const g0 = await outOfCell(page, s);
  const g1 = await gfPath(page); console.log('#365 R5', JSON.stringify({ g0, g1 }));
  expect({ shown: g0.shown, gridy: gridy(g0) }, `[전제] 뺀 앞 #gf-path 보임 · 그리드·칸 마디 있음 ${JSON.stringify(g0)}`).toEqual({ shown: true, gridy: true });
  expect(gridy(g1), `★R5 뺀 직후 #gf-path 보이는 글에 칸·그리드 마디 0 ${JSON.stringify(g1)}`).toBe(false);
  expect(s.errs).toEqual([]);
});
test('K5 [대조] 뺀 뒤 다시 고르면 #gf-path 에 칸·그리드 마디 0', async ({ page }) => {
  const s = await scene(page);
  await outOfCell(page, s);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  await pickByRow(page);
  const g2 = await gfPath(page); console.log('#365 K5', JSON.stringify(g2));
  expect(gridy(g2), `K5 다시 고른 #gf-path ${JSON.stringify(g2)}`).toBe(false);
  expect(s.errs).toEqual([]);
});
