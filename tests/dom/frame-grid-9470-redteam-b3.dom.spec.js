/* frame-grid-9470-redteam-b3.dom.spec.js — 레드팀 묶음3 → 0.9.15 NEWGRID-RT-BATCH3-01(🟨 데이터 잃음 0 · /tmp/redteam-9470/REDTEAM-FINDINGS.md F9 · H6 · H7 · 교차점) · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 블루팀(네갭) · 바탕 f54fef21c
 *   RF16 F9 칸 안 그리드(H8 길 = 칸 고른 채 그리드 넣기)의 칸 진짜 클릭 고름 → Delete = 같은 꼴 독립 그리드 칸 Delete 와 같은 결과(호스트 직속 칸과 같은 규칙 · 가드 editor.js gridCell 만 봄 의심)
 *   RF17 H6 칸 진짜 클릭 고름 → ⇧↓ = 고른 것이 그 그리드 안(그리드 밖 섹션 Gap 아님 · editor.js:3370 _selectFlowSibling)
 *   RF18 H7 열 경계 진짜 누름 → −120 끌기 → ⌘Z(누른 채) → 이어 끌기 → 놓기 = 끌기 끊김(이어 끈 것 모델 무변 · 캔버스 = 누르기 전) · 다음 끌기 = 살아 있음(열 track 바뀜 · 이력 +1)
 *   RF19 교차점: 열 경계 가운데(행 경계와 겹침) 진짜 누름 → 옆으로만(세로 0) 끌기 = 행 track 그대로(px 안 굳음 · frame-grid.js frameGridSetRowHeight d=0)
 *   H8(칸 안 그리드 설계) 손 0 · ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function boot(page) { await page.setViewportSize({ width: 1500, height: 1100 }); return bootApp(page); }
const cellOf = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c); const b = k.getBoundingClientRect(); return { id: k.id, cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, { host, r, c });
const isSel = (page, id) => page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id);
async function clickUntil(page, pt, id, max = 5) {   // 바깥 → 안으로 한 겹씩(9470 ①) — 고를 때까지만 진짜 클릭
  for (let i = 0; i < max && !(await isSel(page, id)); i++) { await page.mouse.click(pt.cx, pt.cy); await frames2(page); }
  expect(await isSel(page, id), `[전제] 진짜 클릭으로 ${id} 고름`).toBe(true);
}
const cellsOf = (page, host) => page.evaluate((host) => { const h = document.getElementById(host); return h ? { n: [...h.children].filter((k) => window.isFrameGridCell(k)).length, cols: h.dataset.gridCols, rows: h.dataset.gridRows } : null; }, host);

test('RF16 F9 칸 안 그리드의 칸 고름 → Delete = 독립 그리드 칸 Delete 와 같은 결과', async ({ page }) => {
  const errs = await boot(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const solo = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 });   // 견줌 = 독립 그리드
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const outer = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 });
    const oc = [...document.getElementById(outer).children].find((k) => window.isFrameGridCell(k) && k.dataset.gc === '1');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = oc; const inner = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 });   // H8 길 = 칸 고른 채 넣기
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    document.getElementById(outer).scrollIntoView({ block: 'center', behavior: 'instant' });
    return { solo, outer, inner, innerParentIsCell: document.getElementById(inner).parentElement === oc };
  });
  await settle(page);
  expect(ids.innerParentIsCell, '[전제] 안쪽 그리드 = 바깥 칸 직속').toBe(true);
  const del = async (host) => {
    const k = await cellOf(page, host, 0, 0); await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
    await clickUntil(page, k, k.id);
    const b = await cellsOf(page, host), h0 = await page.evaluate(() => window.getHistoryTip?.().len);
    await page.keyboard.press('Delete'); await frames2(page);
    const a = await cellsOf(page, host), h1 = await page.evaluate(() => window.getHistoryTip?.().len), gone = await page.evaluate((id) => !document.getElementById(id), k.id);
    return { cellsDelta: a ? a.n - b.n : 'host-gone', cellGone: gone, histDelta: h1 - h0, colsChanged: a ? a.cols !== b.cols : 'host-gone' };
  };
  const solo = await del(ids.solo);
  const inner = await del(ids.inner);
  expect(inner, `RF16 안쪽 그리드 칸 Delete · 견줌(독립) ${JSON.stringify(solo)}`).toEqual(solo);
  expect(solo.histDelta, '[전제] 견줌 = 독립 그리드 칸 Delete 가 무언가 함(이력 +)').toBeGreaterThan(0);
  expect(errs).toEqual([]);
});

test('RF17 H6 칸 고름 → ⇧↓ = 고른 것이 그 그리드 안(그리드 밖 아님)', async ({ page }) => {
  const errs = await boot(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); window.deselectAll(); window._activeFrame = null;
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }); return id;
  });
  await settle(page);
  const k = await cellOf(page, host, 0, 0); await clickUntil(page, k, k.id);
  await page.keyboard.press('Shift+ArrowDown'); await frames2(page);
  const r = await page.evaluate((host) => { const h = document.getElementById(host), sel = [...document.querySelectorAll('#canvas .selected')].filter((e) => !e.classList.contains('section-block'));
    return { inGrid: sel.length > 0 && sel.every((e) => h.contains(e)), sel: sel.map((e) => (e.id || '') + '.' + e.className.split(' ')[0]) }; }, host);
  expect(r.inGrid, `RF17 ⇧↓ 뒤 고른 것 ${JSON.stringify(r.sel)}`).toBe(true);
  expect(errs).toEqual([]);
});

test('RF18 H7 열 경계 끌기 중 ⌘Z = 끌기 끊김 · 다음 끌기 삶(열 track 바뀜 · 이력 +1)', async ({ page }) => {
  const errs = await boot(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }); return id;
  });
  await settle(page);
  const pick = async () => { const k = await cellOf(page, host, 0, 1); await clickUntil(page, k, host, 1); };
  await pick();
  const cols0 = (await cellsOf(page, host)).cols;
  let g = await waitStableRect(page, '#ss-handles-overlay .fg-gutter[data-axis="col"][data-i="0"]');
  await page.mouse.move(g.cx, g.cy); await page.mouse.down(); await page.mouse.move(g.cx - 20, g.cy, { steps: 3 }); await page.mouse.move(g.cx - 120, g.cy, { steps: 10 }); await frames2(page);
  await page.keyboard.press('Meta+z'); await frames2(page);
  const afterUndo = (await cellsOf(page, host))?.cols;
  await page.mouse.move(g.cx - 180, g.cy, { steps: 6 }); await frames2(page); await page.mouse.up(); await frames2(page);
  const afterCont = (await cellsOf(page, host))?.cols;
  expect({ undoBack: afterUndo === cols0, contDead: afterCont === cols0 }, `RF18 ⌘Z = 누르기 전 · 이어 끈 것 무변(끌기 끊김) · ${cols0} → ${afterUndo} → ${afterCont}`).toEqual({ undoBack: true, contDead: true });
  // 다음 끌기 — 다시 고름 뒤 같은 경계 진짜 끌기
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page); await pick();
  const h0 = await page.evaluate(() => window.getHistoryTip?.().len);
  g = await waitStableRect(page, '#ss-handles-overlay .fg-gutter[data-axis="col"][data-i="0"]');
  await page.mouse.move(g.cx, g.cy); await page.mouse.down(); await page.mouse.move(g.cx - 20, g.cy, { steps: 3 }); await page.mouse.move(g.cx - 100, g.cy, { steps: 10 }); await frames2(page); await page.mouse.up(); await frames2(page);
  const cols2 = (await cellsOf(page, host))?.cols, h1 = await page.evaluate(() => window.getHistoryTip?.().len);
  expect({ alive: cols2 !== cols0, hist: h1 - h0 }, `RF18 다음 끌기 ${cols0} → ${cols2}`).toEqual({ alive: true, hist: 1 });
  expect(errs).toEqual([]);
});

test('RF19 교차점 — 열 경계 가운데(행 경계와 겹침) 진짜 누름 → 옆으로만 끌기 = 행 track 그대로(px 안 굳음)', async ({ page }) => {
  const errs = await boot(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }); return id;
  });
  await settle(page);
  const k = await cellOf(page, host, 0, 1); await clickUntil(page, k, host, 1);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-gutter[data-axis="col"][data-i="0"]') && !!document.querySelector('#ss-handles-overlay .fg-gutter[data-axis="row"][data-i="0"]:not(.fg-gutter-end)'));
  const x = await page.evaluate(() => { const c = document.querySelector('#ss-handles-overlay .fg-gutter[data-axis="col"][data-i="0"]').getBoundingClientRect(), r = document.querySelector('#ss-handles-overlay .fg-gutter[data-axis="row"][data-i="0"]:not(.fg-gutter-end)').getBoundingClientRect();
    const px = c.left + c.width / 2, py = r.top + r.height / 2; const hit = document.elementFromPoint(px, py); return { px, py, onBoth: px >= r.left && px <= r.right && py >= c.top && py <= c.bottom, hit: hit ? hit.className + '|' + (hit.dataset.axis || '') : null }; });
  expect(x.onBoth, `[전제] 교차점 = 열 경계·행 경계 둘 다 위 ${JSON.stringify(x)}`).toBe(true);
  const rows0 = (await cellsOf(page, host)).rows;
  await page.mouse.move(x.px, x.py); await page.mouse.down(); await page.mouse.move(x.px + 10, x.py, { steps: 3 }); await page.mouse.move(x.px + 40, x.py, { steps: 8 }); await frames2(page); await page.mouse.up(); await frames2(page);
  const rows1 = (await cellsOf(page, host)).rows;
  expect(rows1, `RF19 옆으로만 끈 뒤 행 track · 누른 점 ${x.hit}`).toBe(rows0);
  expect(errs).toEqual([]);
});
