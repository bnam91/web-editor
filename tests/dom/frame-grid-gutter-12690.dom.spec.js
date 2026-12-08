/* frame-grid-gutter-12690.dom.spec.js — 현빈 12690(지디 · 탑) 새 그리드 «칸 사이 선(거터) 끌어 열 폭·행 높이»
 *  옛 그리드 = overlay-handles.js _onGridColMouseDown/_onGridRowMouseDown · 새 그리드 = frame-grid.js frameGridHandlesCreate(:526-529) · _onGutterDown
 *  까닭(정적 읽기 1차): 거터는 showFrameHandles(ss) → frameGridHandlesCreate(overlay, ss) 에서 ss 가 «호스트»일 때만 선다 · 칸을 고르면 ss = 칸 → 거터 0
 *    (frame-grid-p2a:407 은 showFrameHandles(host) 를 손으로 불러 사람 길을 안 쟀다)
 *  G1 실클릭: 그리드 한 번 = 호스트 · 한 번 더 = 칸 → 칸 고른 채 거터 선다 → 열 거터 +60 = 첫 열 폭 +60 · 행 거터 +40 = 첫 행 높이 +40 · ⌘Z 한 칸씩
 *  G2 바깥 변(지디 «하나로» · 탑 최종): 호스트 고름(레이어 패널 줄 누름) = 네갭 변 손잡이(7×7 · z98)가 그 자리 이김 · 거터는 그 7px 밖에서 끌림
 *     열 거터 위 끝 = n 손잡이 · 행 거터 오른 끝 = e 손잡이 · 끝 거터(아래) 가운데 = s 손잡이 · 각 7px 밖 = 거터(끌면 칸 폭/행 높이)
 *  ⛔waitForTimeout 0 · 조건 대기만 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  /* 장면 = 실사용 크기(단언 바꿈 아님) — 지혜맥 GDIAG(대성 · 0704c2a53): 첫 배율 ≈0.4 · 행 14px 14px → 호스트 화면 318×11 · 행 하나 ≈5.6px 에 행 거터 둘(h 8)·열 거터(h 11)가 겹쳐 열 거터가 이길 자리 0
     → 줌 100(applyZoom + waitZoomSettled · 네갭 resize8 꼴) + 최소 행 40(fill 52fd6b990 merge · 12688)
     알려진 한계(이번 손 0 · 탑·대성 판정): 작은 줌·작은 행에선 교차가 거터 폭(8)보다 좁아 행 거터가 덮는다 — 옛 그리드도 열 먼저·행 나중 같은 z97(overlay-handles.js :2472 · :2559) */
  await page.evaluate(() => window.applyZoom(100)); await waitZoomSettled(page, 100);
  const host = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2 }); window.deselectAll(); window._activeFrame = null;
    document.getElementById(id).scrollIntoView({ block: 'center' });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return id;
  });
  return { errs, host };
}
const tracks = (page, host) => page.evaluate((host) => { const cs = getComputedStyle(document.getElementById(host)); const p = (s) => s.split(/\s+/).map(parseFloat); return { cols: p(cs.gridTemplateColumns), rows: p(cs.gridTemplateRows) }; }, host);
const boxOf = (page, host) => page.evaluate((host) => { const r = document.getElementById(host).getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, k: r.width / document.getElementById(host).offsetWidth }; }, host);
const gutters = (page) => page.evaluate(() => [...document.querySelectorAll('#ss-handles-overlay .fg-gutter')].map((g) => { const r = g.getBoundingClientRect(); return { ax: g.dataset.axis, i: +g.dataset.i, end: g.classList.contains('fg-gutter-end'), l: r.left, t: r.top, r: r.right, b: r.bottom }; }));
const topAt = (page, x, y) => page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.classList.contains('fg-gutter') ? `gutter:${e.dataset.axis}${e.classList.contains('fg-gutter-end') ? ':end' : ''}` : e.classList.contains('ss-resize-handle') ? `handle:${e.dataset.dir}` : (e.id || e.className || e.tagName)) : null; }, [x, y]);
async function drag(page, x, y, dx, dy) { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 3 }); await page.mouse.move(x + dx, y + dy, { steps: 3 }); await page.mouse.up(); }

