/* frame-grid-9470-shift-range-22.dom.spec.js — 22 새 그리드 칸 ⇧클릭 = 범위 · ⌘클릭 = 더함 · ⌘M = 그 범위 합침(대성 261209 · 네갭 읽기 뒤 기대 맞춤) · 시험 = 샤샤
 *   지금(2e1100e96): ⇧클릭 = 칸 하나 더하기/빼기(frame-grid.js _onCellPickPress D3 · «칸 하나 고른 뒤 ⇧클릭 = 같은 그리드 칸 더하기/빼기»)
 *   기대(Figma·옛 그리드 꼴): ⇧클릭 = 고른 칸(닻)~누른 칸 직사각형 범위 · ⌘클릭 = 그 칸 하나 더함/뺌 · ⌘M = 그 범위 통째 합침
 *   차림 = 3×3 빈 그리드(행 100px) · 고름 = 진짜 클릭(9470 ① 첫 = 그리드 · 둘째 = 칸) · ⇧/⌘ = keyboard.down 뒤 진짜 클릭
 *   S1 칸 (0,0) 고름 → (1,1) 진짜 ⇧클릭 = 고른 칸 {00,01,10,11}(직사각형 · 대각 둘 아님)
 *   S2 칸 (0,0) 고름 → (2,2) 진짜 ⌘클릭 = 고른 칸 {00,22}(더함 · 범위 아님)
 *   S3 S1 범위 뒤 진짜 ⌘M = (0,0) 2×2 합침 · 칸 9 → 6 · 진짜 ⌘Z 한 번 = 9(13617)
 *   S4 칸 고른 채 그 칸 빈 곳에서 (1,1) 로 진짜 끌기 = 범위 {00,01,10,11}(106 꼴 · 고른 칸에서 시작)
 *   S5 (1,1)~(2,2) 합친 칸 있는 3×3 · (0,0) 고름 → 합친 칸 진짜 ⇧클릭 = 합친 칸 걸침 넓어짐(_rangeMark 셈) {00,01,02,10,11,20}
 *   S6 [지킴] 칸 안 블럭 고른 채 다른 칸 블럭 진짜 ⇧클릭 = 블럭 다중(옛 12248 #9 · toggleBlockSelect) 그대로
 *   기대 근거 = 네갭 읽기 · 대성 OK(261209) · 바탕 9ab6b10ea · 빨강 기대 = S1·S2(⇧·⌘ 칸 더하기) · S3·S5 는 S1 길에 기대어 같이 빨강일 수 있음
 *   관리자 켬(__admin._forceState · 13579 ④ 문 뒤 대비) · ⛔고정 대기 0 · 인텔 = 문법만 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, { merge = false, texts = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async ({ merge, texts }) => {
    window.__admin?._forceState?.({ ok: true, isAdmin: true });
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows: 3, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '100px' }, { s: '100px' }, { s: '100px' }]); window.applyFrameGrid(h);
    if (merge) window.frameGridMerge(h, 1, 1, 2, 2);
    if (texts) for (const [m, gc] of [['A', 0], ['B', 1]]) { const k = [...h.children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '0' && +x.dataset.gc === gc); window.deselectAll(); window.selectSection(sec); window._activeFrame = k; window.addTextBlock('body', { content: m }); [...k.querySelectorAll('.text-block')].pop().id = 't' + m; }
    window.rebindAll({ preserveHistory: true });
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  }, { merge, texts });
  await settle(page);
  return { errs, host };
}
const at = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c); const b = k.getBoundingClientRect(); return { id: k.id, x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, { host, r, c });
const picked = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((x) => window.isFrameGridCell(x) && (x.classList.contains('fg-cell-selected') || (x.classList.contains('selected') && window._activeFrame === x))).map((x) => `${x.dataset.gr}${x.dataset.gc}`).sort(), host);
async function pickCell(page, host, r, c) {   // 첫 클릭 = 그리드 · 둘째 = 칸
  const k = await at(page, host, r, c);
  await page.mouse.click(k.x, k.y); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 첫 클릭 = 그리드').toBe(true);
  await page.mouse.click(k.x, k.y); await frames2(page);
  expect(await page.evaluate((id) => window._activeFrame?.id === id, k.id), `[전제] 둘째 클릭 = 칸 ${r}${c}`).toBe(true);
}
async function modClick(page, host, r, c, key) { const k = await at(page, host, r, c); await page.keyboard.down(key); await page.mouse.click(k.x, k.y); await page.keyboard.up(key); await frames2(page); }

test('S1 칸 (0,0) 고름 → (1,1) 진짜 ⇧클릭 = 직사각형 범위 {00,01,10,11}', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s.host, 0, 0);
  await modClick(page, s.host, 1, 1, 'Shift');
  expect(await picked(page, s.host), 'S1 ⇧클릭 = 범위').toEqual(['00', '01', '10', '11']);
  expect(s.errs).toEqual([]);
});
test('S2 칸 (0,0) 고름 → (2,2) 진짜 ⌘클릭 = 더함 {00,22}', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s.host, 0, 0);
  await modClick(page, s.host, 2, 2, 'Meta');
  expect(await picked(page, s.host), 'S2 ⌘클릭 = 칸 하나 더함').toEqual(['00', '22']);
  expect(s.errs).toEqual([]);
});
test('S3 ⇧클릭 범위 뒤 진짜 ⌘M = (0,0) 2×2 합침 · 칸 9 → 6 · 진짜 ⌘Z 한 번 = 9', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s.host, 0, 0);
  await modClick(page, s.host, 1, 1, 'Shift');
  await page.keyboard.press('Meta+m'); await frames2(page);
  const m = await page.evaluate((h) => { const g = window.readFrameGrid(document.getElementById(h)); return { n: g.cells.length, a: g.cells.filter((k) => k.r === 0 && k.c === 0).map((k) => `${k.rs}x${k.cs}`)[0] }; }, s.host);
  expect(m, 'S3 ⌘M = 그 범위 합침').toEqual({ n: 6, a: '2x2' });
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
  expect(await page.evaluate((h) => window.readFrameGrid(document.getElementById(h)).cells.length, s.host), 'S3 ⌘Z 한 번 = 9').toBe(9);
  expect(s.errs).toEqual([]);
});
test('S4 칸 고른 채 그 칸 빈 곳에서 (1,1) 로 진짜 끌기 = 범위 {00,01,10,11}', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s.host, 0, 0);
  const A = await at(page, s.host, 0, 0), D = await at(page, s.host, 1, 1);
  await page.mouse.move(A.x, A.y); await page.mouse.down(); await page.mouse.move(A.x + 8, A.y + 8, { steps: 3 }); await page.mouse.move(D.x, D.y, { steps: 12 }); await frames2(page); await page.mouse.up(); await frames2(page);
  expect(await picked(page, s.host), 'S4 고른 칸에서 끌기 = 범위').toEqual(['00', '01', '10', '11']);
  expect(s.errs).toEqual([]);
});
test('S5 합친 칸(1,1)~(2,2) 걸친 ⇧클릭 = 넓어진 범위 {00,01,02,10,11,20}', async ({ page }) => {
  const s = await scene(page, { merge: true });
  expect(await page.evaluate((h) => window.readFrameGrid(document.getElementById(h)).cells.length, s.host), '[전제] 합친 칸 있는 3×3 = 칸 6').toBe(6);
  await pickCell(page, s.host, 0, 0);
  await modClick(page, s.host, 1, 1, 'Shift');
  expect(await picked(page, s.host), 'S5 합친 칸 걸침 = 넓어짐(_rangeMark)').toEqual(['00', '01', '02', '10', '11', '20']);
  expect(s.errs).toEqual([]);
});
test('S6 [지킴] 칸 안 블럭 고른 채 다른 칸 블럭 진짜 ⇧클릭 = 블럭 다중(12248 #9)', async ({ page }) => {
  const s = await scene(page, { texts: true });
  const tA = await waitStableRect(page, '#tA');
  for (let i = 0; i < 3 && !(await page.evaluate(() => document.getElementById('tA').classList.contains('selected'))); i++) { await page.mouse.click(tA.cx, tA.cy); await frames2(page); }
  expect(await page.evaluate(() => document.getElementById('tA').classList.contains('selected')), '[전제] 진짜 클릭 한 겹씩 = 칸 안 글 A 고름').toBe(true);
  const tB = await waitStableRect(page, '#tB');
  await page.keyboard.down('Shift'); await page.mouse.click(tB.cx, tB.cy); await page.keyboard.up('Shift'); await frames2(page);
  expect(await page.evaluate(() => ['tA', 'tB'].map((id) => document.getElementById(id).classList.contains('selected'))), 'S6 블럭 ⇧ = 블럭 다중 그대로').toEqual([true, true]);
  expect(await page.evaluate((h) => document.getElementById(h).querySelectorAll(':scope > .fg-cell-selected').length, s.host), 'S6 칸 범위 표식(.fg-cell-selected) 0 — 블럭 ⇧ 는 칸 고르기 아님').toBe(0);
  expect(s.errs).toEqual([]);
});
