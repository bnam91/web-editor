/* ng-guard4-84-layer-drop-into-cell.dom.spec.js — 가름 ⓐ «이미 고쳐짐 후보» 지킴 · #84 NEWGRID-LAYER-PANEL-DROP-BACK-INTO-CELL-01(intel-탑-b-245 · 탑-b 261217 · 바탕 ng 1e3b314eb · 앱 0)
 *   원문(시트 0.9.15_새그리드 84): 현빈 13038 ③ «레이어 패널에서 칸 밖으로 빼기는 되나 다시 칸 안으로 넣기 안 됨 → 되게» · 고친 커밋 c18999568(_bindGridCellDrop)
 *   G84 칸 A 글을 레이어 패널에서 섹션 끝으로 끌어 뺌([전제] 됨) → 그 글 줄을 빈 칸 B 줄 위에 놓음 = 칸 B 안 · 섹션 직속 아님
 *   이웃 = frame-grid-84-layer-into-cell B1(같은 칸 A 로) · B2(칸 안 줄 사이) — 이 줄은 «뺀 것을 다른 빈 칸에» 길
 *   ★끌기 = page.mouse(down · move steps · up) → HTML5 dragstart/dragover/drop 은 브라우저가 냄 · 고정 대기 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/ng-guard4-84-layer-drop-into-cell.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 만들기 = 관리자 입구(13579 ④)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const rowBox = (page, id) => page.evaluate((id) => { const row = document.getElementById(id)?._layerItem; if (!row || !row.isConnected) return null;
  row.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = row.getBoundingClientRect(); return { x: r.left + Math.min(60, r.width / 2), y: r.top + r.height / 2 }; }, id);
async function drag(page, from, to) {
  await page.mouse.move(from.x, from.y); await page.mouse.down();
  await page.mouse.move(from.x + 4, from.y + 6, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 12 }); await page.mouse.move(to.x, to.y + 1); await frames2(page);
  await page.mouse.up(); await frames2(page);
}
const where = (page, s) => page.evaluate((s) => { const b = document.getElementById('tA'); if (!b) return 'none';
  const k = b.closest('[data-grid-cell]'); return k ? (k.id === s.a ? 'A' : k.id === s.b ? 'B' : 'cell?') : (b.closest('.section-block')?.id === s.sec ? 'sec' : 'out'); }, s);

test('G84 칸 A 글 레이어 패널로 빼기(됨) → 빈 칸 B 줄 위에 놓기 = 칸 B 안', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => a.dataset.gc - b.dataset.gc);
    window.deselectAll(); window._activeFrame = cells[0]; window.addTextBlock('body', { content: '칸 A 글' }); [...cells[0].querySelectorAll('.text-block')].pop().id = 'tA';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    window.buildLayerPanel(); window.highlightBlock(document.getElementById('tA'));   // 칸까지 펼침
    window.deselectAll(); window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    return { host: id, a: cells[0].id, b: cells[1].id, sec: sec.id };
  });
  await frames2(page);
  expect(await where(page, s), '[전제] 글 = 칸 A').toBe('A');
  const src1 = await rowBox(page, 'tA');
  const end = await page.evaluate((sec) => { const L = document.getElementById(sec)._layerItem?.closest?.('.layer-section') || document.querySelector('#layer-panel-body .layer-section');
    const last = L.querySelector('.layer-children').lastElementChild.getBoundingClientRect(); return { x: last.left + 60, y: last.bottom - 3 }; }, s.sec);
  await drag(page, src1, end);
  expect(await where(page, s), '[전제] 빼기 = 섹션(됨)').toBe('sec');
  const src2 = await rowBox(page, 'tA'), cellB = await rowBox(page, s.b);
  expect(cellB, '[전제] 빈 칸 B 줄 보임').toBeTruthy();
  await drag(page, src2, cellB);
  expect(await where(page, s), 'G84 다시 넣기 = 칸 B 안').toBe('B');
  expect(errs).toEqual([]);
});
