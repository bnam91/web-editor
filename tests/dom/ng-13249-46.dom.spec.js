/* ng-13249-46.dom.spec.js — 13249 ④ 레이어 일괄 접기 · ⑥ 칸 고스트·자석 12(goal 9 · 대성 261210 · 판정 원문 QUEUE-대성 «13249 순서» · NG-13249-REST.md · 패치 근거 NG-13249-④.patch·⑥.patch · 바탕 통합 a7ab82473 = L1·L2·L3·G1·G2 빨강 기대) · 시험 = 샤샤
 *   ④(REST.md 14행 원문 · 대성 고침 261210) L1 새 그리드 줄 꺾쇠 ⌥클릭 = 아래 칸 줄 다 접힘(먼저 맨 클릭으로 다 펼쳐 둠) · L2 다시 ⌥클릭 = 다 펼침
 *     L3 ⌥L = 고른 것(그리드) 아래 전부 접기 · L4 [지킴] 맨 클릭(⌥ 없이) = 그 줄만 · 보통 프레임·옛 그리드 줄 무변(관리자 아님 영향 0)
 *   ⑥ G1 칸 안 글 끄는 «중에만» 칸 경계 고스트(.fg-ghost-line) 보임 · 놓으면 0
 *     G2 칸 자석 12px — 칸 안쪽 왼 변에서 화면 10px(옛 8 밖 · 새 12 안)에 놓기 = 붙음(align-self start)
 *     G3 [지킴] 끌지 않을 때 고스트 0 · 보통 프레임 안 글 끌기 중 고스트 0(관리자 아님 영향 0)
 *   길 = 진짜 클릭·⌥클릭·진짜 끌기(HTML5 · frame-grid-9470-cell-magnet dragTA 꼴) · 관리자 = _ng-admin.js
 * ⛔고정 대기 0 · 공유 하네스 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

/* ── ④ 레이어 ── */
async function layerScene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const fresh = async (fn, sel, into = null) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = into; const b = new Set(c.querySelectorAll(sel)); await fn(); return [...c.querySelectorAll(sel)].find((e) => !b.has(e)); };
    const f = await fresh(() => window.addFrameBlock(), '.frame-block'); f.id = f.id || 'l4f';
    await fresh(() => window.addTextBlock('body', { content: '프레임 글' }), '.text-block', f);
    const og = await fresh(() => window.addGridBlock?.(), '.grid-block'); if (og) og.id = og.id || 'l4g';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const host = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, cellPad: 8 }); const h = document.getElementById(host);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).map((k) => k.id);
    for (const id of cells) await fresh(() => window.addTextBlock('body', { content: '칸 글' }), '.text-block', document.getElementById(id));   // 칸 줄에 꺾쇠가 서게(자식 있음)
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel?.();
    return { host, cells, frame: f.id, oldGrid: og ? og.id : null };
  });
  await frames2(page);
  return { errs, ...s };
}
/* 그 블럭의 레이어 묶음 줄 · 꺾쇠 · 접힘 */
const grp = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); const g = [...document.querySelectorAll('#layer-panel-body .layer-row-group')].find((x) => x._dragTarget === e);
  if (!g) return null; const ch = g.querySelector(':scope > .layer-row-header .layer-chevron, :scope > * .layer-chevron'); const r = ch?.getBoundingClientRect();
  return { collapsed: g.classList.contains('collapsed'), ch: r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null }; }, id);
const folds = (page, ids) => page.evaluate((ids) => Object.fromEntries(ids.map((id) => { const e = document.getElementById(id); const g = [...document.querySelectorAll('#layer-panel-body .layer-row-group')].find((x) => x._dragTarget === e);
  return [id, g ? (g.classList.contains('collapsed') ? 'closed' : 'open') : 'none']; })), ids);
async function chevronClick(page, id, alt) {
  const g = await grp(page, id); expect(g && g.ch, `[전제] ${id} 레이어 꺾쇠 보임`).toBeTruthy();
  if (alt) await page.keyboard.down('Alt'); await page.mouse.click(g.ch.x, g.ch.y); if (alt) await page.keyboard.up('Alt'); await frames2(page);
}

