/* frame-grid-9470-cell-magnet-resize.dom.spec.js — 현빈 13131 · 시트 0.9.15 94행(칸 자석 범위 넓힘) · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   칸 안 모든 블럭 · 이동 + 크기 늘리기 둘 다 · 칸 테두리 상하좌우 · 가운데 가로·세로 선 가까이 = 붙음 + 가이드 선(smart-guides 꼴) · ⌥ 끔 · 거리 = 화면 8px ÷ scale
 *   앞 판정: 이동 = 놓은 자리 정렬 값 저장(세로 = 블럭 하나일 때만) · 크기 늘리기 = 붙은 너비·높이 px 만 · 정렬 손 0
 *   R1~R5 에셋 모서리 손잡이(.asset-overlay-handle — 에셋은 모서리만) 진짜 끌기: 끄는 변을 칸 안쪽 그 변(또는 가운데 선)에서 화면 4px 모자라게 놓기 = 그 변에 딱(±1)
 *          · 저장 style.width/height = px · 블럭 align-self · 칸 data-justifyContent 그대로 · 놓기 전 .smart-guide 선 있음
 *   MV  에셋 하나 이동(HTML5 진짜 끌기) = 칸 왼 변 화면 4px 에 놓기 = 붙음 · 저장 align-self = start
 *   준비(evaluate): 2열 · 행 360px · 칸 A 에셋(150×100px · data-align/align-self + 칸 세로 = 끄는 변 맞은쪽 고정 · 움직일 자리) · 칸 B 사각형 360px(행 높이) · 고름 = 진짜 클릭 두 번 · ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const kind = (v) => (['flex-start', 'start'].includes(v) ? 'start' : ['flex-end', 'end'].includes(v) ? 'end' : v === 'center' ? 'center' : `?${v || ''}`);

async function scene(page, { zoom = 100, keepCalc = false, align = 'center', jc = null } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ zoom, keepCalc, align, jc }) => {
    window.applyZoom?.(zoom);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 16 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    window.deselectAll(); window.selectSection(sec); window._activeFrame = cells[0]; const b0 = new Set(c.querySelectorAll('.asset-block')); window.addAssetBlock(null);
    const a = [...c.querySelectorAll('.asset-block')].find((e) => !b0.has(e)); a.id = 'aX'; if (!keepCalc) { a.style.width = '150px'; a.style.height = '100px'; a.style.marginLeft = ''; a.style.marginRight = ''; a.dataset.align = align; a.style.alignSelf = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center'; }   // data-align 도(고르면 prop-asset.js:54 가 빈 data-align 을 center 로 덮음 · 네갭 인텔 D3·R5)
    if (jc) { cells[0].style.justifyContent = jc; cells[0].dataset.justifyContent = jc; }   // 칸 세로(끄는 변 맞은쪽 고정)   // 가로 가운데 · 칸 세로 기본 center → 네 변 다 칸 테두리에서 멂
    window.deselectAll(); window.selectSection(sec); window._activeFrame = cells[1]; const s0 = new Set(c.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle'); [...c.querySelectorAll('.shape-block')].find((e) => !s0.has(e)).style.height = '360px';
    h.dataset.gridRows = JSON.stringify([{ s: '360px' }]); window.applyFrameGrid(h);   // 행 최소 높이 360(세로 움직일 자리 · 사각형 높이에 기대지 않음 · 네갭 인텔 R4 [전제])
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); window.pushHistory?.();
    document.getElementById('aX').scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    return { host: id, a: cells[0].id };
  }, { zoom, keepCalc, align, jc });
  await settle(page);
  return { errs, ...ids };
}
const geo = (page, s) => page.evaluate(({ a }) => { const k = document.getElementById(a), cs = getComputedStyle(k), r = k.getBoundingClientRect(), sc = r.width / k.offsetWidth;
  const inner = { l: r.left + parseFloat(cs.paddingLeft) * sc, r: r.right - parseFloat(cs.paddingRight) * sc, t: r.top + parseFloat(cs.paddingTop) * sc, b: r.bottom - parseFloat(cs.paddingBottom) * sc };
  const e = document.getElementById('aX'), b = e.getBoundingClientRect();
  return { inner, cx: (inner.l + inner.r) / 2, cy: (inner.t + inner.b) / 2, blk: { l: b.left, r: b.right, t: b.top, b: b.bottom }, st: { w: e.style.width, h: e.style.height, as: e.style.alignSelf || '', jc: k.dataset.justifyContent || '' } }; }, s);
async function pick(page) {
  const r = await waitStableRect(page, '#aX');
  await page.mouse.click(r.cx, r.cy); await frames2(page); await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate(() => document.getElementById('aX').classList.contains('selected')), '[전제] 진짜 클릭 둘째 = 에셋 고름').toBe(true);
  return r;
}
/* 모서리 손잡이 dir 를 (dx, dy) 만큼 진짜 끌기 · 놓기 전 선 수 */
async function dragHandle(page, dir, dx, dy) {
  await page.evaluate(() => document.getElementById('aX')?.scrollIntoView({ block: 'center', inline: 'center' })); await frames2(page);   // 옛 빚 10 · OLD-DEBT-10-f5 · 지디 판 261216 — 줌 200% 에서 손잡이가 창 아래 하단 플로팅(#floating-panel) 밑(장면 탓) · dx 는 상대값
  const h = await waitStableRect(page, `#ss-handles-overlay .asset-overlay-handle.${dir}`);
  await page.mouse.move(h.cx, h.cy); await page.mouse.down(); await page.mouse.move(h.cx + dx / 2, h.cy + dy / 2, { steps: 5 });
  await page.mouse.move(h.cx + dx, h.cy + dy, { steps: 10 }); await frames2(page);
  const guide = await page.evaluate(() => document.querySelectorAll('.smart-guide').length);
  await page.mouse.up(); await frames2(page);
  return guide;
}

