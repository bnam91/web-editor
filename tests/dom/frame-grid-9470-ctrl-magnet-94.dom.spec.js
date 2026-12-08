/* frame-grid-9470-ctrl-magnet-94.dom.spec.js — 94 ⌃ = 칸 자석 끔(지디 판정 · 미카사 Figma 실측) · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   지금: smart-guides.js cellMagnet.over/resizeSnap 은 ⌥(altKey)만 끔 · ⌃ 갈래 0
 *   ⌃ 누르는 때 = 끌기·늘리기 «시작 뒤 도중»에 keyboard.down(Control)(네갭 근거: 맥 ⌃+누르기 = 우클릭 contextmenu 라 끌기가 안 섬 · Figma 같은 꼴) · 놓은 뒤 up
 *   차림 = frame-grid-9470-cell-magnet-resize 꼴(2열 · 행 360 · 칸 A 에셋 aX 150×100 가운데 · 칸 B 사각형 360) · 고름 = 진짜 클릭 두 번
 *   K1  에셋 이동(HTML5 진짜 끌기) 도중 ⌃ → 칸 왼 테두리 화면 2px 안에 놓기 = 자석 0(align-self 그대로 center · 놓기 전 가이드 선 0)
 *   K2  [지킴] ⌃ 없이 같은 끌기 = 붙음(align-self flex-start · 선 있음)
 *   K3  [지킴] ⌥ 누른 채 고른 에셋 끌기 = 복제 그대로(에셋 +1 · 원본 남음 · t13D-03)
 *   K4  늘리기(se 손잡이) 도중 ⌃ → 오른 변을 칸 가운데 세로 선 화면 5px 모자라게 = 안 붙음(차이 > 2 · 선 0)
 *   K4b [지킴] ⌃ 없이 같은 늘리기 = 붙음(차이 ≤ 1)
 * ⛔고정 대기 0 · 인텔 = 문법만(대성 판) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const kind = (v) => (['flex-start', 'start'].includes(v) ? 'start' : ['flex-end', 'end'].includes(v) ? 'end' : v === 'center' ? 'center' : `?${v || ''}`);

async function scene(page, { align = 'center' } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ align }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 16 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    window.deselectAll(); window.selectSection(sec); window._activeFrame = cells[0]; const b0 = new Set(c.querySelectorAll('.asset-block')); window.addAssetBlock(null);
    const a = [...c.querySelectorAll('.asset-block')].find((e) => !b0.has(e)); a.id = 'aX'; a.style.width = '150px'; a.style.height = '100px'; a.style.marginLeft = ''; a.style.marginRight = '';
    a.dataset.align = align; a.style.alignSelf = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = cells[1]; const s0 = new Set(c.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle'); [...c.querySelectorAll('.shape-block')].find((e) => !s0.has(e)).style.height = '360px';
    h.dataset.gridRows = JSON.stringify([{ s: '360px' }]); window.applyFrameGrid(h);
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); window.pushHistory?.();
    document.getElementById('aX').scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    return { host: id, a: cells[0].id };
  }, { align });
  await settle(page);
  return { errs, ...ids };
}
const geo = (page, s) => page.evaluate(({ a }) => { const k = document.getElementById(a), cs = getComputedStyle(k), r = k.getBoundingClientRect(), sc = r.width / k.offsetWidth;
  const inner = { l: r.left + parseFloat(cs.paddingLeft) * sc, r: r.right - parseFloat(cs.paddingRight) * sc, t: r.top + parseFloat(cs.paddingTop) * sc, b: r.bottom - parseFloat(cs.paddingBottom) * sc };
  const e = document.getElementById('aX'), b = e.getBoundingClientRect();
  return { inner, cx: (inner.l + inner.r) / 2, blk: { l: b.left, r: b.right, t: b.top, b: b.bottom }, st: { w: e.style.width, as: e.style.alignSelf || '' } }; }, s);
const guides = (page) => page.evaluate(() => document.querySelectorAll('.smart-guide').length);
async function pick(page) {
  const r = await waitStableRect(page, '#aX');
  await page.mouse.click(r.cx, r.cy); await frames2(page); await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate(() => document.getElementById('aX').classList.contains('selected')), '[전제] 진짜 클릭 둘째 = 에셋 고름').toBe(true);
  return r;
}
/* 에셋 이동(HTML5) — 왼 변을 칸 왼 테두리 + 2px 에 놓음 · ctrl = 끌기 시작 뒤 도중에 ⌃ down(놓은 뒤 up) · 놓기 전 선 수 */
async function moveNearLeft(page, s, { ctrl = false } = {}) {
  const r = await pick(page);
  const g = await geo(page, s);
  expect(g.blk.l - g.inner.l > 8, '[전제] 끌기 전 에셋 왼 변이 칸 왼 테두리에서 멂').toBe(true);
  const tx = r.cx + (g.inner.l + 2 - g.blk.l), ty = r.cy;
  await page.mouse.move(r.cx, r.cy); await page.mouse.down(); await page.mouse.move(r.cx + 6, r.cy + 6, { steps: 3 });
  if (ctrl) await page.keyboard.down('Control');
  await page.mouse.move(tx, ty, { steps: 14 }); await frames2(page); await page.mouse.move(tx, ty + 0.5); await frames2(page);
  const guide = await guides(page);
  await page.mouse.up(); if (ctrl) await page.keyboard.up('Control');
  await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
  return { g0: g, guide, g2: await geo(page, s) };
}
/* se 손잡이 늘리기 — 오른 변을 칸 가운데 세로 선 − 5px 로 · ctrl = 끌기 도중 ⌃ */
async function resizeNearMid(page, s, { ctrl = false } = {}) {
  await pick(page);
  const g = await geo(page, s);
  expect(Math.abs(g.blk.r - g.cx) > 8, `[전제] 늘리기 전 오른 변이 가운데 선에서 멂(${(g.blk.r - g.cx).toFixed(0)}px)`).toBe(true);
  const h = await waitStableRect(page, '#ss-handles-overlay .asset-overlay-handle.se');
  const dx = g.cx - 5 - g.blk.r;
  await page.mouse.move(h.cx, h.cy); await page.mouse.down(); await page.mouse.move(h.cx + dx / 2, h.cy, { steps: 5 });
  if (ctrl) await page.keyboard.down('Control');
  await page.mouse.move(h.cx + dx, h.cy, { steps: 10 }); await page.mouse.move(h.cx + dx, h.cy + 0.5); await frames2(page);
  const guide = await guides(page);
  await page.mouse.up(); if (ctrl) await page.keyboard.up('Control'); await frames2(page);
  const g2 = await geo(page, s);
  return { guide, gap: Math.abs(g2.blk.r - g2.cx) };
}

