/* frame-grid-9470-cell-magnet.dom.spec.js — 현빈 13125 · 시트 0.9.15 NEWGRID-CELL-TEXT-MAGNET-SNAP-01 · 지디 안 OK(대성 261208) · 빨강 = 샤샤(13086) · 고침 = 네갭 · Evaluator 미카사
 *   새 그리드 칸 안 글 블럭을 끌 때 칸 안쪽 가장자리·가운데 가까이 = 자석 붙기(새 기능 · 옛 그리드에도 없음 → 지금은 다 빨강 기대)
 *   지디 안: ⓐ 가로 = 늘 · 세로 = 칸에 블럭 하나일 때만 ⓑ 거리 = 화면 8px ÷ scale(smart-guides SNAP 상수 재사용) · ⌥ = 끔 · 가이드 선(smart-guide 꼴)
 *            놓은 자리 = 정렬 값 저장 — 가로 = 블럭 style.alignSelf · 세로 = 칸 data-justifyContent
 *   «가까이» = 끄는 블럭 상자의 그 변(또는 가운데)이 칸 안쪽(패딩 뺀) 그 변(가운데)에서 화면 4px(붙음) / 화면 14px(안 붙음 · 대조) — 잡은 점과 블럭 상자 사이 거리 그대로 옮김
 *   준비(evaluate): 2열 그리드 · 칸 A 글 tA(너비 120px · 가로 움직일 자리) · 칸 B 높은 사각형(행 높이 = 세로 움직일 자리) · 길 = 진짜 클릭 두 번 tA 고름 → page.mouse 진짜 끌기(HTML5)
 * ⛔고정 대기 0 · 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-cell-magnet.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const START = ['flex-start', 'start'], END = ['flex-end', 'end'];
const kind = (v) => (START.includes(v) ? 'start' : END.includes(v) ? 'end' : v === 'center' ? 'center' : `?${v || ''}`);

async function scene(page, { zoom = 100, two = false, jc = null } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ zoom, two, jc }) => {
    window.applyZoom?.(zoom);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 16 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    const put = (k, fn, nid) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = cells[k]; const before = new Set(c.querySelectorAll('.text-block, .shape-block')); fn(); const n = [...c.querySelectorAll('.text-block, .shape-block')].find((e) => !before.has(e)); n.id = nid; return n; };
    put(0, () => window.addTextBlock('body', { content: '자석 글' }), 'tA').style.width = '120px';
    if (two) put(0, () => window.addTextBlock('body', { content: '둘째 글' }), 'tA2').style.width = '120px';
    put(1, () => window.addShapeBlock('rectangle'), 'tall').style.height = '360px';
    h.dataset.gridRows = JSON.stringify([{ s: '360px' }]); window.applyFrameGrid(h);   // 행 최소 높이 360(세로 움직일 자리 · 사각형 높이에 기대지 않음 · 네갭 인텔 R4 [전제])
    if (jc) { cells[0].style.justifyContent = jc; cells[0].dataset.justifyContent = jc; }
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); window.pushHistory?.();
    return { host: id, a: cells[0].id };
  }, { zoom, two, jc });
  await settle(page);
  /* M5 차례 기댐 고침(지디 15:28 · 샤샤 지혜 진단 261211): 스크롤은 applyZoom 이 자리 잡은 «뒤»(settle 뒤) — 앞에서 하면 식은 일꾼 첫 시험(줌 200)에서
     줌 전 배치로 스크롤돼 tA 가 왼쪽 레이어 패널(#layers-section-body) 밑에 남음 → 진짜 클릭이 패널에 떨어짐(데워진 일꾼에선 우연히 초록) */
  await page.evaluate(() => document.getElementById('tA').scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }));   // 줌 200% 에서도 tA 가 화면 안(네갭 인텔 M5 [전제])
  await settle(page);
  return { errs, ...ids };
}
const geo = (page, s) => page.evaluate(({ a }) => { const k = document.getElementById(a), cs = getComputedStyle(k), r = k.getBoundingClientRect(), sc = r.width / k.offsetWidth;
  const pl = parseFloat(cs.paddingLeft) * sc, pr = parseFloat(cs.paddingRight) * sc, pt = parseFloat(cs.paddingTop) * sc, pb = parseFloat(cs.paddingBottom) * sc;
  const t = document.getElementById('tA').getBoundingClientRect();
  return { inner: { l: r.left + pl, r: r.right - pr, t: r.top + pt, b: r.bottom - pb }, blk: { l: t.left, r: t.right, t: t.top, b: t.bottom, w: t.width, h: t.height } }; }, s);
