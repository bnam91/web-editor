/* frame-grid-9470-redteam-b3.dom.spec.js — 레드팀 묶음3 → 0.9.15 NEWGRID-RT-BATCH3-01(🟨 데이터 잃음 0 · /tmp/redteam-9470/REDTEAM-FINDINGS.md F9 · H6 · H7 · 교차점) · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 블루팀(네갭) · 바탕 f54fef21c
 *   RF16 F9 칸 속 칸(F1 변형 결과 = 다른 그리드 칸 안의 빈 칸) 다시 열기 → 진짜 클릭 고름 → Delete = 지워짐 또는 막힘 + 토스트(H8 그리드 속 그리드는 설계라 뺌)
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

/* RF16 차림 고침(대성 261208): F9 원 재현 = F1 변형 뒤 그리드2 B•1 안에 들어간 «빈 칸»(칸 속 칸) · H8 그리드 속 그리드 아님(설계라 뺌)
   차림 = 그리드1 의 빈 칸 하나를 그리드2 B•1(gr 0 · gc 1) 칸 안에 직접 넣음(F1 변형 결과 꼴) → 다시 열기 → 진짜 클릭(바깥 → 안 · 고를 때까지 · F9 = 두 번) → Delete
   기대 = 지워짐 또는 막힘 + 토스트(어느 쪽인지는 네갭 한 줄 받고 좁힘) · 의심 가드 editor.js:4122 · :1575 · :5070(dataset.gridCell 만 봄 · 부모가 그 칸의 호스트인지 안 봄) */
test('RF16 F9 칸 속 칸(다른 그리드 칸 안의 빈 칸) 다시 열기 뒤 진짜 클릭 고름 → Delete = 지워짐 또는 막힘 + 토스트(무변·말없음 아님)', async ({ page }) => {
  const errs = await boot(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const g1 = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 });
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const g2 = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 });
    const at = (h, gc) => [...document.getElementById(h).children].find((k) => window.isFrameGridCell(k) && k.dataset.gc === String(gc));
    const stray = at(g1, 1), b1 = at(g2, 1); b1.appendChild(stray);   // F1 변형 결과 꼴 — 빈 칸이 다른 그리드 칸 안으로
    window.deselectAll(); window._activeFrame = null;
    const o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o));   // 다시 열기(F9 재현 «다시 열기 →»)
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); document.getElementById(g2).scrollIntoView({ block: 'center', behavior: 'instant' });
    const s2 = document.getElementById(stray.id);
    return { g1, g2, stray: stray.id, b1: b1.id, nested: !!(s2 && s2.parentElement?.id === b1.id && window.isFrameGridCell(s2)), h: s2 ? Math.round(s2.getBoundingClientRect().height) : 0 };
  });
  await settle(page);
  expect({ nested: ids.nested, h: ids.h > 0 }, `[전제] 다시 열기 뒤 칸 속 칸 남음(F9) ${JSON.stringify(ids)}`).toEqual({ nested: true, h: true });
  const k = await page.evaluate((id) => { const b = document.getElementById(id).getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, ids.stray);
  await clickUntil(page, k, ids.stray);
  const h0 = await page.evaluate(() => window.getHistoryTip?.().len);
  await page.keyboard.press('Delete'); await frames2(page);
  const r = await page.evaluate((id) => { const t = document.getElementById('editor-toast'); return { gone: !document.getElementById(id), toast: !!(t && t.classList.contains('show') && t.textContent.trim()), msg: t ? t.textContent.trim().slice(0, 80) : null, hist: window.getHistoryTip?.().len }; }, ids.stray);
  expect(r.gone || r.toast, `RF16 Delete 뒤 ${JSON.stringify({ ...r, histDelta: r.hist - h0 })}`).toBe(true);
  if (r.gone) expect(r.hist - h0, 'RF16 지워졌으면 ⌘Z 한 칸(이력 +1)').toBe(1);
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
