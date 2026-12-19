/* ng-092-canvas-select-scrolls-layer-red-b.dom.spec.js — #92 NEWGRID-CANVAS-SELECT-SCROLLS-LAYER-01 · 192 앞 새 그리드 · imac-탑-b-빨 · 앱 0 · 바탕 ng e80467f8d
 *   원문: 캔버스에서 그리드 안 블럭을 고르면 레이어 패널이 그 줄로 스크롤
 *   장면: 앞 섹션에 글 40 개(레이어 줄 길게) · 뒤 섹션 = 새 그리드(칸 A 글 tA) · 레이어 패널 맨 위로 스크롤 [전제 tA 줄 안 보임]
 *   R1 캔버스 진짜 클릭(그리드 → 칸 → 글 · 점 임자 [전제]) tA 고름 = 레이어 패널 tA 줄이 패널 보이는 칸 안
 *   K1 [대조] 섹션 직속 글(그리드 밖) 고름 = 그 줄 보임
 *   ×1 아이맥(e80467f8d) = R1·K1 초 → 이미 고쳐짐 = 지킴(ⓐ)
 *   «이미 고쳐짐?» = 바탕 ×1 초면 지킴(ⓐ) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { scene, pickCell, frames2, settle } = require('./_ng-clip-scene.js');

async function longScene(page) {
  const s = await scene(page);
  await page.evaluate(async (sec) => {
    const c = document.getElementById('canvas'), gs = document.getElementById(sec);
    window.deselectAll(); window.selectSection(gs); await window.addSection();
    const ns = [...c.querySelectorAll('.section-block')].find((x) => x !== gs); c.insertBefore(ns, gs);   // 긴 섹션을 앞에
    for (let i = 0; i < 40; i++) { window.deselectAll(); window.selectSection(ns); window._activeFrame = null; window.addTextBlock('body', { content: `줄 ${i}` }); }
    [...ns.querySelectorAll('.text-block')].pop().id = 'tLong';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel();
    document.getElementById('layer-panel-body').scrollTop = 0; gs.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, s.sec);
  await settle(page);
  return s;
}
/* 줄(id 블럭의 _layerItem)이 레이어 패널 스크롤 칸 안에 보이나 */
const rowVisible = (page, id) => page.evaluate((id) => { const row = document.getElementById(id)?._layerItem; const panel = document.getElementById('layer-panel-body'); if (!row || !panel) return null;
  let sc = row.parentElement; while (sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
  const a = row.getBoundingClientRect(), b = (sc || panel).getBoundingClientRect(); return { vis: a.bottom > b.top + 2 && a.top < b.bottom - 2, scrollTop: sc?.scrollTop ?? null }; }, id);
async function clickBlock(page, id) {
  const pt = await page.evaluate((id) => { const t = document.getElementById(id); const r = t.getBoundingClientRect(); const x = r.left + Math.min(20, r.width / 3), y = r.top + r.height / 2; const e = document.elementFromPoint(x, y); return { x, y, own: !!e && (e === t || t.contains(e)), at: e ? (e.id || String(e.className).slice(0, 30)) : null }; }, id);
  expect(pt.own, `[전제] 누를 점 임자 = ${id}(지금 ${pt.at})`).toBe(true);
  for (let i = 0; i < 3 && !(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id)); i++) { await page.mouse.click(pt.x, pt.y); await frames2(page); }
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), `[전제] ${id} 고름`).toBe(true);
  await settle(page);
}
test('R1 ★캔버스에서 그리드 안 글(tA) 고름 = 레이어 패널이 그 줄로 스크롤(보임)', async ({ page }) => {
  const s = await longScene(page);
  const v0 = await rowVisible(page, 'tA'); expect(v0?.vis, `[전제] 고르기 전 tA 줄 안 보임(${JSON.stringify(v0)})`).toBe(false);
  await pickCell(page, s, 0); await clickBlock(page, 'tA');
  const v1 = await rowVisible(page, 'tA'); console.log('#92 R1', JSON.stringify({ v0, v1 }));
  expect(v1?.vis, '★R1 tA 줄 보임').toBe(true);
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 섹션 직속 글(그리드 밖 tSec) 고름 = 그 줄 보임', async ({ page }) => {
  const s = await longScene(page);
  await page.evaluate(() => { document.getElementById('layer-panel-body').scrollTop = 0; document.getElementById('tSec').scrollIntoView({ block: 'center', behavior: 'instant' }); }); await settle(page);
  const v0 = await rowVisible(page, 'tSec'); expect(v0?.vis, `[전제] 고르기 전 tSec 줄 안 보임(${JSON.stringify(v0)})`).toBe(false);
  await clickBlock(page, 'tSec');
  const v1 = await rowVisible(page, 'tSec'); console.log('#92 K1', JSON.stringify({ v0, v1 }));
  expect(v1?.vis, 'K1').toBe(true);
  expect(s.errs).toEqual([]);
});