test('G1 칸 고른 채 거터 선다 · 열 거터 +60 = 첫 열 +60 · 행 거터 +40 = 첫 행 +40 · ⌘Z 한 칸씩', async ({ page }) => {
  const { errs, host } = await setup(page);
  const b = await boxOf(page, host);
  await page.mouse.click(b.x + b.w / 4, b.y + b.h / 4);   // 한 번 = 호스트
  await page.mouse.click(b.x + b.w / 4, b.y + b.h / 4);   // 한 번 더 = 칸(들어감)
  const sel = await page.evaluate((host) => { const a = window._activeFrame; return a ? (a.id === host ? 'host' : (a.dataset.gridCell === 'true' ? 'cell' : a.className)) : null; }, host);
  expect(sel, '[전제] 두 번 누름 = 칸 고름').toBe('cell');
  const g = await gutters(page);
  expect(g.filter((x) => !x.end).map((x) => x.ax + x.i).sort(), '★칸 고른 채 = 그 그리드 경계 거터(열 0 · 행 0)').toEqual(['col0', 'row0']);
  const t0 = await tracks(page, host);
  /* 누름 점 = 열 거터 가운데 · 첫 행 띠 가운데(행 거터와 교차 밖) — 지혜맥 첫 판(대성): 옛 점(위에서 1/4)이 행 거터 위였다(잰 gutter:row) = 자 탓 */
  const rg = g.find((x) => x.ax === 'row' && !x.end);
  const col = g.find((x) => x.ax === 'col' && !x.end), cx = (col.l + col.r) / 2, cy = (col.t + rg.t) / 2;
  expect(cy < rg.t && cy > col.t, `[자] 누름 점이 행 거터(${Math.round(rg.t)}~${Math.round(rg.b)}) 밖 · 열 거터 안`).toBe(true);
  expect(await topAt(page, cx, cy), '★열 거터가 맨 위(누름을 받음)').toBe('gutter:col');
  await drag(page, cx, cy, 60, 0);
  const t1 = await tracks(page, host);
  expect(Math.abs(t1.cols[0] - (t0.cols[0] + 60 / b.k)), `★첫 열 +60(${t0.cols[0]} → ${t1.cols[0]})`).toBeLessThan(2);
  expect(Math.abs(t1.cols[0] + t1.cols[1] - (t0.cols[0] + t0.cols[1])), '두 열 합 그대로').toBeLessThan(2);
  const g1 = await gutters(page);
  const cg = g1.find((x) => x.ax === 'col' && !x.end);
  const row = g1.find((x) => x.ax === 'row' && !x.end), rx = (row.l + cg.l) / 2, ry = (row.t + row.b) / 2;   // 첫 열 띠 가운데(열 거터와 교차 밖)
  expect(rx < cg.l && rx > row.l, '[자] 누름 점이 열 거터 밖 · 행 거터 안').toBe(true);
  expect(await topAt(page, rx, ry), '★행 거터가 맨 위').toBe('gutter:row');
  await drag(page, rx, ry, 0, 40);
  const t2 = await tracks(page, host);
  expect(Math.abs(t2.rows[0] - (t1.rows[0] + 40 / b.k)), `★첫 행 +40(${t1.rows[0]} → ${t2.rows[0]})`).toBeLessThan(2);
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => Math.round((await tracks(page, host)).rows[0]), { message: '⌘Z 한 칸 = 행 되돌림' }).toBe(Math.round(t1.rows[0]));
  expect(Math.abs((await tracks(page, host)).cols[0] - t1.cols[0]), '⌘Z 한 칸 = 열은 그대로').toBeLessThan(2);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G2 호스트 고름 — 바깥 변 가운데 7px = 변 손잡이 · 그 7px 밖 = 거터(끌면 칸 폭·행 높이)', async ({ page }) => {
  const { errs, host } = await setup(page);
  const b = await boxOf(page, host);
  /* 호스트 고르는 사람 길 = 레이어 패널 그 줄 누름 — 지혜맥 첫 판(대성 · A·B 둘 다): 캔버스 한 번 누름 = 칸 고름(cellOnly)이라 [전제] 가 졌다 = 장면 탓 */
  await page.evaluate(() => window.buildLayerPanel?.());
  const item = await page.evaluateHandle((host) => { const it = document.getElementById(host)._layerItem; it?.scrollIntoView({ block: 'center' }); return it; }, host);
  await item.asElement().click();
  await expect.poll(() => page.evaluate((host) => window._activeFrame?.id === host && !!document.querySelector('#ss-handles-overlay .ss-resize-handle.n'), host), { message: '[전제] 레이어 줄 누름 = 호스트 고름 · 변 손잡이 섬' }).toBe(true);
  await page.evaluate((host) => document.getElementById(host).scrollIntoView({ block: 'center' }), host);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const hs = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#ss-handles-overlay .ss-resize-handle')].map((h) => { const r = h.getBoundingClientRect(); return [h.dataset.dir, { l: r.left, t: r.top, r: r.right, b: r.bottom }]; })));
  expect(Object.keys(hs).sort(), '[전제] 네갭 변 손잡이 넷 있음').toEqual(expect.arrayContaining(['n', 's', 'e', 'w']));
  const g = await gutters(page);
  const col = g.find((x) => x.ax === 'col' && !x.end), row = g.find((x) => x.ax === 'row' && !x.end), end = g.find((x) => x.end);
  const mid = (h) => [(h.l + h.r) / 2, (h.t + h.b) / 2];
  /* 7px 안 = 변 손잡이 */
  expect(await topAt(page, ...mid(hs.n)), '★n 가운데 = 변 손잡이').toBe('handle:n');
  expect(await topAt(page, ...mid(hs.e)), '★e 가운데 = 변 손잡이').toBe('handle:e');
  expect(await topAt(page, ...mid(hs.s)), '★s 가운데(끝 거터 겹침) = 변 손잡이').toBe('handle:s');
  /* 7px 밖 = 거터 · 끌면 칸 */
  const t0 = await tracks(page, host);
  const cx = (col.l + col.r) / 2, cy = Math.max(hs.n.b, col.t) + 2;
  expect(await topAt(page, cx, cy), '★열 거터 위 끝 · n 7px 밖 = 거터').toBe('gutter:col');
  await drag(page, cx, cy, 30, 0);
  const t1 = await tracks(page, host);
  expect(Math.abs(t1.cols[0] - (t0.cols[0] + 30 / b.k)), `★n 밖 끌기 = 첫 열 +30(${t0.cols[0]} → ${t1.cols[0]})`).toBeLessThan(2);
  const rx = Math.min(hs.e.l, row.r) - 2, ry = (row.t + row.b) / 2;
  expect(await topAt(page, rx, ry), '★행 거터 오른 끝 · e 7px 밖 = 거터').toBe('gutter:row');
  await drag(page, rx, ry, 0, 20);
  const t2 = await tracks(page, host);
  expect(Math.abs(t2.rows[0] - (t1.rows[0] + 20 / b.k)), `★e 밖 끌기 = 첫 행 +20(${t1.rows[0]} → ${t2.rows[0]})`).toBeLessThan(2);
  const g2 = await gutters(page), end2 = g2.find((x) => x.end);
  const ex = hs.s.r + 2, ey = (end2.t + end2.b) / 2;
  expect(await topAt(page, ex, ey), '★끝 거터 · s 7px 밖 = 끝 거터').toBe('gutter:row:end');
  await drag(page, ex, ey, 0, 20);
  const t3 = await tracks(page, host);
  expect(Math.abs(t3.rows[1] - (t2.rows[1] + 20 / b.k)), `★끝 거터 끌기 = 마지막 행 +20(${t2.rows[1]} → ${t3.rows[1]})`).toBeLessThan(2);
  expect(end, '[전제] 끝 거터 있음').toBeTruthy();
  expect(errs, errs.join(' | ')).toEqual([]);
});
