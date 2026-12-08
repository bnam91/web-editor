/* frame-grid-9470-merge-gutter.dom.spec.js — 별건 결함 후보 빨강(대성 261209 · 관리자 문 AG5 진단에서 나옴 · 지혜맥 6cdb0a1e1 AG5CLICK) · 시험 = 샤샤
 *   2×2 를 통째 합친 칸 = 옛 열/행 경계 자리가 그 칸 «한가운데» → 열/행 띠 손잡이(.fg-gutter)가 합친 칸 안을 지나가 가운데 글 클릭을 먹음
 *   기대: 합친 칸 안엔 그 칸을 가르는 띠가 없음(띠 = 살아 있는 칸 경계에만) → 가운데 글 진짜 클릭 = 그 글로 한 겹씩 들어감(띠 아님)
 *   MG1 합친 2×2 칸 가운데 글 — 그리드 고른 채 누를 점 elementFromPoint ≠ .fg-gutter · 진짜 클릭 한 겹씩(최대 3) = 그 글 고름
 *   MG2 [지킴] 안 합친 2×2 = 칸 가운데 글 진짜 클릭 한 겹씩 = 그 글 고름(띠는 칸 경계에만)
 *   차림: 합치기 = frameGridMerge(앱 함수 · 재는 축 아님) · 관리자 켬(__admin._forceState · 13579 ④ 문 뒤에도 addFrameGrid 차림)
 * ⛔고정 대기 0 · 인텔 = 문법만(판은 대성) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, { merge }) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async (merge) => {
    window.__admin?._forceState?.({ ok: true, isAdmin: true });
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '120px' }, { s: '120px' }]); window.applyFrameGrid(h);
    if (merge) window.frameGridMerge(h, 0, 0, 1, 1);
    const k = [...h.children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '0' && x.dataset.gc === '0');
    k.style.justifyContent = 'center'; k.dataset.justifyContent = 'center';   // 글 = 칸 가운데(옛 경계 자리)
    window.deselectAll(); window.selectSection(sec); window._activeFrame = k; window.addTextBlock('body', { content: '가운데 글' }); const t = [...k.querySelectorAll('.text-block')].pop(); t.id = 'mgT'; t.style.alignSelf = 'center';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  }, merge);
  await settle(page);
  return { errs, host };
}
const hitAt = (page, x, y) => page.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y); return e ? { gutter: !!e.closest('.fg-gutter'), inT: !!e.closest('#mgT'), id: e.id || '', cls: String(e.className).split(' ')[0] } : null; }, { x, y });
async function run(page, s, label) {
  const g = await page.evaluate((h) => { const c = [...document.getElementById(h).children].filter((x) => window.isFrameGridCell(x)); return c.length; }, s.host);
  const r = await waitStableRect(page, '#mgT');
  const log = [];
  for (let i = 0; i < 3 && !(await page.evaluate(() => document.getElementById('mgT').classList.contains('selected'))); i++) {
    log.push({ i, hit: await hitAt(page, r.cx, r.cy), af: await page.evaluate(() => window._activeFrame?.id || null) });
    await page.mouse.click(r.cx, r.cy); await frames2(page);
  }
  const hitSel = await hitAt(page, r.cx, r.cy);
  console.log(`MG ${label} 칸 ${g} ` + JSON.stringify(log)); test.info().annotations.push({ type: `MG ${label}`, description: JSON.stringify({ cells: g, log }) });
  return { cells: g, gutterHits: log.filter((x) => x.hit?.gutter).length, selected: await page.evaluate(() => document.getElementById('mgT').classList.contains('selected')), hitSel };
}

test('MG1 합친 2×2 칸 가운데 글 — 누를 점이 열/행 띠(.fg-gutter)에 안 덮임 · 진짜 클릭 한 겹씩 = 그 글 고름', async ({ page }) => {
  const s = await scene(page, { merge: true });
  const r = await run(page, s, '합침');
  expect(r.cells, '[전제] 합친 칸 하나').toBe(1);
  expect({ gutterHits: r.gutterHits, selected: r.selected }, 'MG1 합친 칸 안 띠 0 · 가운데 글 고름').toEqual({ gutterHits: 0, selected: true });
  expect(s.errs).toEqual([]);
});
test('MG2 [지킴] 안 합친 2×2 칸 가운데 글 — 띠 안 덮임 · 진짜 클릭 한 겹씩 = 그 글 고름', async ({ page }) => {
  const s = await scene(page, { merge: false });
  const r = await run(page, s, '안 합침');
  expect(r.cells, '[전제] 칸 넷').toBe(4);
  expect({ gutterHits: r.gutterHits, selected: r.selected }, 'MG2 띠 0 · 글 고름').toEqual({ gutterHits: 0, selected: true });
  expect(s.errs).toEqual([]);
});
