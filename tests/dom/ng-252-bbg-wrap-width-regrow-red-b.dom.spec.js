/* ng-252-bbg-wrap-width-regrow-red-b.dom.spec.js — B#252 덧 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 ng de1b66df8 · 근거 인텔 hub-in/mikasa3/252-122-143(z3 · 실앱 ng 589e0c213)
 *   원문(미카사3 ❌ 덧): 블럭 배경 «바깥 틀»(data-grid-bbg) 자체를 se 모서리로 −200 → 넘겨 폄 = 틀 716 에서 멈춤(처음 776 = calc(100% + 60px) 풀블리드 안 돌아옴 · 그리드 656)
 *   (호스트 손잡이 길은 고친 길 = ng-252-bbg-width-restore-red-b 몫 · 이 파일 = 바깥 틀 손잡이만)
 *   R1 바깥 틀 se 손잡이 진짜 끌기 −200 → +350(처음 폭 넘겨 폄) = 틀 폭 처음으로 돌아옴(716 걸림 0)
 *   K1 [대조] 줄이기만(−200) = 틀 폭 처음 −200(옛 그대로)
 *   고정 대기 0 · 고름 = 패널·손잡이 문(캔버스 누름 고름 길 = 이 줄 뜻 밖 · 252 R2 pickDeep 꼴) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const D = 200;
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.selectSection([...c.querySelectorAll('.section-block')].pop()); window._activeFrame = null;
    window.__gHost = document.getElementById(window.addFrameGrid({ cols: 2, rows: 2 })); window.deselectAll(); });
  const on = await page.evaluate(() => !!window.frameGridBlockBg(window.__gHost) && window.__gHost.parentElement?.dataset.gridBbg === '1');
  expect(on, '[전제] 블럭 배경 켬 = 바깥 틀(data-grid-bbg)').toBe(true);
  await page.evaluate(() => { window.__W = window.__gHost.parentElement; window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; });
  await raf(page);
  return errs;
}
async function pickWrap(page) {
  await page.evaluate(() => { const w = window.__W; window.deselectAll(); w.classList.add('selected'); window._activeFrame = w; window.showFrameProperties(w); window.showFrameHandles?.(w); w.scrollIntoView({ block: 'center' }); });
  await raf(page);
  expect(await page.evaluate(() => window.__W.classList.contains('selected') && !!document.querySelector('#ss-handles-overlay .ss-resize-handle.se')), '[전제] 바깥 틀 고름 · se 손잡이').toBe(true);
}
const snap = (page) => page.evaluate(() => { const w = window.__W, h = window.__gHost; return { wrapW: Math.round(w.getBoundingClientRect().width), hostW: Math.round(h.getBoundingClientRect().width), wrapStyleW: w.style.width, wrapFB: w.dataset.fullBleed ?? null }; });
async function dragSE(page, dx) {
  const p = await page.evaluate(() => { const e = document.querySelector('#ss-handles-overlay .ss-resize-handle.se'); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  expect(p, '[전제] se 손잡이 보임').toBeTruthy();
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + dx / 2, p.y, { steps: 6 }); await page.mouse.move(p.x + dx, p.y, { steps: 6 }); await raf(page); await page.mouse.up(); await raf(page);
}
async function steady(page) { let _w = -1;
  await expect.poll(async () => { const w = (await snap(page)).wrapW, ok = w === _w && w >= 500; _w = w; return ok; }, { message: '[전제] 틀 폭 굳음(≥500 · 두 번 같음)', timeout: 6000, intervals: [100] }).toBe(true); }

test('R1 ★바깥 틀 se 손잡이 −200 → +350(넘겨 폄) = 틀 폭 처음으로(716 걸림 0)', async ({ page }) => {
  const errs = await scene(page); await pickWrap(page); await steady(page);
  const s0 = await snap(page);
  await dragSE(page, -D); const s1 = await snap(page);
  expect(s1.wrapW, `[전제] 줄임 먹음(${s0.wrapW} → ${s1.wrapW})`).toBe(s0.wrapW - D);
  await pickWrap(page); await dragSE(page, +350); const s2 = await snap(page);
  console.log('#252w R1', JSON.stringify({ s0, s1, s2 }));
  expect(s2.wrapW, `★R1 넘겨 편 뒤 틀 폭 = 처음 ${s0.wrapW}(지금 ${s2.wrapW})`).toBe(s0.wrapW);
  expect(errs).toEqual([]);
});
test('K1 [대조] 바깥 틀 se 손잡이 −200 만 = 처음 −200', async ({ page }) => {
  const errs = await scene(page); await pickWrap(page); await steady(page);
  const s0 = await snap(page); await dragSE(page, -D); const s1 = await snap(page);
  console.log('#252w K1', JSON.stringify({ s0, s1 }));
  expect(s1.wrapW, 'K1').toBe(s0.wrapW - D);
  expect(errs).toEqual([]);
});
