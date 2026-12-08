/* frame-grid-9470-redteam-b3.dom.spec.js — 레드팀 묶음3 → 0.9.15 NEWGRID-RT-BATCH3-01(🟨 데이터 잃음 0 · /tmp/redteam-9470/REDTEAM-FINDINGS.md F9 · H6 · H7 · 교차점) · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 블루팀(네갭) · 바탕 f54fef21c
 *   RF16 F9 칸 속 칸(F1 변형 결과 = 다른 그리드 칸 안의 빈 칸) 다시 열기 → 진짜 클릭 고름 → Delete = 지워짐 또는 막힘 + 토스트(H8 그리드 속 그리드는 설계라 뺌)
 *   RF17 H6 칸 진짜 클릭 고름 → ⇧↓ = 고른 것이 그 그리드 안(그리드 밖 섹션 Gap 아님 · editor.js:3370 _selectFlowSibling)
 *   RF18 H7 열 경계 진짜 누름 → −120 끌기 → ⌘Z(누른 채) → 이어 끌기 → 놓기 = 끌기 끊김(이어 끈 것 모델 무변 · 캔버스 = 누르기 전) · 다음 끌기 = 살아 있음(열 track 바뀜 · ⌘Z 한 번 = 끌기 전 = 이력 한 칸)
 *   RF19 교차점: 열 경계 가운데(행 경계와 겹침) 진짜 누름 → 옆으로만(세로 0) 끌기 = 행 track 그대로(px 안 굳음 · frame-grid.js frameGridSetRowHeight d=0)
 *   H8(칸 안 그리드 설계) 손 0 · ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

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

/* RF16 — F9 · 기대(네갭 안 · 대성 261208 · 근거 REDTEAM-FINDINGS F9): 박힌 칸 = 칸으로 안 보고 보통 프레임 · 가드 셋 editor.js:1575 · :4122 · :5070 이 dataset.gridCell 대신
   isFrameGridCell(frame-grid.js:35 = data-grid-cell + 부모가 그리드 호스트) 을 봄 · 저장 꼴 손 0
   차림 = F1 변형 결과 꼴(그리드1 빈 칸을 그리드2 B•1 안에 직접 넣음) → 다시 열기 → 진짜 클릭(바깥 → 안 · 고를 때까지 · F9 = 두 번) → Delete
   단언: 박힌 칸 사라짐 · 이력 +1 · 바깥 그리드(그리드2) 칸 수 그대로 · H8 그리드 속 그리드는 설계라 뺌 */
async function nestedScene(page) {
  return page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const g1 = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 });
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const g2 = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 });
    const at = (h, gc) => [...document.getElementById(h).children].find((k) => window.isFrameGridCell(k) && k.dataset.gc === String(gc));
    const stray = at(g1, 1), b1 = at(g2, 1); b1.appendChild(stray);   // F1 변형 결과 꼴
    window.deselectAll(); window._activeFrame = null;
    const o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o));   // 다시 열기
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); document.getElementById(g2).scrollIntoView({ block: 'center', behavior: 'instant' });
    const s2 = document.getElementById(stray.id);
    return { g1, g2, stray: stray.id, b1: b1.id, nested: !!(s2 && s2.parentElement?.id === b1.id && s2.dataset.gridCell === 'true'), h: s2 ? Math.round(s2.getBoundingClientRect().height) : 0 };
  });
}
const nCells = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).length, host);
test('RF16 F9 박힌 칸(다른 그리드 칸 안의 빈 칸) 다시 열기 뒤 진짜 클릭 고름 → Delete = 그 칸 사라짐 · 이력 +1 · 바깥 그리드 칸 수 그대로', async ({ page }) => {
  const errs = await boot(page);
  const ids = await nestedScene(page);
  await settle(page);
  expect({ nested: ids.nested, h: ids.h > 0 }, `[전제] 다시 열기 뒤 박힌 칸 남음(F9) ${JSON.stringify(ids)}`).toEqual({ nested: true, h: true });
  const n0 = await nCells(page, ids.g2);
  const k = await page.evaluate((id) => { const b = document.getElementById(id).getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, ids.stray);
  await clickUntil(page, k, ids.stray);
  const h0 = await page.evaluate(() => window.getHistoryTip?.().len);
  await page.keyboard.press('Delete'); await frames2(page);
  const r = await page.evaluate((id) => ({ gone: !document.getElementById(id), hist: window.getHistoryTip?.().len }), ids.stray);
  expect({ gone: r.gone, hist: r.hist - h0, outer: await nCells(page, ids.g2) }, 'RF16 박힌 칸 Delete').toEqual({ gone: true, hist: 1, outer: n0 });
  expect(errs).toEqual([]);
});
test('RF16b [지킴] 진짜 칸(호스트 직속) 진짜 클릭 고름 → Delete = 옛 그대로(칸 남음 · 칸 수 그대로 · 칸은 자리 editor.js:4122)', async ({ page }) => {
  const errs = await boot(page);
  const ids = await nestedScene(page);
  await settle(page);
  const n0 = await nCells(page, ids.g2);
  const k = await cellOf(page, ids.g2, 0, 0); await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  await clickUntil(page, k, k.id);
  await page.keyboard.press('Delete'); await frames2(page);
  expect({ stays: await page.evaluate((id) => !!document.getElementById(id), k.id), n: await nCells(page, ids.g2) }, 'RF16b 진짜 칸 Delete = 옛 그대로').toEqual({ stays: true, n: n0 });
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

test('RF18 H7 열 경계 끌기 중 ⌘Z = 끌기 끊김 · 다음 끌기 삶(열 track 바뀜 · ⌘Z 한 번 = 끌기 전)', async ({ page }) => {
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
  g = await waitStableRect(page, '#ss-handles-overlay .fg-gutter[data-axis="col"][data-i="0"]');
  await page.mouse.move(g.cx, g.cy); await page.mouse.down(); await page.mouse.move(g.cx - 20, g.cy, { steps: 3 }); await page.mouse.move(g.cx - 100, g.cy, { steps: 10 }); await frames2(page); await page.mouse.up(); await frames2(page);
  /* 자 바뀜(네갭 짚음 · 대성 261208): getHistoryTip().len = historyStack.length(history.js:810) — ⌘Z 때 끌기를 먼저 끝내 S1 쌓고 되돌림 → [S0 S1] pos S0 · 다음 끌기 push 가 ⇧⌘Z 칸 S1 을 잘라 S2 얹음 → 길이 그대로
     → «다음 끌기가 이력 한 칸» = 다음 끌기 뒤 진짜 ⌘Z 한 번 = cols 가 그 끌기 전(cols0) · 뜻 그대로 */
  const cols2 = (await cellsOf(page, host))?.cols;
  expect(cols2 !== cols0, `RF18 다음 끌기 삶 ${cols0} → ${cols2}`).toBe(true);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await page.keyboard.press('Meta+z'); await frames2(page);
  expect((await cellsOf(page, host))?.cols, 'RF18 다음 끌기 = 이력 한 칸(⌘Z 한 번 = 끌기 전 cols)').toBe(cols0);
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