const saved = (page, s) => page.evaluate(({ a }) => ({ h: document.getElementById('tA').style.alignSelf || '', v: document.getElementById(a).dataset.justifyContent || '' }), s);

/* tA 를 골라(진짜 클릭 두 번) 끌어 블럭 상자를 «want»(화면 좌표의 블럭 왼·위) 에 오게 놓음 · alt = ⌥ 누른 채 · guide = 놓기 전 smart-guide 선 수 돌려줌 */
async function dragTA(page, want, { alt = false } = {}) {
  const r = await waitStableRect(page, '#tA');
  /* [전제] 누를 점 = tA 의 캔버스 자리(패널·덮개 밖 아님) — 맨 위 요소가 tA 거나 tA 를 품은 칸·호스트(B안 덮개 = 드릴 전엔 호스트가 받음) */
  expect(await page.evaluate(({ x, y }) => { const t = document.getElementById('tA'), h = document.elementFromPoint(x, y); return !!h && (h === t || t.contains(h) || h.contains(t)); }, { x: r.cx, y: r.cy }), '[전제] tA 가운데 elementFromPoint = tA 줄기(레이어 패널 등 아님)').toBe(true);
  await page.mouse.click(r.cx, r.cy); await frames2(page); await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate(() => document.getElementById('tA').classList.contains('selected')), '[전제] 진짜 클릭 둘째 = tA 고름').toBe(true);
  const b = await page.evaluate(() => document.getElementById('tA').getBoundingClientRect().toJSON());
  const ox = r.cx - b.left, oy = r.cy - b.top, tx = want.x + ox, ty = want.y + oy;
  if (alt) await page.keyboard.down('Alt');
  await page.mouse.move(r.cx, r.cy); await page.mouse.down(); await page.mouse.move(r.cx + 6, r.cy + 6, { steps: 3 });
  await page.mouse.move(tx, ty, { steps: 14 }); await frames2(page); await page.mouse.move(tx, ty + 0.5); await frames2(page);
  const guide = await page.evaluate(() => document.querySelectorAll('.smart-guide').length);
  await page.mouse.up(); if (alt) await page.keyboard.up('Alt');
  await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
  return guide;
}
const midY = (g) => (g.inner.t + g.inner.b) / 2 - g.blk.h / 2, midX = (g) => (g.inner.l + g.inner.r) / 2 - g.blk.w / 2;

