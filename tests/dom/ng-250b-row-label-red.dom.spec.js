/* ng-250b-row-label-red.dom.spec.js — #250b(#250 T2-15510-22 덧 · 지디 판 · 탑-b 261216) 빨 먼저(intel-탑-b-ngopen · 바탕 ng 08c4935bf · 앱 0)
 *   #250 = 행 경계 끄는 중 그 행 첫 칸 높이 라벨(gap-height-label.js «H N» 재사용) · W=H 때만 «□» · 칸 하나 고름 = 그 칸 높이(읽기만)
 *   R1 끄는 행 첫 칸이 합친 칸(rs2)이면 라벨 = 끄는 «행» 높이(합친 높이 아님) — 지금 _target 이 gr === i 첫 칸(합친 칸)을 집어 offsetHeight(행 둘 + 간격)를 씀
 *   R2 칸 하나 고름 때 뜨는 읽기만 칸 라벨 = title·role=button 0(갭 라벨 «눌러 값 입력» 떼기) — 지금 _ensure 가 한 벌로 다 붙임
 *   K1 [대조] 갭 블럭 라벨 = title «…눌러 값 입력» · role=button 그대로
 *   K2 [대조] 합침 없는 그리드 행 끌기: W=H 정수 정확히 같을 때만 «□» · W−1 = 없음(#250 지킴)
 *   라벨 = #ss-handles-overlay .gap-h-label(data-h = 보이는 숫자) · 끌기·고름 = 진짜 마우스
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/ng-250b-row-label-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));

async function scene(page, { rows = 3, merge = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async ({ rows, merge }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify(Array.from({ length: rows }, () => ({ s: '80px' }))); window.applyFrameGrid(h);
    if (merge) window.frameGridMerge(h, 0, 0, 1, 0);   // A1 = 행 0·1 합친 칸(rs2)
    window.deselectAll(); window._activeFrame = null;
    h.scrollIntoView({ block: 'start', behavior: 'instant' }); document.getElementById('canvas-wrap')?.scrollBy?.(0, -60);
    return id;
  }, { rows, merge });
  await frames2(page);
  return { errs, host };
}
const cell = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c);
  const b = k.getBoundingClientRect(); return { id: k.id, w: k.offsetWidth, h: k.offsetHeight, rs: +k.dataset.grs || 1, k: b.height / k.offsetHeight, cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, { host, r, c });
const label = (page) => page.evaluate(() => { const e = document.querySelector('#ss-handles-overlay .gap-h-label');
  return e && e.getClientRects().length && getComputedStyle(e).display !== 'none' ? { h: e.dataset.h || '', title: e.getAttribute('title'), role: e.getAttribute('role') } : null; });
async function pickHost(page, host) {
  const id = (await cell(page, host, 1, 2)).id;   // 첫 클릭 = 그리드(빈 칸 · 행 둘 장면에도 있음)
  const p = await waitStableRect(page, `#${id}`);   // 첫 ×3 에서 R2 1/3 [전제] 흔들림 — 스크롤 굳은 뒤 잼
  await page.mouse.click(p.cx, p.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 그리드 고름').toBe(true);
}
const gutter0 = (page) => page.evaluate(() => { const g = [...document.querySelectorAll('#ss-handles-overlay .fg-gutter[data-axis="row"]')].find((e) => e.dataset.i === '0' && !e.classList.contains('fg-gutter-end'));
  if (!g || !g.getClientRects().length) return null; const r = g.getBoundingClientRect(); return { x: r.right - Math.min(40, r.width / 4), y: r.top + r.height / 2 }; });
/* 행 0 경계 누르고 행 0 높이(= 칸 r0 c2 · 합침 0) 가 target 될 때까지 끎 — 누른 채 돌려줌 */
async function dragRow0(page, host, targets) {
  const g = await gutter0(page); expect(g, '[전제] 행 0·1 경계 손잡이').toBeTruthy();
  const k = (await cell(page, host, 0, 2)).k;
  await page.mouse.move(g.x, g.y); await page.mouse.down(); let y = g.y; const out = [];
  for (const t of targets) {
    for (let n = 0; n < 6; n++) { const h = (await cell(page, host, 0, 2)).h; if (h === t) break; y += (t - h) * k; await page.mouse.move(g.x, y, { steps: 4 }); await frames2(page); }
    expect((await cell(page, host, 0, 2)).h, `[전제] 끄는 중 행 0 높이 ${t}`).toBe(t);
    out.push(await label(page));
  }
  await page.mouse.up(); await frames2(page);
  return out;
}

test('R1 끄는 행 첫 칸이 합친 칸(rs2) — 라벨 = 끄는 행 높이(합친 높이 아님)', async ({ page }) => {
  const s = await scene(page, { merge: true });
  expect((await cell(page, s.host, 0, 0)).rs, '[전제] A1 = rs2').toBe(2);
  await pickHost(page, s.host);
  const [l] = await dragRow0(page, s.host, [120]);
  const a1 = await cell(page, s.host, 0, 0);
  expect(l, '[전제] 끄는 중 라벨 보임').toBeTruthy();
  expect(parseInt(l.h, 10), `R1 라벨 «${l.h}» = 행 0 높이 120(합친 칸 A1 높이 ${a1.h} 아님)`).toBe(120);
  expect(s.errs).toEqual([]);
});
test('R2 칸 하나 고름 — 읽기만 칸 라벨에 title·role=button 0', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s.host);
  const c = await cell(page, s.host, 0, 1);
  await page.mouse.click(c.cx, c.cy); await frames2(page); await frames2(page);
  expect(await page.evaluate((id) => window._activeFrame?.id === id, c.id), '[전제] 둘째 클릭 = 칸 고름').toBe(true);
  const l = await label(page);
  expect(l && parseInt(l.h, 10), '[전제] 칸 라벨 = 칸 높이 80').toBe(80);
  expect({ title: l.title, role: l.role }, 'R2 칸 라벨 = 누름 뜻 0').toEqual({ title: null, role: null });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 갭 블럭 라벨 = title «눌러 값 입력» · role=button 그대로', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const ok = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    window.addGapBlock?.(64); const g = c.querySelector('.gap-block'); if (!g) return false; window.deselectAll(); g.scrollIntoView({ block: 'center' }); window.__gap = g; return true; });
  expect(ok, '[전제] 갭 블럭').toBe(true);
  const p = await page.evaluate(() => { const b = window.__gap.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await page.mouse.click(p.x, p.y); await frames2(page); await frames2(page);
  const l = await label(page);
  expect(l && { title: /눌러 값 입력/.test(l.title || ''), role: l.role }, 'K1').toEqual({ title: true, role: 'button' });
  expect(errs).toEqual([]);
});
test('K2 [대조] 합침 없는 행 끌기 — W=H 정확히 같을 때만 «□» · W−1 없음', async ({ page }) => {
  const s = await scene(page, { rows: 2 });
  await pickHost(page, s.host);
  const W = (await cell(page, s.host, 0, 2)).w;
  const [m1, sq] = await dragRow0(page, s.host, [W - 1, W]);
  expect({ m1: !!m1 && m1.h.includes('□'), sq: !!sq && sq.h.includes('□') }, `K2 W=${W}`).toEqual({ m1: false, sq: true });
  expect(s.errs).toEqual([]);
});
