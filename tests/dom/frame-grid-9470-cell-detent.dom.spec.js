/* frame-grid-9470-cell-detent.dom.spec.js — 현빈 13135 = 96 (가) · 94 칸 자석과 같은 문(한 모듈) · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   칸 안 블럭 늘리기 중 칸 테두리 닿으면 «턱»(잠깐 멈춤) → 더 끌면 넘어감 · 넘어간 동안 칸 넘침 표시(가이드 · smart-guides 꼴) · 프레임 블럭도 같은 턱 · ⌥ = 턱 끔
 *   저장 = 놓은 값 그대로(턱은 끄는 동안만)
 *   D1 턱: 에셋 se 손잡이를 칸 안쪽 오른 테두리 «넘어» 화면 4px 까지 끄는 동안 = 블럭 오른 변이 테두리에 멈춤(±1)
 *   D2(13194 로 바뀜) 화면 30px 넘어 끌어도 = 칸 끝에서 멈춤 · 넘음 0 · 넘침 표시 0 · 놓은 뒤 저장 px = 그려진 너비 · 칸 안
 *   D3(지디 판정) ⌥: 테두리 4px 안쪽 = 안 붙음 · 30px 넘어 = 칸 끝 넘지 않음(⌥ = 붙음만 끔 · 막힘 그대로)
 *   D4 프레임: 일반 프레임 안 에셋 · 같은 D1(프레임 안쪽 오른 테두리에서 멈춤)
 *   ⚠옮기기(이동) 턱은 안 잼 — 칸 안 이동은 HTML5 끌기라 끄는 동안 블럭이 안 움직임(놓을 때만) · 잴 길 정해지면 덧
 *   준비(evaluate) · 고름 = 진짜 클릭 두 번(칸 9470 ① · 프레임 97 — B안 뒤집음) · 손잡이 = page.mouse 진짜 끌기 · ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, { frame = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ frame }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    let box;
    if (frame) { window.addFrameBlock(); box = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].pop(); window.updateFrameBlock(box.id, { width: 600, height: 400 }); }
    else { const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 16 }); box = [...document.getElementById(id).children].filter((k) => window.isFrameGridCell(k))[0];
      window.deselectAll(); window.selectSection(sec); window._activeFrame = [...document.getElementById(id).children].filter((k) => window.isFrameGridCell(k))[1];
      const s0 = new Set(c.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle'); [...c.querySelectorAll('.shape-block')].find((e) => !s0.has(e)).style.height = '360px';
      { const hh = document.getElementById(id); hh.dataset.gridRows = JSON.stringify([{ s: '360px' }]); window.applyFrameGrid(hh); } }
    window.deselectAll(); window.selectSection(sec); window._activeFrame = box; const b0 = new Set(c.querySelectorAll('.asset-block')); window.addAssetBlock(null);
    const a = [...c.querySelectorAll('.asset-block')].find((e) => !b0.has(e)); a.id = 'aX'; a.style.width = '150px'; a.style.height = '100px'; a.style.marginLeft = ''; a.style.marginRight = '';
    a.dataset.align = 'left'; a.style.alignSelf = 'flex-start';   // 왼 고정 = 오른 변 = 손 1:1(고르면 prop-asset.js:54 가 빈 data-align 을 center 로 덮음 · 네갭 인텔 D3 · 지디 ⓑ)
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); window.pushHistory?.();
    box.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { box: box.id, inFrame: !!a.closest('.frame-block:not([data-grid-cell])') && frame };
  }, { frame });
  await settle(page);
  return { errs, ...ids };
}
const geo = (page, s) => page.evaluate(({ box }) => { const k = document.getElementById(box), cs = getComputedStyle(k), r = k.getBoundingClientRect(), sc = r.width / k.offsetWidth;
  const e = document.getElementById('aX'), b = e.getBoundingClientRect();
  return { ir: r.right - parseFloat(cs.paddingRight) * sc, br: b.right, w: b.width, sw: e.style.width, guide: document.querySelectorAll('.smart-guide').length }; }, s);
async function pick(page, frame) {
  const r = await waitStableRect(page, '#aX');
  await page.mouse.click(r.cx, r.cy); await frames2(page); await page.mouse.click(r.cx, r.cy);   // 칸 = 9470 ① · 프레임 = 97(첫 = 프레임 · 둘째 = 자식 · B안 뒤집음)
  await frames2(page);
  expect(await page.evaluate(() => document.getElementById('aX').classList.contains('selected')), `[전제] 에셋 고름(진짜 클릭 두 번 · ${frame ? '프레임 97' : '칸 9470 ①'})`).toBe(true);
}
/* se 손잡이를 «블럭 오른 변이 테두리 + over 화면 px» 가 될 만큼 끌고 누른 채 잼 → 놓음 */
async function pull(page, s, over, { alt = false } = {}) {
  const g = await geo(page, s), h = await waitStableRect(page, '#ss-handles-overlay .asset-overlay-handle.se'), dx = g.ir + over - g.br;
  expect(dx > 20, `[전제] 끌 거리 충분(${dx.toFixed(0)}px · 블럭 오른 변이 테두리 안쪽에서 시작)`).toBe(true);
  if (alt) await page.keyboard.down('Alt');
  await page.mouse.move(h.cx, h.cy); await page.mouse.down(); await page.mouse.move(h.cx + dx / 2, h.cy, { steps: 6 }); await page.mouse.move(h.cx + dx, h.cy, { steps: 10 }); await frames2(page);
  const held = await geo(page, s);
  await page.mouse.up(); if (alt) await page.keyboard.up('Alt'); await frames2(page);
  return { held, after: await geo(page, s) };
}

