/* frame-grid-316-grown-row-shrink-f4 — #316 갈래 D · 내용으로 키운 행이 든 새 그리드를 아래 손잡이(.ss-resize-handle.s)로 줄이면 «끈 만큼» 줄어야 · 빨 먼저(f4 · 지디 판 · 탑 261215 · 앱 0)
 *   탐침(c6c0dde16 앱 · 줌 기본): 2×2(행 80px·80px) r0c0 에 8 줄 글 → r0 그려진 높이 307px(저장 80px) → 위로 60 화면px 끌기 = 그리드 3px 만 줆 · 저장 행 188px,72px
 *   차림 = 줌 100 · 행 200px·200px(끌기 60 이 최소 행 높이에 안 닿게) · r0c0 에 글 12 줄(행보다 커짐) · 창 1500 높이(그리드 다 + 아래 손잡이가 창 안 · 30 줄 판은 손잡이가 화면 밖/가림)
 *   R1 내용 키운 행 든 그리드 · s 손잡이 위로 60 화면px = 그리드 화면 높이 60(±2) 줆   ← 지금 빨
 *   RC [대조] 내용 안 키운 같은 그리드 · 같은 끌기 = 60(±2) 줆                        ← 지금 초
 * 잼: 그리드 호스트 getBoundingClientRect().height(화면 px · 끈 거리도 화면 px — 배율 상쇄) · 손잡이 = 누를 점이 그 손잡이(elementFromPoint) 전제.
 * 안 잰 것: 늘리기 · 위 손잡이(n) · 모서리 · ⌘Z · 행 따로 끌기(거터) · 실앱.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect, waitZoomSettled } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 = 관리자 입구
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const DY = 60, TOL = 2;

async function scene(page, grow) {
  await page.setViewportSize({ width: 1500, height: 1500 });   // 키운 행 든 그리드 전체 + 아래 손잡이가 창 안
  const errs = await bootApp(page);
  const host = await page.evaluate(async (grow) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    window.applyZoom?.(100);
    const id = window.addFrameGrid({ cols: 2, rows: [200, 200] });   // 줌 100 · 행 200 — 60px 끌기가 최소 행 높이에 안 걸리게(첫 판 줌 0.4 · 행 80 은 대조도 6px 만 줆)
    if (grow) { const k = [...document.getElementById(id).children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === 0 && +x.dataset.gc === 0);
      const b0 = new Set(document.querySelectorAll('.text-block')); window.deselectAll(); k.classList.add('selected'); window._activeFrame = k; window.addTextBlock('body');
      const t = [...document.querySelectorAll('.text-block')].find((e) => !b0.has(e)); t.querySelector('[class^="tb-"]').innerHTML = Array(12).fill('line').join('<br>'); }
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }); return id;
  }, grow);
  await waitZoomSettled(page, 100);
  await raf(page);
  return { errs, host };
}
const H = (page, host) => page.evaluate((h) => document.getElementById(h).getBoundingClientRect().height, host);
async function shrink(page, host) {
  await waitStableRect(page, `#${host}`);
  await page.evaluate((h) => { window.deselectAll(); const e = document.getElementById(h); e.classList.add('selected'); window._activeFrame = e; window.showFrameProperties(e); window.showFrameHandles(e); }, host);
  const s = await waitStableRect(page, '#ss-handles-overlay .ss-resize-handle.s');
  expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.matches('.ss-resize-handle.s'), [s.cx, s.cy]), '[전제] 누를 점 = 아래 손잡이(s)').toBe(true);
  const h0 = await H(page, host);
  await page.mouse.move(s.cx, s.cy); await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(s.cx, s.cy - DY * i / 10);
  await page.mouse.up(); await raf(page);
  return { h0, h1: await H(page, host) };
}

test('R1 #316 내용 키운 행 든 그리드 · 아래 손잡이 위로 60 = 60 줆', async ({ page }) => {
  const { errs, host } = await scene(page, true);
  const g = await page.evaluate((h) => { const k = [...document.getElementById(h).children].find((x) => x.dataset.gridCell === 'true' && +x.dataset.gr === 0 && +x.dataset.gc === 0);
    const rows = JSON.parse(document.getElementById(h).dataset.gridRows).map((r) => r.s); return { drawn: k.getBoundingClientRect().height, saved: rows[0] }; }, host);
  const z = await page.evaluate(() => { const sc = document.getElementById('canvas-scaler'); return sc ? parseFloat(sc.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || '1') : 1; });
  expect(g.drawn / z > parseFloat(g.saved) + 40, `[전제] r0 이 내용으로 커짐(그려진 ${Math.round(g.drawn / z)}px > 저장 ${g.saved} + 40)`).toBe(true);
  const r = await shrink(page, host);
  expect(Math.abs((r.h0 - r.h1) - DY) <= TOL, `#316 내용 키운 행 든 그리드 줄이기 — 끈 ${DY}px 인데 ${Math.round(r.h0 - r.h1)}px 줆(화면 ${Math.round(r.h0)} → ${Math.round(r.h1)})`).toBe(true);
  expect(errs, '화면 오류 0').toEqual([]);
});

test('RC [대조] 내용 안 키운 같은 그리드 · 아래 손잡이 위로 60 = 60 줆', async ({ page }) => {
  const { errs, host } = await scene(page, false);
  const r = await shrink(page, host);
  expect(Math.abs((r.h0 - r.h1) - DY) <= TOL, `[대조] 끈 ${DY}px 인데 ${Math.round(r.h0 - r.h1)}px 줆(화면 ${Math.round(r.h0)} → ${Math.round(r.h1)})`).toBe(true);
  expect(errs, '화면 오류 0').toEqual([]);
});
