/* ng-361k-cell-text-k-scale-red-b.dom.spec.js — #361 지킴 빨(f8 리뷰 ✘ · REVIEW-5f6e263b3-f8.md P1) · imac-탑-b-빨 · 앱 0 · 바탕 typo fix/0915-t361-typo 5f6e263b3
 *   까닭: 칸 안 글 고르면 _activeFrame = 칸(block-drag.js _restoreParentFrameSelected) → #361 새 줄 isFrameGridCell(_activeFrame) 이 K 를 가로채 textScaleToggle 에 못 닿음
 *   R1 새 그리드 칸 «안» 글 진짜 클릭 고름(편집 아님 [전제]) → K(합성 keydown) = 옛 글 스케일 모드 켬(_textScale) · 아이콘 창 0
 *   K1 [대조] 칸 «자체» 고른 채 K = 아이콘 창 1(#361 뜻)
 *   기대: 5f6e263b3 = R1 빨 · 앞 59dd9a1fd = R1 초 · 창 = openIconifyModal 대역(ng-361 꼴) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 만들기 = 관리자 입구

const f2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const keyK = (page) => page.evaluate(() => { const ev = new KeyboardEvent('keydown', { key: 'k', code: 'KeyK', bubbles: true, cancelable: true });
  (document.activeElement && document.activeElement !== document.body ? document.activeElement : document.body).dispatchEvent(ev); return ev.defaultPrevented; });   // 합성 keydown(진짜 키 0)
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc));
    cells.forEach((k, i) => { window.deselectAll(); window._activeFrame = k; window.addTextBlock('body', { content: '칸 글 ' + i }); });
    const t = cells[0].querySelector('.text-block'); t.id = 'tCell0';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, cells: cells.map((k) => k.id) };
  });
  await f2(page);
  await page.evaluate(() => { window.openIconifyModal = () => { window.__iconModal = (window.__iconModal || 0) + 1; }; });
  return { errs, ...s };
}
/* 글 스케일 모드 = 글 또는 그 자리 요소(posElOf)의 _textScale(text-scale-tool.js · dataset 아님) */
const state = (page, s) => page.evaluate((s) => { const t = document.getElementById('tCell0'), cell = document.getElementById(s.cells[0]);
  let scale = false; for (let e = t; e && e !== cell.parentElement; e = e.parentElement) if (e._textScale) scale = true;
  return { modal: window.__iconModal || 0, scale }; }, s);
const pre = (page, s) => page.evaluate((s) => { const t = document.getElementById('tCell0');
  return { sel: t.classList.contains('selected'), editing: t.classList.contains('editing') || !!t.querySelector('[contenteditable="true"]'), active: window._activeFrame?.id === s.cells[0], nSel: document.querySelectorAll('.text-block.selected').length }; }, s);

test('R1 ★새 그리드 칸 안 글 고른 채 K = 옛 글 스케일 모드 · 아이콘 창 0', async ({ page }) => {
  const s = await scene(page);
  /* 진짜 홑 클릭(그리드 → 칸 → 글 · 매번 점 다시 잼 · clickCount 1 = 더블클릭 아님) — 글 고를 때까지 ≤4 */
  for (let i = 0; i < 4 && !(await pre(page, s)).sel; i++) {
    const r = await waitStableRect(page, '#tCell0'); const x = r.left + r.width / 2, y = r.top + r.height / 2;
    /* 점 임자 = 글 · 또는 아직 안 들어간 그 칸/그리드(첫 클릭 전 칸 안 pointer 막힘 = 실앱과 같은 꼴 · 탑-b #374 ④ 판) */
    const own = await page.evaluate(({ x, y, cell, host }) => { const e = document.elementFromPoint(x, y); return { ok: !!e && (!!e.closest('#tCell0') || e.id === cell || e.id === host), who: e ? String(e.id || e.className).slice(0, 40) : null }; }, { x, y, cell: s.cells[0], host: s.host });
    console.log('#361k R1 click', i, JSON.stringify(own));
    expect(own.ok, `[전제] 누를 점 임자 = 칸 안 글 또는 그 칸·그리드(${own.who})`).toBe(true);
    await page.mouse.click(x, y); await f2(page);
  }
  const p = await pre(page, s); console.log('#361k R1 pre', JSON.stringify(p));
  expect({ sel: p.sel, editing: p.editing, nSel: p.nSel }, '[전제] 칸 안 글 하나 고름 · 편집 아님').toEqual({ sel: true, editing: false, nSel: 1 });
  const ate = await keyK(page); await f2(page);
  const st = await state(page, s); console.log('#361k R1', JSON.stringify({ ...st, ate, active: p.active }));
  expect(st, '★R1 칸 안 글 + K = 글 스케일 켬 · 아이콘 창 0(5f6e263b3 = 창 1 · 스케일 0)').toEqual({ modal: 0, scale: true });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 칸 자체 고른 채 K = 아이콘 창 1(#361 뜻)', async ({ page }) => {
  const s = await scene(page);
  const id = s.cells[0];
  /* 칸 고름 = 진짜 홑 클릭(첫 = 그리드 · 둘째 = 칸) · 글 아래 빈 자리 */
  for (let i = 0; i < 3 && !(await page.evaluate((id) => window._activeFrame?.id === id && document.getElementById(id).classList.contains('selected'), id)); i++) {
    const r = await waitStableRect(page, `[id="${id}"]`); const x = r.left + r.width / 2, y = r.top + r.height - 6;
    expect(await page.evaluate(({ x, y, id }) => { const e = document.elementFromPoint(x, y); return !!e && !e.closest('.text-block') && (!!e.closest(`[id="${id}"]`) || !!e.closest('[data-layout="grid"]')); }, { x, y, id }), '[전제] 누를 점 = 칸(또는 그 그리드) 빈 자리').toBe(true);
    await page.mouse.click(x, y); await f2(page);
  }
  expect(await page.evaluate((id) => ({ cell: document.getElementById(id).classList.contains('selected'), text: document.querySelectorAll('.text-block.selected').length }), id), '[전제] 칸 자체 고름 · 글 고름 0').toEqual({ cell: true, text: 0 });
  const ate = await keyK(page); await f2(page);
  const st = await state(page, s); console.log('#361k K1', JSON.stringify({ ...st, ate }));
  expect({ modal: st.modal, ate }, 'K1 칸 + K = 아이콘 창 · 키 먹음').toEqual({ modal: 1, ate: true });
  expect(s.errs).toEqual([]);
});