/* [이름, 손잡이, 끄는 변, 목표 변 좌표(g), 끝 좌표 dx/dy 만들기] — 끄는 변을 목표에서 화면 4px 모자라게 */
/* 지디 판정 ⓑ: 가운데 정렬 블럭 모서리 늘리기 = 양쪽으로(변 = 손 × 0.5) — 여기선 끄는 변 «맞은쪽»을 정렬로 고정해 변 = 손 1:1(네갭 인텔 R4·R5 [전제] 고침)
   [이름, 손잡이, 끄는 변, 목표, 손 움직임, 차림 { align(가로) · jc(칸 세로) }] */
const CASES = [
  ['R1 오른 변 = 칸 오른 테두리', 'se', 'r', (g) => g.inner.r, (g) => ({ dx: g.inner.r - 4 - g.blk.r, dy: 0 }), { align: 'left' }],
  ['R2 아래 변 = 칸 아래 테두리', 'se', 'b', (g) => g.inner.b, (g) => ({ dx: 0, dy: g.inner.b - 4 - g.blk.b }), { align: 'left', jc: 'flex-start' }],
  ['R3 왼 변 = 칸 왼 테두리', 'nw', 'l', (g) => g.inner.l, (g) => ({ dx: g.inner.l + 4 - g.blk.l, dy: 0 }), { align: 'right' }],
  ['R4 위 변 = 칸 위 테두리', 'nw', 't', (g) => g.inner.t, (g) => ({ dx: 0, dy: g.inner.t + 4 - g.blk.t }), { align: 'right', jc: 'flex-end' }],
  ['R5 오른 변 = 칸 가운데 세로 선', 'se', 'r', (g) => g.cx, (g) => ({ dx: g.cx - 4 - g.blk.r, dy: 0 }), { align: 'left' }],
];
for (const [name, dir, side, target, delta, dress] of CASES) {
  test(`${name} — 모서리 ${dir} 진짜 끌기 · 화면 4px 모자라게 = 붙음 · 저장 px · 정렬 손 0 · 선`, async ({ page }) => {
    const s = await scene(page, dress);
    await pick(page);
    const g = await geo(page, s), d = delta(g);
    expect(Math.abs(g.blk[side] - target(g)) > 8, `[전제] 끌기 전 ${side} 변이 목표에서 멂(${(g.blk[side] - target(g)).toFixed(0)}px)`).toBe(true);
    const guide = await dragHandle(page, dir, d.dx, d.dy);
    const g2 = await geo(page, s), gap = Math.abs(g2.blk[side] - target(g2));
    expect({ snapped: gap <= 1, wPx: /^\d+(\.\d+)?px$/.test(g2.st.w), hPx: /^\d+(\.\d+)?px$/.test(g2.st.h), as: g2.st.as, jc: g2.st.jc, guide: guide > 0 },
      `${name} 받음 변 차이 ${gap.toFixed(1)} · 저장 ${g2.st.w}×${g2.st.h} · align-self ${g2.st.as} · 칸 ${g2.st.jc} · 선 ${guide}`)
      .toEqual({ snapped: true, wPx: true, hPx: true, as: g.st.as, jc: g.st.jc, guide: true });
    expect(s.errs).toEqual([]);
  });
}
test('MV 에셋 하나 이동(HTML5 진짜 끌기) = 칸 왼 테두리 화면 4px 에 놓기 = 붙음 · 저장 align-self = start · 선', async ({ page }) => {
  const s = await scene(page);
  const r = await pick(page);
  const g = await geo(page, s);
  expect(g.blk.l - g.inner.l > 8, '[전제] 끌기 전 에셋 왼 변이 칸 왼 테두리에서 멂').toBe(true);
  const tx = r.cx + (g.inner.l + 4 - g.blk.l), ty = r.cy;
  await page.mouse.move(r.cx, r.cy); await page.mouse.down(); await page.mouse.move(r.cx + 6, r.cy + 6, { steps: 3 });
  await page.mouse.move(tx, ty, { steps: 14 }); await frames2(page); await page.mouse.move(tx, ty + 0.5); await frames2(page);
  const guide = await page.evaluate(() => document.querySelectorAll('.smart-guide').length);
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
  const g2 = await geo(page, s);
  expect({ as: kind(g2.st.as), snapped: Math.abs(g2.blk.l - g2.inner.l) <= 1, guide: guide > 0 }, `MV 받음 align-self ${g2.st.as} · 왼 차이 ${(g2.blk.l - g2.inner.l).toFixed(1)} · 선 ${guide}`).toEqual({ as: 'start', snapped: true, guide: true });
  expect(s.errs).toEqual([]);
});