async function openAll(page, s) {   // 그리드·칸 줄 다 펼침(맨 클릭 · 차림)
  if ((await grp(page, s.host)).collapsed) await chevronClick(page, s.host, false);
  for (const c of s.cells) if ((await grp(page, c))?.collapsed) await chevronClick(page, c, false);
  expect(Object.values(await folds(page, [s.host, ...s.cells])), '[전제] 그리드·칸 줄 다 펼침(맨 클릭)').toEqual(['open', 'open', 'open']);
}
const all = (s, v) => Object.fromEntries([s.host, ...s.cells].map((id) => [id, v]));
test('L1·L2 새 그리드 줄 꺾쇠 ⌥클릭 = 아래 칸 줄 다 접힘 · 다시 ⌥클릭 = 다 펼침', async ({ page }) => {
  const s = await layerScene(page);
  await openAll(page, s);
  await chevronClick(page, s.host, true);
  const l1 = await folds(page, [s.host, ...s.cells]);
  await chevronClick(page, s.host, true);
  const l2 = await folds(page, [s.host, ...s.cells]);
  expect({ l1, l2 }, 'L1 ⌥ = 다 접힘 · L2 다시 ⌥ = 다 펼침').toEqual({ l1: all(s, 'closed'), l2: all(s, 'open') });
  expect(s.errs).toEqual([]);
});
test('L3 ⌥L = 고른 것(새 그리드) 아래 전부 접기', async ({ page }) => {
  const s = await layerScene(page);
  await openAll(page, s);
  const p = await page.evaluate((c) => { const r = document.getElementById(c).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height - 6 }; }, s.cells[0]);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await page.evaluate((h) => window._activeFrame?.id === h && document.getElementById(h).classList.contains('selected'), s.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Alt+KeyL'); await frames2(page);
  expect(await folds(page, [s.host, ...s.cells]), 'L3 ⌥L = 그리드·칸 줄 다 접힘').toEqual(all(s, 'closed'));
  expect(s.errs).toEqual([]);
});
test('L4 [지킴] 맨 클릭(⌥ 없이) = 그 줄만 · 보통 프레임·옛 그리드 줄 무변(관리자 아님 영향 0)', async ({ page }) => {
  const s = await layerScene(page);
  expect(s.oldGrid, '[전제] 옛 그리드 만듦').toBeTruthy();
  await openAll(page, s);
  const others = [s.frame, s.oldGrid], f0 = await folds(page, others);
  await chevronClick(page, s.host, false);
  const one = await folds(page, [s.host, ...s.cells]);
  await chevronClick(page, s.host, true); await chevronClick(page, s.host, true);
  expect({ one, others: await folds(page, others) }, 'L4 맨 클릭 = 그리드 줄만 접힘(칸 줄 그대로) · 보통 프레임·옛 그리드 무변').toEqual({ one: { [s.host]: 'closed', [s.cells[0]]: 'open', [s.cells[1]]: 'open' }, others: f0 });
  expect(s.errs).toEqual([]);
});

