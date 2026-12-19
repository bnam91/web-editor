/* ng-174-longedit-multisel-count-red-b.dom.spec.js — #174 NEWGRID-LONGEDIT-MULTISEL-COUNT4-01 · 192 앞 새 그리드 · imac-탑-b-빨 · 앱 0 · 바탕 ng e80467f8d
 *   원문: 오래 만진 그리드에서 칸 안 글 고른 뒤 레이어 ⌘클릭 둘 = «4개 선택됨»(깨끗한 그리드면 3)
 *   «오래 만짐» 장면(짐작 · 원문 길 모름): 칸마다 진짜 클릭 고름 돌기 ×2 · 합치기 → ⌘Z → ⌘⇧Z → ⌘Z(앱 undo/redo 함수) · 칸 B 글 넣고 지움
 *   R1 오래 만진 뒤 칸 A 글(tA) 진짜 클릭 고름 → 레이어 tB·tSec 줄 ⌘클릭 = 패널 «3개 선택됨» · 고른 것 = 셋
 *   K1 [대조] 깨끗한 그리드 같은 꼴 = 3
 *   ×1 아이맥(e80467f8d) = R1·K1 초 → 이미 고쳐짐 = 지킴(ⓐ) · ★«오래 만짐» 길은 짐작 — 원문 길로 재현 0 일 수 있음
 *   «이미 고쳐짐?» = 바탕 ×1 초면 지킴(ⓐ) · 진짜 ⌘C/V/X/D 0 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { scene, pickCell, pickHost, frames2, settle } = require('./_ng-clip-scene.js');

async function longEdit(page, s) {
  for (let round = 0; round < 2; round++) for (const k of [0, 1, 2, 3]) {
    await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await settle(page); await pickCell(page, s, k); }
  await page.evaluate((host) => { const h = document.getElementById(host); window.frameGridMerge(h, 0, 0, 0, 1); window.pushHistory?.(); }, s.host); await frames2(page);
  await page.evaluate(() => window.undo()); await frames2(page); await page.evaluate(() => window.redo()); await frames2(page); await page.evaluate(() => window.undo()); await frames2(page);
  await page.evaluate((cells) => { const k = document.getElementById(cells[1]); window.deselectAll(); window._activeFrame = k; window.addTextBlock('body', { content: '잠깐 글' }); const t = [...k.querySelectorAll('.text-block')].pop(); t.remove(); window.pushHistory?.(); window.rebindAll({ preserveHistory: true }); window.buildLayerPanel(); }, s.cells); await frames2(page);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; }); await settle(page);
  expect(await page.evaluate((host) => window.readFrameGrid(document.getElementById(host)).cells.length, s.host), '[전제] 오래 만진 뒤 칸 넷(합치기 되돌림)').toBe(4);
}
async function selectThree(page, s) {
  await pickCell(page, s, 0);
  const pt = await page.evaluate(() => { const t = document.getElementById('tA'); const r = t.getBoundingClientRect(); const x = r.left + Math.min(20, r.width / 3), y = r.top + r.height / 2; const e = document.elementFromPoint(x, y); return { x, y, own: !!e && (e === t || t.contains(e)) }; });
  expect(pt.own, '[전제] 누를 점 임자 = tA').toBe(true);
  for (let i = 0; i < 3 && !(await page.evaluate(() => document.getElementById('tA').classList.contains('selected'))); i++) { await page.mouse.click(pt.x, pt.y); await frames2(page); }
  expect(await page.evaluate(() => document.getElementById('tA').classList.contains('selected')), '[전제] tA 고름').toBe(true);
  await page.evaluate(() => window.buildLayerPanel?.()); await frames2(page);
  for (const id of ['tB', 'tSec']) {
    const row = await page.evaluate((id) => { const r = document.getElementById(id)?._layerItem; if (!r) return null; r.scrollIntoView({ block: 'center' }); const b = r.getBoundingClientRect(); const x = b.left + b.width / 2, y = b.top + b.height / 2; const e = document.elementFromPoint(x, y); return { x, y, own: !!e && (e === r || r.contains(e)) }; }, id);
    expect(row?.own, `[전제] 레이어 ${id} 줄 누를 점 임자`).toBe(true);
    await page.keyboard.down('Meta'); await page.mouse.click(row.x, row.y); await page.keyboard.up('Meta'); await frames2(page);
  }
  await frames2(page);
  return page.evaluate(() => { const m = (document.getElementById('panel-right')?.textContent || '').match(/(\d+)\s*개 선택됨/);
    const sel = [...document.querySelectorAll('#canvas .selected:not(.section-block)')]; const leaves = sel.filter((e) => !sel.some((o) => o !== e && e.contains(o)));
    return { panel: m ? +m[1] : null, leaves: leaves.map((e) => e.id || String(e.className).slice(0, 20)) }; });
}
test('R1 ★오래 만진 그리드 · 칸 글 고른 뒤 레이어 ⌘클릭 둘 = «3개 선택됨»', async ({ page }) => {
  const s = await scene(page); await longEdit(page, s);
  const r = await selectThree(page, s); console.log('#174 R1', JSON.stringify(r));
  expect(r.panel, `★R1 패널 셈(고른 잎 ${JSON.stringify(r.leaves)})`).toBe(3);
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 깨끗한 그리드 같은 꼴 = 3', async ({ page }) => {
  const s = await scene(page);
  const r = await selectThree(page, s); console.log('#174 K1', JSON.stringify(r));
  expect(r.panel, `K1(${JSON.stringify(r.leaves)})`).toBe(3);
  expect(s.errs).toEqual([]);
});