/* 지디 94 ff5a7cffa 읽음 덧(대성 261208) — ② 패딩 제외 calc 에셋을 칸 안에서 손잡이로 늘리면 px = 사용자 손 동작이라 OK(단언으로 박음) ③ 줌 40·200 화면 거리 같음(크기 늘리기) */
test('RX2 칸에 넣은 그대로(패딩 제외 calc) 에셋 · se 손잡이 진짜 끌기 = 저장 width px 로 바뀜(사용자 손 동작 = OK)', async ({ page }) => {
  const s = await scene(page, { keepCalc: true });
  const w0 = await page.evaluate(() => document.getElementById('aX').style.width);
  expect(/^calc\(/.test(w0), `[전제] 넣은 그대로 = calc 꼴(받음 ${w0})`).toBe(true);
  await pick(page);
  await dragHandle(page, 'se', -40, 0);
  const w1 = await page.evaluate(() => document.getElementById('aX').style.width);
  expect(/^\d+(\.\d+)?px$/.test(w1), `RX2 손잡이 뒤 저장 width = px(받음 ${w1})`).toBe(true);
  expect(s.errs).toEqual([]);
});
for (const zoom of [40, 200]) {
  test(`RX3 줌 ${zoom}% — 오른 변을 칸 오른 테두리 화면 4px 모자라게 = 붙음 · 화면 14px = 안 붙음`, async ({ page }) => {
    const s = await scene(page, { zoom, align: 'left' });
    await pick(page);
    let g = await geo(page, s);
    await dragHandle(page, 'se', g.inner.r - 14 - g.blk.r, 0);
    g = await geo(page, s);
    expect(Math.abs(g.blk.r - g.inner.r) > 10, `RX3 ${zoom}% 14px = 안 붙음(차이 ${(g.inner.r - g.blk.r).toFixed(1)})`).toBe(true);
    await dragHandle(page, 'se', g.inner.r - 4 - g.blk.r, 0);
    g = await geo(page, s);
    expect(Math.abs(g.blk.r - g.inner.r) <= 1, `RX3 ${zoom}% 4px = 붙음(차이 ${(g.inner.r - g.blk.r).toFixed(1)})`).toBe(true);
    expect(s.errs).toEqual([]);
  });
}