/* ── ⑥ 칸 고스트·자석 ── */
async function cellScene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 16 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    window.deselectAll(); window.selectSection(sec); window._activeFrame = cells[0]; const b = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '자석 글' });
    const t = [...c.querySelectorAll('.text-block')].find((e) => !b.has(e)); t.id = 'g6A'; t.style.width = '120px';
    h.dataset.gridRows = JSON.stringify([{ s: '240px' }]); window.applyFrameGrid(h);
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); window.pushHistory?.();
    t.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    return { host: id, a: cells[0].id };
  });
  await settle(page);
  return { errs, ...ids };
}
const ghosts = (page) => page.evaluate(() => document.querySelectorAll('.fg-ghost-line').length);
/* 진짜 클릭 둘째로 그 글 고름 → 진짜 끌기(HTML5) · 놓기 전 고스트 수 돌려줌 */
async function dragText(page, id, want) {
  const r = await waitStableRect(page, '#' + id);
  for (let i = 0; i < 3 && !(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id)); i++) { await page.mouse.click(r.cx, r.cy); await frames2(page); }
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), `[전제] ${id} 고름`).toBe(true);
  const b = await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().toJSON(), id);
  const ox = r.cx - b.left, oy = r.cy - b.top, tx = want.x + ox, ty = want.y + oy;
  await page.mouse.move(r.cx, r.cy); await page.mouse.down(); await page.mouse.move(r.cx + 6, r.cy + 6, { steps: 3 });
  await page.mouse.move(tx, ty, { steps: 14 }); await frames2(page); await page.mouse.move(tx, ty + 0.5); await frames2(page);
  const mid = await ghosts(page);
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
  return mid;
}
const inner = (page, cellId) => page.evaluate((a) => { const k = document.getElementById(a), cs = getComputedStyle(k), r = k.getBoundingClientRect(), sc = r.width / k.offsetWidth;
  return { l: r.left + parseFloat(cs.paddingLeft) * sc, t: r.top + parseFloat(cs.paddingTop) * sc, w: r.width - (parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)) * sc }; }, cellId);

test('G1 칸 안 글 끄는 중에만 칸 경계 고스트 보임 · 놓으면 0', async ({ page }) => {
  const s = await cellScene(page);
  const i = await inner(page, s.a);
  const mid = await dragText(page, 'g6A', { x: i.l + i.w / 3, y: i.t + 20 });
  expect({ mid: mid > 0, after: await ghosts(page) }, `G1 끄는 중 고스트 ${mid} · 놓은 뒤 0`).toEqual({ mid: true, after: 0 });
  expect(s.errs).toEqual([]);
});
test('G2 칸 자석 12px — 칸 안쪽 왼 변 화면 10px(옛 8 밖)에 놓기 = 붙음(align-self start)', async ({ page }) => {
  const s = await cellScene(page);
  const i = await inner(page, s.a);
  await dragText(page, 'g6A', { x: i.l + 10, y: i.t + 20 });
  const r = await page.evaluate((a) => { const t = document.getElementById('g6A'); return { as: t.style.alignSelf || '', dx: Math.round(t.getBoundingClientRect().left) }; }, s.a);
  const i2 = await inner(page, s.a);
  expect({ start: ['flex-start', 'start'].includes(r.as), edge: Math.abs(r.dx - Math.round(i2.l)) <= 1 }, `G2 받음 align-self=${r.as} · 왼 변 ${r.dx} vs 안쪽 ${Math.round(i2.l)}`).toEqual({ start: true, edge: true });
  expect(s.errs).toEqual([]);
});
test('G3 [지킴] 끌지 않을 때 고스트 0 · 보통 프레임 안 글 끌기 중 고스트 0(관리자 아님 영향 0)', async ({ page }) => {
  const s = await cellScene(page);
  const r = await waitStableRect(page, '#g6A'); await page.mouse.click(r.cx, r.cy); await frames2(page); await page.mouse.move(r.cx + 3, r.cy + 3); await frames2(page);
  const idle = await ghosts(page);
  const fid = await page.evaluate(async () => { const c = document.getElementById('canvas'), sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const b = new Set(c.querySelectorAll('.frame-block')); await window.addFrameBlock(); const f = [...c.querySelectorAll('.frame-block')].find((e) => !b.has(e)); f.id = 'g6F';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = f; const bt = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '프레임 글' }); [...c.querySelectorAll('.text-block')].find((e) => !bt.has(e)).id = 'g6T';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; f.scrollIntoView({ block: 'center', behavior: 'instant' }); return f.id; });
  await settle(page);
  const fr = await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().toJSON(), fid);
  const midF = await dragText(page, 'g6T', { x: fr.left + fr.width / 3, y: fr.top + 20 });
  expect({ idle, normalFrameDrag: midF }, 'G3 끌지 않음 0 · 보통 프레임 끌기 0').toEqual({ idle: 0, normalFrameDrag: 0 });
  expect(s.errs).toEqual([]);
});
