/* ng-153-gap-nodrop-mark.dom.spec.js — #153 NEWGRID-GAP-NODROP-MARK-01 지킴 ⓐ 이미 고쳐짐(바탕 ×1 R1 틈 위 «놓을 수 없음» .fg-no-drop 보임 · K1 칸 위 «B•1» · 192 앞 · intel-탑-b-ov · 탑-b 261219 · 바탕 ng ea330a804 · 앱 0)
 *   원문(탑-b 줄): 칸 사이 틈 위 끌기 = «놓을 수 없음» 표지 안 뜸
 *   앱 표지 = frame-grid.js _onGridDragOver(12248 ⓓ) → #fg-drop-label(칸 위 = «칸 r·c» · 틈 = «놓을 수 없음» + .fg-no-drop)
 *   장면: _ng-clip-scene 2×2(열 틈 16) · 섹션 글 tSec 를 진짜 mouse 로 끌어(down → 칸 위 → 틈 위 · 놓기 전) 표지를 잼
 *   R1 끄는 중 열 틈(칸 0·1 사이 · 칸 가운데 높이) 위 = #fg-drop-label 보임 · 글 «놓을 수 없음» · .fg-no-drop
 *   K1 [대조] 끄는 중 칸 1 위 = 표지 보임 · .fg-no-drop 아님
 *   [전제] 틈 점 맨 위 = 그리드 호스트(칸 아님) · 놓은 뒤 표지 숨음(기록) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');
const { frames2, settle, scene } = require('./_ng-clip-scene.js');

const lab = (page) => page.evaluate(() => { const l = document.getElementById('fg-drop-label'); if (!l) return { shown: false };
  return { shown: !l.hidden && l.getClientRects().length > 0, text: l.textContent.trim(), noDrop: l.classList.contains('fg-no-drop') }; });

async function dragTo(page, s, pts) {
  const t = await waitStableRect(page, '#tSec');
  await page.mouse.move(t.cx, t.cy); await page.mouse.down();
  await page.mouse.move(t.cx + 6, t.cy - 6, { steps: 3 });
  const seen = [];
  for (const p of pts) { await page.mouse.move(p.x, p.y, { steps: 10 }); await frames2(page);
    seen.push({ at: p.what, dragging: await page.evaluate(() => !!document.querySelector('#canvas .dragging')), ...(await lab(page)) }); }
  await page.mouse.move(t.cx, t.cy, { steps: 6 }); await page.mouse.up(); await frames2(page); await settle(page);
  return seen;
}
const points = (page, s) => page.evaluate(({ cells, host }) => { const a = document.getElementById(cells[0]).getBoundingClientRect(), b = document.getElementById(cells[1]).getBoundingClientRect();
  const gap = { x: (a.right + b.left) / 2, y: (a.top + a.bottom) / 2 }, e = document.elementFromPoint(gap.x, gap.y);
  return { gapW: b.left - a.right, gapTop: e ? (e.id === host ? 'HOST' : cells.includes(e.id) ? 'CELL' : (e.id || String(e.className).split(' ')[0])) : 'none',
    gap: { ...gap, what: 'gap' }, cell: { x: b.left + b.width * 0.7, y: b.top + b.height * 0.7, what: 'cell1' } }; }, { cells: s.cells, host: s.host });

test('R1 [지킴] 끄는 중 칸 사이 열 틈 위 = «놓을 수 없음» 표지(.fg-no-drop) 보임', async ({ page }) => {
  const s = await scene(page);
  const p = await points(page, s);
  expect({ gapW: p.gapW >= 10, gapTop: p.gapTop }, `[전제] 열 틈 ${p.gapW}px · 틈 점 맨 위 = 그리드 호스트`).toEqual({ gapW: true, gapTop: 'HOST' });
  const seen = await dragTo(page, s, [p.cell, p.gap]);
  console.log('#153 R1', JSON.stringify(seen));
  expect(seen[1].dragging, '[전제] 틈 위에서 끄는 중(.dragging)').toBe(true);
  expect({ shown: seen[1].shown, text: seen[1].text, noDrop: seen[1].noDrop }, `R1 틈 위 표지(받음 ${JSON.stringify(seen[1])})`).toEqual({ shown: true, text: '놓을 수 없음', noDrop: true });
  expect(s.errs).toEqual([]);
});

test('K1 [대조] 끄는 중 칸 위 = 칸 표지 보임(.fg-no-drop 아님)', async ({ page }) => {
  const s = await scene(page);
  const p = await points(page, s);
  const seen = await dragTo(page, s, [p.cell]);
  console.log('#153 K1', JSON.stringify(seen));
  expect({ dragging: seen[0].dragging, shown: seen[0].shown, noDrop: seen[0].noDrop }, `K1 칸 위 표지(받음 ${JSON.stringify(seen[0])})`).toEqual({ dragging: true, shown: true, noDrop: false });
  expect(s.errs).toEqual([]);
});
