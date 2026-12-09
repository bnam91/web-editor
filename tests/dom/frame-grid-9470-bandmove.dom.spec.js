/* frame-grid-9470-bandmove.dom.spec.js — 현빈 12797 · 0.9.15 시트 74 · 대성 261207 (9470 여섯째)
 *   새 그리드 머리띠를 끌어 순서 옮길 때 «놓을 자리 경계 선»이 없다 → 옛 그리드 꼴 그대로
 *   옛 = overlay-handles.js _bandDragReorder · .grd-headband-drop 한 개(#ss-handles-overlay) · 굵기 2px(GRD_BAND_DROP_T) · 바탕 --sel-color(editor-blocks.css)
 *        · 자리 = 삽입 자리 경계(_grdBandSlotEdge: 사이 = 두 칸 사이 틈 가운데 · 맨 뒤 = 끝 칸 뒤 끝) · 길이 = 그리드 안쪽 통째
 *   M1 열 A 를 B·C 사이로 끄는 동안 = 선 보임(2px · 선택색 · x = B·C 틈 가운데 ±1 · 세로 = 칸 위끝~아래끝) → 놓으면 선 사라짐 · 순서 = 선 자리(A 가 가운데)
 *   M2 행 1 을 맨 뒤(행 2 아래)로 끄는 동안 = 선 보임(2px · y = 끝 행 아래 끝 ±1 · 가로 = 칸 왼끝~오른끝) → 놓으면 사라짐 · 순서 = 선 자리(행 1 이 맨 뒤)
 *   M3 옛 덧 셋(대성 261207) — 끄는 머리띠 .is-dragging 흐림 · 임계 3px(GRD_GRIP_DRAG_THRESHOLD_PX) · Esc = 끌기 취소(쓰기 0)
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-bandmove.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows: 2, colGap: 24, rowGap: 24, cellPad: 12 }); const h = document.getElementById(id);
    [...h.children].filter((k) => k.dataset.gridCell === 'true').forEach((k) => { k.dataset.tag = `r${k.dataset.gr}c${k.dataset.gc}`; });   // 옛 자리 꼬리표(옮긴 뒤 셈)
    window.deselectAll(); window.clearHistory?.();
    return id;
  });
  await settle(page);
  await page.evaluate((host) => { const h = document.getElementById(host); h.scrollIntoView({ block: 'center' });
    window.deselectAll(); h.classList.add('selected'); window._activeFrame = h; window.showFrameHandles(h); }, host);
  await page.waitForFunction(() => document.querySelectorAll('#ss-handles-overlay .fg-band').length === 5);
  await settle(page);
  return { errs, host };
}
const cellBox = (page, host, pred) => page.evaluate(({ host, pred }) => {
  const ks = [...document.getElementById(host).children].filter((k) => k.dataset.gridCell === 'true').filter((k) => new Function('k', `return ${pred}`)(k)).map((k) => k.getBoundingClientRect());
  return { left: Math.min(...ks.map((r) => r.left)), top: Math.min(...ks.map((r) => r.top)), right: Math.max(...ks.map((r) => r.right)), bottom: Math.max(...ks.map((r) => r.bottom)) };
}, { host, pred });
const dropLine = (page) => page.evaluate(() => { const l = document.querySelectorAll('#ss-handles-overlay .grd-headband-drop'); if (!l.length) return null;
  const r = l[0].getBoundingClientRect(), c = getComputedStyle(l[0]);
  const probe = document.createElement('div'); probe.style.color = 'var(--sel-color)'; document.body.appendChild(probe); const sel = getComputedStyle(probe).color; probe.remove();
  return { n: l.length, left: r.left, top: r.top, width: r.width, height: r.height, bg: c.backgroundColor, sel }; });
const tags = (page, host, axis) => page.evaluate(({ host, axis }) => [...document.getElementById(host).children].filter((k) => k.dataset.gridCell === 'true')
  .filter((k) => (axis === 'col' ? +k.dataset.gr === 0 : +k.dataset.gc === 0)).sort((a, b) => (axis === 'col' ? a.dataset.gc - b.dataset.gc : a.dataset.gr - b.dataset.gr)).map((k) => k.dataset.tag), { host, axis });

async function dragBand(page, axis, i, to) {
  const sel = `#ss-handles-overlay .fg-band[data-axis="${axis}"][data-i="${i}"]`;
  const r = await waitStableRect(page, sel);
  expect(await page.evaluate(({ x, y, sel }) => document.elementFromPoint(x, y) === document.querySelector(sel), { x: r.cx, y: r.cy, sel }), `[전제] 잡을 점 = ${sel}`).toBe(true);
  await page.mouse.move(r.cx, r.cy); await page.mouse.down();
  const tx = axis === 'col' ? to : r.cx, ty = axis === 'col' ? r.cy : to;
  for (let k = 1; k <= 6; k++) await page.mouse.move(r.cx + (tx - r.cx) * k / 6, r.cy + (ty - r.cy) * k / 6);
  await frames2(page);
}

test('M1 열 머리띠 끄는 동안 놓을 자리 선(2px · 선택색 · 틈 가운데 · 세로 통째) · 놓으면 사라짐 · 순서 = 선 자리', async ({ page }) => {
  const s = await scene(page);
  const b = await cellBox(page, s.host, '+k.dataset.gc === 1'), c = await cellBox(page, s.host, '+k.dataset.gc === 2'), all = await cellBox(page, s.host, 'true');
  const edge = (b.right + c.left) / 2;
  await dragBand(page, 'col', 0, b.left + (b.right - b.left) * 0.75);   // B 가운데를 지남 → 삽입 자리 2 = B·C 사이
  const l = await dropLine(page);
  expect(l, '★끄는 동안 놓을 자리 선').not.toBeNull();
  expect(l.n, '선 하나').toBe(1);
  expect(Math.round(l.width), '굵기 2px').toBe(2);
  expect(l.bg, '선택색').toBe(l.sel);
  expect(Math.abs(l.left + l.width / 2 - edge), `x = B·C 틈 가운데 ${l.left + l.width / 2} ↔ ${edge}`).toBeLessThanOrEqual(1);
  expect(Math.abs(l.top - all.top), '위끝').toBeLessThanOrEqual(1);
  expect(Math.abs(l.top + l.height - all.bottom), '아래끝').toBeLessThanOrEqual(1);
  await page.mouse.up(); await frames2(page);
  expect(await dropLine(page), '놓으면 사라짐').toBeNull();
  expect(await tags(page, s.host, 'col'), '순서 = 선 자리(A 가 B·C 사이)').toEqual(['r0c1', 'r0c0', 'r0c2']);
  expect(s.errs).toEqual([]);
});

test('M2 행 머리띠 끄는 동안 놓을 자리 선(2px · 끝 행 아래 끝 · 가로 통째) · 놓으면 사라짐 · 순서 = 선 자리', async ({ page }) => {
  const s = await scene(page);
  const r1 = await cellBox(page, s.host, '+k.dataset.gr === 1'), all = await cellBox(page, s.host, 'true');
  await dragBand(page, 'row', 0, r1.bottom - 4);   // 행 2 가운데를 지남 → 삽입 자리 2 = 맨 뒤
  const l = await dropLine(page);
  expect(l, '★끄는 동안 놓을 자리 선').not.toBeNull();
  expect(Math.round(l.height), '굵기 2px').toBe(2);
  expect(l.bg, '선택색').toBe(l.sel);
  expect(Math.abs(l.top + l.height / 2 - all.bottom), `y = 끝 행 아래 끝 ${l.top + l.height / 2} ↔ ${all.bottom}`).toBeLessThanOrEqual(1);
  expect(Math.abs(l.left - all.left), '왼끝').toBeLessThanOrEqual(1);
  expect(Math.abs(l.left + l.width - all.right), '오른끝').toBeLessThanOrEqual(1);
  await page.mouse.up(); await frames2(page);
  expect(await dropLine(page), '놓으면 사라짐').toBeNull();
  expect(await tags(page, s.host, 'row'), '순서 = 선 자리(행 1 이 맨 뒤)').toEqual(['r1c0', 'r0c0']);
  expect(s.errs).toEqual([]);
});

test('M3 옛 덧 셋 — 3px 끌면 끄는 머리띠 흐림(.is-dragging · 임계 3px) · Esc = 끌기 취소(선 사라짐 · 순서·고름 그대로)', async ({ page }) => {
  const s = await scene(page);
  const sel = '#ss-handles-overlay .fg-band[data-axis="col"][data-i="0"]';
  const r = await waitStableRect(page, sel);
  expect(await page.evaluate(({ x, y, sel }) => document.elementFromPoint(x, y) === document.querySelector(sel), { x: r.cx, y: r.cy, sel }), '[전제] 잡을 점 = 열 A 머리띠').toBe(true);
  await page.mouse.move(r.cx, r.cy); await page.mouse.down();
  await page.mouse.move(r.cx + 3, r.cy); await frames2(page);
  expect(await page.evaluate((sel) => !!document.querySelector(sel)?.classList.contains('is-dragging'), sel), '★3px = 끌기 시작 · 끄는 머리띠 흐림').toBe(true);
  const b = await cellBox(page, s.host, '+k.dataset.gc === 1');
  for (let k = 1; k <= 6; k++) await page.mouse.move(r.cx + (b.left + (b.right - b.left) * 0.75 - r.cx) * k / 6, r.cy);
  await frames2(page);
  expect(await dropLine(page), '[전제] 끄는 동안 선').not.toBeNull();
  await page.keyboard.press('Escape'); await frames2(page);
  expect(await dropLine(page), '★Esc = 선 사라짐').toBeNull();
  expect(await page.evaluate((sel) => !!document.querySelector(sel)?.classList.contains('is-dragging'), sel), '흐림 풂').toBe(false);
  await page.mouse.up(); await frames2(page);
  expect(await tags(page, s.host, 'col'), '★Esc 뒤 놓아도 순서 그대로').toEqual(['r0c0', 'r0c1', 'r0c2']);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), 'Esc 는 끌기만 취소 · 그리드 고름 그대로').toBe(true);
  expect(s.errs).toEqual([]);
});
