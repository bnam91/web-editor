/* ng-151-magnet-zoom200.dom.spec.js — #151 NEWGRID-MAGNET-ZOOM200-01 지킴(ⓐ 이미 고쳐짐 · 바탕 ×1 R1 줌 200 첫 열 573 = 둘째 573 · K1 줌 100 286.5 = 286.5 · 192 앞 · intel-탑-b-245 · 탑-b 261219 · 바탕 ng e80467f8d · 앱 0)
 *   원문(탑-b 줄): 칸 크기 자석 — 줌 200% 에서 4px 모자람이 안 붙음
 *   앱 자석 = 열 경계 끌기 _onGutterDown(frame-grid.js) · 붙는 거리 = 화면 CELL_SNAP_SCREEN_PX(8) · 후보 = 두 칸 50:50 등
 *   장면: 새 그리드 3×1 · 열 1fr 2fr 1fr(짝 열 0+1 = 3/4 · 50:50 자리 = 첫 열 +W/8) · 그리드 진짜 클릭 → 경계 0 진짜 끌기 = 50:50 자리보다 «화면 6px» 모자라게(캔버스 = 6/줌)
 *   R1 줌 200 — 화면 6px 모자람 = 붙음(첫 열 = 둘째 열 ±0.5)
 *   K1 [대조] 줌 100 — 같은 화면 6px 모자람 = 붙음
 *   고정 대기 0 · 진짜 끌기 */
const { test, expect } = require('@playwright/test');
const { waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');
const { frames2, settle, scene, pickHost } = require('./_ng-clip-scene.js');

const widths = (page, s) => page.evaluate((cells) => cells.map((id) => document.getElementById(id).getBoundingClientRect().width), s.cells);
for (const [name, zoom] of [['R1 ★줌 200', 200], ['K1 [대조] 줌 100', 100]]) {
  test(`${name} — 50:50 자리 화면 6px 앞에서 놓음 = 자석 붙음(첫 열 = 둘째 열)`, async ({ page }) => {
    const s = await scene(page, { cols: 3, rows: 1 });
    await page.evaluate(({ h, zoom }) => { const e = document.getElementById(h); e.dataset.gridCols = JSON.stringify([{ s: '1fr' }, { s: '2fr' }, { s: '1fr' }]); window.applyFrameGrid(e);
      window.applyZoom?.(zoom); e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      /* 줌 = #canvas-scaler 옮김(pan) — scrollIntoView 가 가로를 못 옮겨 줌 200 첫 칸이 왼 패널 밑(×1 첫 판 [전제] 빨) → 경계 0 을 두 패널 사이 가운데로 pan */
      const L = document.getElementById('panel-left')?.getBoundingClientRect().right ?? 0, R = document.getElementById('panel-right')?.getBoundingClientRect().left ?? innerWidth;
      const k0 = [...e.children].filter((k) => window.isFrameGridCell?.(k)).sort((p, q) => p.dataset.gc - q.dataset.gc)[0], p0 = window.getPanOffset();
      window.setPanOffset(p0.x + (L + R) / 2 - k0.getBoundingClientRect().right, p0.y); }, { h: s.host, zoom });
    await settle(page);
    const w0 = await widths(page, s);
    const dx = (w0[1] - w0[0]) / 2 - 6;   // 화면 px — 50:50 자리(두 열 같음)까지 남은 거리 − 6
    await pickHost(page, s, 0);
    const q = '#ss-handles-overlay .fg-gutter[data-axis="col"][data-i="0"]';
    const g = await waitStableRect(page, q);
    expect(await page.evaluate(({ x, y, q }) => document.elementFromPoint(x, y) === document.querySelector(q), { x: g.cx, y: g.cy, q }), `[전제] 누를 점 = ${q}`).toBe(true);
    await page.mouse.move(g.cx, g.cy); await page.mouse.down(); await page.mouse.move(g.cx + dx / 2, g.cy, { steps: 5 }); await page.mouse.move(g.cx + dx, g.cy, { steps: 8 }); await page.mouse.up();
    await frames2(page); await settle(page);
    const w1 = await widths(page, s);
    console.log('#151', name, JSON.stringify({ zoom, w0, dx, w1 }));
    expect(w0[1] - w0[0] > 40, `[전제] 둘째 열이 넓음(${w0.join(' · ')})`).toBe(true);
    expect(Math.abs(w1[0] - w1[1]) <= 0.5, `${name} 첫 열 ${w1[0]} = 둘째 열 ${w1[1]}(화면 6px 모자람 = 자석)`).toBe(true);
    expect(s.errs).toEqual([]);
  });
}
