/* ng-202-align-overlap-red-b.dom.spec.js — #202 T1-15360-5-5 새 그리드 Layout Alignment 겹침(Position inner ↔ Layout six) · imac-탑-b-빨 · 앱 0
 *   뜻(COMP-T1-TRIAGE 5-5): 그리드 호스트 Design = 자식 정렬 줄 «한 곳»(Position 정렬 줄 · 나/자식 토글) · Layout 절 여섯 단추 줄 = 안 보임
 *   ★ng c0fad2d36 = 재현 0(빨 0) — cf09badea(0.9.14.1 «프레임 빈 Layout 조각 안 냄 · 숨은 정렬 단추 = Padding 조각 끝 hidden») 가 이미 걷음 → 이 파일 = 지킴(초)
 *   셋 자리: 새 그리드 호스트 · 새 그리드 칸 · 28 프레임(대조) — 보이는 [data-float-align-row] 줄 = 1 · #ss-align-group 있음(배선 자리) · 안 보임 · 보이는 Layout 절 0 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function openNg(page, cell) {   // t1-15366-own-f4 openNg 꼴 — 호스트 가장자리 누름 = 호스트 · 그 뒤 칸 가운데 누름 = 칸
  await page.setViewportSize({ width: 1600, height: 1100 });
  await bootApp(page);
  await page.evaluate(async () => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.deselectAll?.(); await window.addSection();
    window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop()); window._activeFrame = null;
    window.__gHost = document.getElementById(window.addFrameGrid({ cols: 2, rows: 2 })); });
  await page.waitForFunction(() => !!window.__gHost, null, { timeout: 15000 });
  await page.evaluate(() => { const h = window.__gHost; h.scrollIntoView({ block: 'center' }); const b = h.getBoundingClientRect(), t = document.elementFromPoint(b.left + 3, b.top + 3) || h;
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + 3, clientY: b.top + 3 };
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((k) => t.dispatchEvent(new (k.startsWith('pointer') ? PointerEvent : MouseEvent)(k, o))); });
  await expect.poll(() => page.evaluate(() => window.__gHost.classList.contains('selected')), { message: '[전제] 새 그리드 호스트 고름', timeout: 6000 }).toBe(true);
  if (cell) {
    await page.evaluate(() => { const c = [...window.__gHost.children].find((k) => k.dataset.gridCell === 'true'); window.__gCell = c; const b = c.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
      const t = document.elementFromPoint(x, y) || c, o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: x, clientY: y };
      ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((k) => t.dispatchEvent(new (k.startsWith('pointer') ? PointerEvent : MouseEvent)(k, o))); });
    await expect.poll(() => page.evaluate(() => document.querySelector('#panel-right .prop-block-id[data-copy-id]')?.getAttribute('data-copy-id') === window.__gCell.id), { message: '[전제] 칸 패널', timeout: 6000 }).toBe(true);
  }
}
const read = (page) => page.evaluate(() => { const vis = (e) => !!e.getClientRects().length, P = document.getElementById('panel-right'), g = P.querySelector('#ss-align-group');
  return { rows: [...P.querySelectorAll('[data-float-align-row]')].filter(vis).map((r) => r.dataset.floatAlignRow + '@' + (r.closest('.prop-section[data-sec]')?.dataset.sec || '?')),
    layoutVis: [...P.querySelectorAll('.prop-section[data-sec="layout"]')].filter(vis).length, sixAttached: !!g, sixVis: !!g && vis(g) }; });

for (const [name, open, row] of [
  ['새 그리드 호스트', (p) => openNg(p, false), 'flow@position'],
  ['새 그리드 칸', (p) => openNg(p, true), 'child@position'],
  ['[대조] 28 프레임', (p) => openBlock(p, 'addFrameBlock()', 'frame-block'), 'flow@position'],
]) {
  test(`5-5 ${name} Design — 자식 정렬 줄 한 곳(Position) · Layout 여섯 줄 안 보임`, async ({ page }) => {
    await open(page); await rpTab(page, 'design'); await raf(page);
    const r = await read(page);
    console.log('#202', name, JSON.stringify(r));
    expect(r.sixAttached, `[전제] ${name} 정렬 단추 자리(#ss-align-group · 자식 줄이 누르는 곳) 있음`).toBe(true);
    expect(r.rows, `★${name} 보이는 정렬 줄 = Position 하나`).toEqual([row]);
    expect({ sixVis: r.sixVis, layoutVis: r.layoutVis }, `★${name} Layout 여섯 줄·Layout 절 안 보임`).toEqual({ sixVis: false, layoutVis: 0 });
  });
}
