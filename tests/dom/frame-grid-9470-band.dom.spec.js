/* frame-grid-9470-band.dom.spec.js — 현빈 12795 · 0.9.15 시트 73 · 지디 OK 261207 (9470 덧)
 *   새 그리드 머리띠(.fg-band) 탭 = 옛 그리드 머리띠(overlay-handles.js _grdBandForwardTap → grdSetRange)와 같게
 *   옛: 칸·블럭 고름 0 · 그리드 하나 고른 채 그 행/열 «범위 표지» = 그 줄 칸 전부를 감싼 실선 상자 .grd-range-rect(editor-blocks.css 옛 토큰) · 머리띠 자신 그대로
 *       ⌫/Delete = 그 행/열 지움 · ⌘X = 토스트 «칸 범위 지우기·잘라내기는 아직 안 돼요» · Esc 첫 번 = 범위만 풂
 *   B1 열 머리띠 탭 = 그 열 칸 전부를 감싼 .grd-range-rect(실선 · 선택색 · 옛 토큰) · 칸·블럭 고름 0 · 호스트 그대로
 *   B2 탭한 머리띠 칠 = 안 탭한 머리띠와 같음(.fg-band-on 칠 걷기)
 *   B3 ⌘X = 옛 토스트 · 그리드 그대로
 *   B4 Esc 첫 번 = 범위 상자만 사라짐 · 호스트 고름 그대로
 *   B5 [지킴] Delete = 그 열 지움 · ⌘Z 한 번 = 되돌림
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-band.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows: 2, colGap: 16, rowGap: 16, cellPad: 12 }); window.deselectAll(); window.clearHistory?.();
    return id;
  });
  await settle(page);
  await page.evaluate((host) => { const h = document.getElementById(host); h.scrollIntoView({ block: 'center' });
    window.deselectAll(); h.classList.add('selected'); window._activeFrame = h; window.showFrameHandles(h); }, host);
  await page.waitForFunction(() => document.querySelectorAll('#ss-handles-overlay .fg-band[data-axis="col"]').length === 3);
  await settle(page);
  return { errs, host };
}
async function tapBand(page, axis, i) {
  const sel = `#ss-handles-overlay .fg-band[data-axis="${axis}"][data-i="${i}"]`;
  const r = await waitStableRect(page, sel);
  expect(await page.evaluate(({ x, y, sel }) => document.elementFromPoint(x, y) === document.querySelector(sel), { x: r.cx, y: r.cy, sel }), `[전제] 누를 점 = ${sel}`).toBe(true);
  await page.mouse.click(r.cx, r.cy);
  await page.waitForFunction(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res(true)))));
}
const state = (page, host) => page.evaluate((host) => {
  const h = document.getElementById(host);
  const rect = document.querySelector('#ss-handles-overlay > .grd-range-rect');
  const picked = [...document.querySelectorAll('#canvas .selected')].filter((e) => !e.classList.contains('section-block')).map((e) => (e === h ? 'host' : e.dataset.gridCell === 'true' ? 'cell' : 'block'));
  return { cols: window.readFrameGrid(h).cols.length, picked, rect: rect ? (({ left, top, width, height }) => ({ left, top, width, height }))(rect.getBoundingClientRect()) : null };
}, host);

test('B1 열 머리띠 탭 = 그 열 칸 전부를 감싼 실선 상자(옛 .grd-range-rect 토큰) · 칸·블럭 고름 0', async ({ page }) => {
  const s = await scene(page);
  await tapBand(page, 'col', 1);
  const st = await state(page, s.host);
  expect(st.picked, '호스트 하나 그대로 · 칸·블럭 고름 0').toEqual(['host']);
  expect(st.rect, '★그 열 범위 상자').not.toBeNull();
  const want = await page.evaluate((host) => { const ks = [...document.getElementById(host).children].filter((k) => k.dataset.gridCell === 'true' && +k.dataset.gc === 1).map((k) => k.getBoundingClientRect());
    const L = Math.min(...ks.map((r) => r.left)), T = Math.min(...ks.map((r) => r.top)), R = Math.max(...ks.map((r) => r.right)), B = Math.max(...ks.map((r) => r.bottom));
    return { left: L, top: T, width: R - L, height: B - T, n: ks.length }; }, s.host);
  expect(want.n, '[전제] 열 1 칸 둘').toBe(2);
  for (const k of ['left', 'top', 'width', 'height']) expect(Math.abs(st.rect[k] - want[k]), `상자 ${k} ${st.rect[k]} ↔ 칸 ${want[k]}`).toBeLessThanOrEqual(1);
  const look = await page.evaluate(() => { const c = getComputedStyle(document.querySelector('#ss-handles-overlay > .grd-range-rect'));
    const probe = document.createElement('div'); probe.style.color = 'var(--sel-color)'; document.body.appendChild(probe); const sel = getComputedStyle(probe).color; probe.remove();
    return { style: c.borderTopStyle, color: c.borderTopColor, sel }; });
  expect(look.style, '실선').toBe('solid');
  expect(look.color, '선택색').toBe(look.sel);
  expect(s.errs).toEqual([]);
});

test('B2 탭한 머리띠 칠 = 안 탭한 머리띠와 같음(머리띠 칠 걷기)', async ({ page }) => {
  const s = await scene(page);
  await tapBand(page, 'col', 1);
  await page.mouse.move(5, 5); await page.waitForFunction(() => !document.querySelector('#ss-handles-overlay .fg-band:hover'));   // 잴 때 지나감(:hover 색 · 옛 머리띠도 같음)을 빼고 «고름» 꼴만(지혜맥 261207 B2)
  const r = await page.evaluate(() => { const bg = (i) => { const c = getComputedStyle(document.querySelector(`#ss-handles-overlay .fg-band[data-axis="col"][data-i="${i}"]`)); return { bg: c.backgroundColor, b: c.borderTopColor, color: c.color }; };
    return { on: bg(1), off: bg(0) }; });
  expect(r.on, '★탭한 머리띠 = 옛처럼 그대로').toEqual(r.off);
  expect(s.errs).toEqual([]);
});

test('B3 ⌘X = 옛 토스트 · 그리드 그대로', async ({ page }) => {
  const s = await scene(page);
  await tapBand(page, 'col', 1);
  await page.evaluate(() => { const t = document.getElementById('editor-toast'); if (t) { t.textContent = ''; t.classList.remove('show'); } });
  await page.keyboard.press('Meta+x');
  await expect.poll(() => page.evaluate(() => document.getElementById('editor-toast')?.textContent || ''), '★옛 토스트').toContain("Cutting a cell range isn't supported yet");
  const st = await state(page, s.host);
  expect(st.cols, '열 그대로').toBe(3);
  expect(await page.evaluate((h) => !!document.getElementById(h), s.host), '그리드 그대로').toBe(true);
  expect(s.errs).toEqual([]);
});

test('B4 Esc 첫 번 = 범위 상자만 사라짐 · 호스트 고름 그대로', async ({ page }) => {
  const s = await scene(page);
  await tapBand(page, 'col', 1);
  expect((await state(page, s.host)).rect, '[전제] 범위 상자').not.toBeNull();
  await page.keyboard.press('Escape');
  await expect.poll(() => state(page, s.host).then((x) => x.rect), '★범위 상자 사라짐').toBeNull();
  expect((await state(page, s.host)).picked, '호스트 고름 그대로').toEqual(['host']);
  expect(s.errs).toEqual([]);
});

test('B5 [지킴] Delete = 그 열 지움 · ⌘Z 한 번 = 되돌림', async ({ page }) => {
  const s = await scene(page);
  await tapBand(page, 'col', 1);
  await page.keyboard.press('Delete');
  await expect.poll(() => state(page, s.host).then((x) => x.cols)).toBe(2);
  await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate((h) => { const e = document.getElementById(h) || document.querySelector('#canvas [data-layout="grid"]'); return e ? window.readFrameGrid(e).cols.length : -1; }, s.host)).toBe(3);
  expect(s.errs).toEqual([]);
});