for (const [name, fx, want] of [['왼', (g) => g.inner.l + 4, 'start'], ['가운데', (g) => midX(g) + 4, 'center'], ['오른', (g) => g.inner.r - 4 - g.blk.w, 'end']]) {
  test(`M1 가로 ${name} — 칸 안쪽 ${name} 화면 4px 에 놓기 = 붙음 · 가이드 선 · 저장 align-self = ${want}`, async ({ page }) => {
    const s = await scene(page, {});
    const g = await geo(page, s);
    const guide = await dragTA(page, { x: fx(g), y: g.blk.t });
    const v = await saved(page, s), g2 = await geo(page, s);
    const edge = want === 'start' ? Math.abs(g2.blk.l - g2.inner.l) : want === 'end' ? Math.abs(g2.inner.r - g2.blk.r) : Math.abs((g2.blk.l + g2.blk.r) / 2 - (g2.inner.l + g2.inner.r) / 2);
    expect({ h: kind(v.h), snapped: edge <= 1, guide: guide > 0 }, `M1 ${name} 받음 align-self=${v.h} · 변 차이 ${edge.toFixed(1)} · 선 ${guide}`).toEqual({ h: want, snapped: true, guide: true });
    expect(s.errs).toEqual([]);
  });
}
for (const [name, fy, want, jc0] of [['위', (g) => g.inner.t + 4, 'start', null], ['가운데', (g) => midY(g) + 4, 'center', 'flex-start'], ['아래', (g) => g.inner.b - 4 - g.blk.h, 'end', null]]) {
  test(`M2 세로 ${name} — 칸에 블럭 하나 · 칸 안쪽 ${name} 화면 4px 에 놓기 = 붙음 · 저장 칸 data-justifyContent = ${want}`, async ({ page }) => {
    const s = await scene(page, { jc: jc0 });
    const v0 = await saved(page, s);
    expect(kind(v0.v) !== want, `[전제] 놓기 전 칸 세로 = ${v0.v}(바뀌는지 보려면 달라야)`).toBe(true);
    const g = await geo(page, s);
    await dragTA(page, { x: g.blk.l, y: fy(g) });
    expect(kind((await saved(page, s)).v), `M2 ${name} 칸 data-justifyContent`).toBe(want);
    expect(s.errs).toEqual([]);
  });
}
test('M3 칸에 블럭 둘 = 세로 안 붙음(칸 data-justifyContent 그대로) · 가로는 붙음', async ({ page }) => {
  const s = await scene(page, { two: true });
  const v0 = await saved(page, s), g = await geo(page, s);
  await dragTA(page, { x: g.inner.l + 4, y: g.inner.t + 4 });
  const v = await saved(page, s);
  expect({ v: v.v, h: kind(v.h) }, 'M3 세로 그대로 · 가로 = 왼').toEqual({ v: v0.v, h: 'start' });
  expect(s.errs).toEqual([]);
});
test('M4 ⌥ 누른 채 끌기 = 안 붙음(align-self · data-justifyContent 그대로 · 선 0)', async ({ page }) => {
  const s = await scene(page, {});
  const v0 = await saved(page, s), g = await geo(page, s);
  const guide = await dragTA(page, { x: g.inner.l + 4, y: g.inner.t + 4 }, { alt: true });
  expect({ ...(await saved(page, s)), guide }, 'M4 ⌥ = 저장 값 그대로 · 선 0').toEqual({ ...v0, guide: 0 });
  expect(s.errs).toEqual([]);
});
for (const zoom of [40, 200]) {
  test(`M5 줌 ${zoom}% — 화면 4px = 붙음 · 화면 14px = 안 붙음(거리 = 화면 8px ÷ scale)`, async ({ page }) => {
    const s = await scene(page, { zoom });
    let g = await geo(page, s);
    await dragTA(page, { x: g.inner.l + 14, y: g.blk.t });
    const far = await saved(page, s);
    expect(kind(far.h) !== 'start', `M5 ${zoom}% 화면 14px = 안 붙음 · 받음 ${far.h}`).toBe(true);
    g = await geo(page, s);
    await dragTA(page, { x: g.inner.l + 4, y: g.blk.t });
    expect(kind((await saved(page, s)).h), `M5 ${zoom}% 화면 4px = 왼에 붙음`).toBe('start');
    expect(s.errs).toEqual([]);
  });
}

/* 지디 94 ff5a7cffa 읽음 덧 ① — 붙여 옮긴 뒤 진짜 키 ⌘Z 한 번 = 옮김 전으로 한 번에(끌기 이력 + 칸 자석 이력이 두 칸이면 빨강 · 지디 기본 = squashHistorySince 로 합침) */
test('MZ 왼 변에 붙여 옮긴 뒤 진짜 ⌘Z 한 번 = 옮김 전 저장본과 같음(이력 한 칸)', async ({ page }) => {
  const s = await scene(page, {});
  const ser0 = await page.evaluate(() => window.getSerializedCanvas()), g = await geo(page, s);
  await dragTA(page, { x: g.inner.l + 4, y: g.blk.t });
  expect(kind((await saved(page, s)).h), '[전제] 붙음 = 왼').toBe('start');
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await frames2(page);
  await page.keyboard.press('Meta+z'); await frames2(page);
  expect(await page.evaluate(() => window.getSerializedCanvas()) === ser0, 'MZ ⌘Z 한 번 = 옮김 전(두 칸이면 남은 한 칸이 보임)').toBe(true);
  expect(s.errs).toEqual([]);
});
