/* ng-365r7-ctx-stale-s0pos.dom.spec.js — #365 R6 고침(19ca2411a) 샤샤 리뷰 ④·⑤ 덧 시험(s0pos · 탑-b 261220)
 *   장면 = ng-365r5-gf-path-after-cell-out-red-b 그대로(새 그리드 2×1 · 칸 B•1 에셋 aB · 레이어 줄 진짜 클릭·끌기)
 *   R7a(④) 칸 에셋을 레이어 끌기로 섹션에 뺀 직후 _activeFrame ≠ 고름 풀린 옛 칸(없음 또는 고른 채 aB 를 품은 프레임)
 *   R7b(⑤) aB 맥락 고름(칸 B•1 표) → 고름 풂 → aB 를 안 고른 채 칸 밖으로 → 칸 B•1 일부러 고름 → ⌘ 로 aB 더함 → 레이어 다시 지음 = 칸 B•1 고름 남음
 *   고정 대기 0 · 단언 = 앱 상태만 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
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
    return { host: id, a: cells[0].id, b: cells[1].id, sec: sec.id };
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
async function clickRow(page, id, mod) {
  const r = await rowBox(page, id); expect(r, `[전제] ${id} 레이어 줄 보임`).toBeTruthy();
  if (mod) await page.keyboard.down(mod);
  await page.mouse.click(r.x, r.y);
  if (mod) await page.keyboard.up(mod);
  await frames2(page);
}

test('R7a ★칸 에셋을 섹션으로 뺀 직후 _activeFrame = 고름 풀린 옛 칸 아님', async ({ page }) => {
  const s = await scene(page);
  await clickRow(page, 'aB');
  expect(await page.evaluate((b) => ({ sel: document.getElementById('aB').classList.contains('selected'), af: window._activeFrame?.id }), s.b), '[전제] 레이어 줄 클릭 = aB 고름 · _activeFrame = 칸 B•1').toEqual({ sel: true, af: s.b });
  const src = await rowBox(page, 'aB');
  const end = await page.evaluate((sec) => { const L = document.getElementById(sec)._layerItem?.closest?.('.layer-section') || document.querySelector('#layer-panel-body .layer-section');
    const last = L.querySelector('.layer-children').lastElementChild.getBoundingClientRect(); return { x: last.left + 60, y: last.bottom - 3 }; }, s.sec);
  await drag(page, src, end);
  const st = await page.evaluate((b) => { const a = document.getElementById('aB'), af = window._activeFrame;
    return { inCell: !!a.closest('[data-grid-cell]'), aSel: a.classList.contains('selected'), af: af?.id || null, afOld: af === document.getElementById(b), afOk: !af || (af.classList.contains('selected') && af.contains(a)) }; }, s.b);
  console.log('#365 R7a', JSON.stringify(st));
  expect({ inCell: st.inCell, aSel: st.aSel }, '[전제] 레이어 끌기 = 칸 밖 섹션으로 뺌 · aB 고름 그대로').toEqual({ inCell: false, aSel: true });
  expect({ afOld: st.afOld, afOk: st.afOk }, `★R7a 뺀 직후 _activeFrame(${st.af}) = 옛 칸 아님 · 없음 또는 고른 채 aB 를 품은 프레임`).toEqual({ afOld: false, afOk: true });
  expect(s.errs).toEqual([]);
});

test('R7b ★맥락 고름 → 풂 → 안 고른 채 칸 밖 → 칸 일부러 고름 + ⌘ aB = 칸 고름 남음', async ({ page }) => {
  const s = await scene(page);
  await clickRow(page, 'aB');
  expect(await page.evaluate((b) => document.getElementById(b).classList.contains('selected'), s.b), '[전제] aB 고름 = 칸 B•1 맥락 고름').toBe(true);
  await page.keyboard.press('Escape'); await frames2(page);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; });
  /* 안 고른 채 옮김 = 앱 함수 길(레이어 끌기는 끈 줄을 고름) · 섹션 끝으로 */
  await page.evaluate((sec) => { const a = document.getElementById('aB'), inner = document.getElementById(sec).querySelector('.section-inner'); inner.appendChild(a); window.buildLayerPanel(); }, s.sec);
  await frames2(page);
  expect(await page.evaluate((b) => ({ out: !document.getElementById(b).contains(document.getElementById('aB')), sel: document.querySelectorAll('#canvas .selected:not(.section-block)').length }), s.b), '[전제] aB 칸 밖 · 고른 것 0').toEqual({ out: true, sel: 0 });
  await clickRow(page, s.b);
  expect(await page.evaluate((b) => document.getElementById(b).classList.contains('selected'), s.b), '[전제] 칸 B•1 레이어 줄 클릭 = 칸 고름').toBe(true);
  await clickRow(page, 'aB', 'Meta');
  await page.evaluate(() => window.buildLayerPanel()); await frames2(page);
  const st = await page.evaluate((b) => ({ cell: document.getElementById(b).classList.contains('selected'), aB: document.getElementById('aB').classList.contains('selected') }), s.b);
  console.log('#365 R7b', JSON.stringify(st));
  expect(st, '★R7b 일부러 고른 칸 B•1 + ⌘ aB → 레이어 다시 지어도 둘 다 고름').toEqual({ cell: true, aB: true });
  expect(s.errs).toEqual([]);
});
