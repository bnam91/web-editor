/* frame-grid-9470-range-106.dom.spec.js — 현빈 13168 · 시트 0.9.15 106 · 대성 261208(9470 다음다음 판) · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   ① 끌어서 칸 범위 고르기 ② 병합 = 패널 단추 길 ③ [+] = 앞 줄 베끼기(옛 그리드 꼴) · 107 단축키(⌘M · D · 우클릭) = 대기
 *   X1 2×2 · 칸 A(0·0) 가운데에서 누른 채 칸 D(1·1) 가운데로 진짜 끌기 = 네 칸 다 범위(.fg-cell-selected 또는 .selected) · 범위 상자(.grd-range-rect) 하나가 네 칸을 감쌈(±1)
 *   X2 X1 범위 뒤 우측 패널 «합치기/병합» 단추 진짜 클릭 = 한 칸이 2×2 를 덮음(rs 2 · cs 2) · 진짜 ⌘Z 한 번 = 네 칸
 *   X3 행 1 칸들 꾸밈(data-bg · background) + 행 track 120px 차림 → 그리드 고르고 행 [+](.fg-add[data-axis=row]) 진짜 클릭 = 새 행 track 120px · 새 칸 data-bg 같음(앞 줄 베끼기 · 내용 글은 안 베낌 짐작)
 *   고름 = 칸 빈 곳 진짜 클릭(9470 ①) · ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, { deco = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async ({ deco }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '80px' }, { s: deco ? '120px' : '80px' }]); window.applyFrameGrid(h);
    if (deco) [...h.children].filter((k) => window.isFrameGridCell(k) && +k.dataset.gr === 1).forEach((k) => { k.dataset.bg = '#ffeecc'; k.style.background = '#ffeecc'; });
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  }, { deco });
  await settle(page);
  return { errs, host };
}
const cellAt = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c); const b = k.getBoundingClientRect(); return { id: k.id, cx: b.left + b.width / 2, cy: b.top + b.height / 2, l: b.left, t: b.top, r: b.right, b: b.bottom }; }, { host, r, c });
const model = (page, host) => page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host)); return { rows: g.rows, cells: g.cells.map((k) => ({ r: k.r, c: k.c, rs: k.rs, cs: k.cs, bg: k.el.dataset.bg || '' })) }; }, host);
async function rangeDrag(page, host) {
  const A = await cellAt(page, host, 0, 0), D = await cellAt(page, host, 1, 1);
  await page.mouse.move(A.cx, A.cy); await page.mouse.down(); await page.mouse.move(A.cx + 8, A.cy + 8, { steps: 3 });
  await page.mouse.move(D.cx, D.cy, { steps: 12 }); await frames2(page); await page.mouse.up(); await frames2(page);
  return { A, D };
}

test('X1 칸 A → 칸 D 진짜 끌기 = 네 칸 범위 · 범위 상자가 네 칸 감쌈', async ({ page }) => {
  const s = await scene(page);
  const { A, D } = await rangeDrag(page, s.host);
  const got = await page.evaluate((host) => { const ks = [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k));
    const inR = ks.filter((k) => k.classList.contains('fg-cell-selected') || k.classList.contains('selected')).length;
    const rr = document.querySelector('#ss-handles-overlay .grd-range-rect'); const b = rr && rr.getBoundingClientRect();
    return { inR, rect: b ? { l: b.left, t: b.top, r: b.right, b: b.bottom } : null }; }, s.host);
  expect(got.inR, `X1 범위 칸 수(받음 ${got.inR})`).toBe(4);
  expect(got.rect && Math.abs(got.rect.l - A.l) <= 1 && Math.abs(got.rect.t - A.t) <= 1 && Math.abs(got.rect.r - D.r) <= 1 && Math.abs(got.rect.b - D.b) <= 1, `X1 범위 상자 ${JSON.stringify(got.rect)}`).toBe(true);
  expect(s.errs).toEqual([]);
});
test('X2 범위 뒤 패널 «합치기/병합» 단추 진짜 클릭 = 한 칸이 2×2 · 진짜 ⌘Z 한 번 = 네 칸', async ({ page }) => {
  const s = await scene(page);
  await rangeDrag(page, s.host);
  const btn = page.locator('#panel-right button', { hasText: /합치기|병합|Merge/ }).filter({ hasNot: page.locator('[disabled]') }).first();
  expect(await btn.count(), '[전제] 패널에 합치기/병합 단추').toBe(1);
  await btn.scrollIntoViewIfNeeded(); const bb = await btn.boundingBox(); await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await frames2(page);
  const m = await model(page, s.host);
  expect(m.cells.filter((k) => k.rs === 2 && k.cs === 2).length, `X2 합친 칸 ${JSON.stringify(m.cells)}`).toBe(1);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
  expect((await model(page, s.host)).cells.filter((k) => k.rs === 1 && k.cs === 1).length, 'X2 ⌘Z 한 번 = 네 칸').toBe(4);
  expect(s.errs).toEqual([]);
});
test('X3 행 [+] 진짜 클릭 = 앞 줄 베끼기(새 행 track 120px · 새 칸 data-bg 같음)', async ({ page }) => {
  const s = await scene(page, { deco: true });
  const C = await cellAt(page, s.host, 0, 0); await page.mouse.click(C.cx, C.cy); await frames2(page);   // 첫 = 그리드
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  const add = await waitStableRect(page, '#ss-handles-overlay .fg-add[data-axis="row"]');
  await page.mouse.click(add.cx, add.cy); await frames2(page);
  const m = await model(page, s.host), nr = m.cells.filter((k) => k.r === 2);
  expect({ rows: m.rows.length, track: m.rows[2], bg: nr.map((k) => k.bg) }, `X3 ${JSON.stringify(m)}`).toEqual({ rows: 3, track: '120px', bg: ['#ffeecc', '#ffeecc'] });
  expect(s.errs).toEqual([]);
});