test('D1 칸 — 오른 테두리 넘어 화면 4px 까지 끄는 동안 = 오른 변이 테두리에 멈춤(턱)', async ({ page }) => {
  const s = await scene(page); await pick(page, false);
  const { held } = await pull(page, s, 4);
  expect(Math.abs(held.br - held.ir) <= 1, `D1 끄는 동안 오른 변 ${held.br.toFixed(1)} · 테두리 ${held.ir.toFixed(1)}`).toBe(true);
  expect(s.errs).toEqual([]);
});
/* D2 기대 바뀜(현빈 13194 «칸 밖으로 나갈 일은 거의 없긴 해» · 지디 96 정리 · 대성 261208): 13135 (가) «더 끌면 넘어감 + 넘침 표시» 거둠 → 칸 끝에서 멈추는 자석까지만 · 더 끌어도 칸 밖 0 · 넘침 표시 0 */
test('D2 칸 — 30px 넘어 끌어도 칸 끝에서 멈춤 · 넘음 0 · 넘침 표시 0 · 놓은 뒤 저장 px = 그려진 너비(근거 13194)', async ({ page }) => {
  const s = await scene(page); await pick(page, false);
  const { held, after } = await pull(page, s, 30);
  expect({ stop: held.br - held.ir <= 1, overflowMark: await page.evaluate(() => document.querySelectorAll('.fg-overflow, [data-fg-overflow], .smart-guide.overflow').length) }, `D2 끄는 동안 테두리 넘음 ${(held.br - held.ir).toFixed(1)}px`).toEqual({ stop: true, overflowMark: 0 });
  expect({ px: /^\d+(\.\d+)?px$/.test(after.sw), same: Math.abs(parseFloat(after.sw) - after.w) <= 1, inside: after.br - after.ir <= 1 }, `D2 놓은 뒤 저장 ${after.sw} · 그려진 ${after.w.toFixed(1)}`).toEqual({ px: true, same: true, inside: true });
  expect(s.errs).toEqual([]);
});
/* D3 기대 바뀜(지디 D3 판정 · 근거 «13194 · ⌥ 는 붙음만 끔 · Figma ⌥ 스냅 끔 꼴»): ⌥ = 자석 붙는 힘만 끔 · 칸 끝 막힘은 그대로 */
test('D3 칸 — ⌥ 누른 채 테두리 4px 안쪽 = 안 붙음(≈ 테두리 − 4) · ⌥ 누른 채 30px 넘어 = 칸 끝 넘지 않음', async ({ page }) => {
  const s = await scene(page); await pick(page, false);
  const a = await pull(page, s, -4, { alt: true });
  expect(Math.abs(a.held.br - (a.held.ir - 4)) <= 1.5, `D3 ⌥ 4px 안쪽 오른 변 ${a.held.br.toFixed(1)} · 테두리−4 ${(a.held.ir - 4).toFixed(1)}(붙으면 빨강)`).toBe(true);
  const b = await pull(page, s, 30, { alt: true });
  expect(b.held.br - b.held.ir <= 1, `D3 ⌥ 30px 넘어 오른 변 ${b.held.br.toFixed(1)} · 테두리 ${b.held.ir.toFixed(1)}(넘으면 빨강)`).toBe(true);
  expect(s.errs).toEqual([]);
});
test('D4 프레임 — 일반 프레임 안 에셋도 같은 턱(프레임 안쪽 오른 테두리에서 멈춤)', async ({ page }) => {
  const s = await scene(page, { frame: true });
  expect(s.inFrame, '[전제] 에셋 = 일반 프레임 안').toBe(true);
  await pick(page, true);
  const { held } = await pull(page, s, 4);
  expect(Math.abs(held.br - held.ir) <= 1, `D4 끄는 동안 오른 변 ${held.br.toFixed(1)} · 프레임 테두리 ${held.ir.toFixed(1)}`).toBe(true);
  expect(s.errs).toEqual([]);
});