test('K1 에셋 이동 도중 ⌃ → 칸 왼 테두리 2px 안에 놓기 = 자석 0(align-self 그대로 · 가이드 선 0)', async ({ page }) => {
  const s = await scene(page);
  const { g0, guide, g2 } = await moveNearLeft(page, s, { ctrl: true });
  expect({ as: kind(g2.st.as), guide }, `K1 받음 align-self ${g2.st.as} · 선 ${guide}`).toEqual({ as: kind(g0.st.as), guide: 0 });
  expect(s.errs).toEqual([]);
});
test('K2 [지킴] ⌃ 없이 같은 끌기 = 붙음(align-self flex-start · 선 있음)', async ({ page }) => {
  const s = await scene(page);
  const { guide, g2 } = await moveNearLeft(page, s);
  expect({ as: kind(g2.st.as), guide: guide > 0 }, `K2 받음 align-self ${g2.st.as} · 선 ${guide}`).toEqual({ as: 'start', guide: true });
  expect(s.errs).toEqual([]);
});
test('K3 [지킴] ⌥ 누른 채 고른 에셋 끌기 = 복제 그대로(에셋 +1 · 원본 남음)', async ({ page }) => {
  const s = await scene(page);
  const r = await pick(page);
  const n0 = await page.evaluate(() => document.querySelectorAll('#canvas .asset-block').length);
  await page.keyboard.down('Alt');
  await page.mouse.move(r.cx, r.cy); await page.mouse.down(); await page.mouse.move(r.cx + 6, r.cy + 6, { steps: 3 }); await page.mouse.move(r.cx + 30, r.cy + 40, { steps: 10 }); await frames2(page);
  await page.mouse.up(); await page.keyboard.up('Alt');
  await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
  expect(await page.evaluate(() => ({ n: document.querySelectorAll('#canvas .asset-block').length, orig: !!document.getElementById('aX') })), 'K3 ⌥ 끌기 = 복제').toEqual({ n: n0 + 1, orig: true });
  expect(s.errs).toEqual([]);
});
test('K4 늘리기 도중 ⌃ → 오른 변 칸 가운데 선 5px 모자라게 = 안 붙음(선 0)', async ({ page }) => {
  const s = await scene(page, { align: 'left' });
  const { guide, gap } = await resizeNearMid(page, s, { ctrl: true });
  expect({ free: gap > 2, guide }, `K4 받음 가운데 선 차이 ${gap.toFixed(1)} · 선 ${guide}`).toEqual({ free: true, guide: 0 });
  expect(s.errs).toEqual([]);
});
test('K4b [지킴] ⌃ 없이 같은 늘리기 = 붙음(차이 ≤ 1)', async ({ page }) => {
  const s = await scene(page, { align: 'left' });
  const { gap } = await resizeNearMid(page, s);
  expect(gap <= 1, `K4b 가운데 선 차이 ${gap.toFixed(1)}`).toBe(true);
  expect(s.errs).toEqual([]);
});
