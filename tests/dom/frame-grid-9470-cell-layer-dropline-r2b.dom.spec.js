/* frame-grid-9470-cell-layer-dropline-r2b.dom.spec.js — R2b L2 드롭 선 자리 = 실제 놓일 틈(f3 · 지디 261213 09:4x · 빨 먼저 · 앱 0 · 고침 = 네갭)
 *   근거 = srv LAYER-DRAG-R2b-실앱채점2.md(train ddbe89304 · 실클릭 L1·L2·L3) — 선 보임·목록 밀림 0 은 R2b 로 됨 · ★L2 선 자리 ≠ 놓일 자리
 *   장면·잼 도움 = frame-grid-9470-cell-layer-reflow-141(샤샤) scene·canvas·cellRowOf 글자 그대로(그 파일 손 0) · 끌기 = 진짜 마우스 2px 걸음(채점2 와 같은 걸음)
 *   선 y = .layer-drop-indicator top(R2b: 몸 높이 0 · 선 = ::after top −1 높이 3 → 선 가운데 ≈ top+0.5) · 틈 y = 놓은 뒤 캔버스 차례가 말하는 자리의 레이어 경계
 *     L1 그리드 머리 위 끝 → 놓임 ABCD(그대로) · 틈 = 그리드 줄 top(채점2 «Heading 과 Grid 사이») · 양성대조(지금 초)
 *     L2 C 줄 머리 위쪽(B 묶음과 C 사이) → 놓임 BACD · 틈 = C 칸 줄 top · ★지금 선 = 그리드 맨 끝 → 빨
 *     L3 D 줄 머리 아래 끝 → 놓임 BCDA · 틈 = 그리드 묶음 끝(D 묶음 bottom) · 양성대조(지금 초)
 *   ±2px = 반올림·선 두께 몫 · ⛔고정 대기 0 · 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-cell-layer-dropline-r2b.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 = 관리자 입구(reflow-141 과 같은 차림)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const TITLE = '합친 칸이 있으면 핸들로 옮겨요';

async function scene(page, { merge = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async ({ merge }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cs = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc));
    ['A', 'B', 'C', 'D'].forEach((m, i) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = cs[i]; window.addTextBlock('body', { content: m }); [...cs[i].querySelectorAll('.text-block')].pop().id = 't' + m; });
    if (merge) window.frameGridMerge(h, 1, 0, 1, 1);
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    return id;
  }, { merge });
  await settle(page);
  const c = await page.evaluate((host) => { const h = document.getElementById(host), it = h._layerItem, ch = it && it.querySelector('.layer-chevron'); if (!ch) return null; it.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = ch.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, col: !!h._layerGroup?.classList.contains('collapsed') }; }, host);
  expect(c, '[전제] 그리드 레이어 줄 꺾쇠').toBeTruthy();
  if (c.col) { await page.mouse.click(c.x, c.y); await frames2(page); }
  return { errs, host };
}
/* 캔버스 = 읽는 순서 칸마다 든 글 · 레이어 = 칸 줄 위→아래 이름과 든 글 */
const canvas = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc)).map((k) => (k.querySelector('.text-block')?.id || '-').slice(1)).join(''), host);
const layer = (page, host) => page.evaluate((host) => { const cs = [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k) && k._layerItem && k._layerItem.isConnected);
  cs.sort((a, b) => (a._layerItem.compareDocumentPosition(b._layerItem) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  return { names: cs.map((k) => (k._layerItem.querySelector('.layer-item-name')?.textContent || '').trim()), marks: cs.map((k) => (k.querySelector('.text-block')?.id || '-').slice(1)).join('') }; }, host);
const cellRowOf = (page, m) => page.evaluate((m) => { const k = document.getElementById('t' + m).closest('[data-grid-cell="true"]'), it = k && k._layerItem; if (!it) return null; it.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = it.getBoundingClientRect(); return { x: r.left + Math.min(60, r.width / 2), y: r.top + r.height / 2, top: r.top, bottom: r.bottom, title: it.getAttribute('title') || it.closest('.layer-row-group')?.getAttribute('title') || '' }; }, m);
const lines = (page) => page.evaluate(() => [...document.querySelectorAll('#layer-panel-body .layer-drop-indicator')].map((e) => e.getBoundingClientRect().top));
const edges = (page, host) => page.evaluate((host) => {
  const it = document.getElementById(host)._layerItem, row = (m) => document.getElementById('t' + m).closest('[data-grid-cell="true"]')._layerItem;
  return { gridTop: it.getBoundingClientRect().top, cTop: row('C').getBoundingClientRect().top, dBottom: row('D').getBoundingClientRect().bottom, gridEnd: it.closest('.layer-row-group').getBoundingClientRect().bottom };
}, host);
/* A 칸 줄을 잡고 to.y 까지 2px 씩 진짜 마우스 · 놓기 직전 선 y 잼 · 놓은 뒤 캔버스 */
async function dropAt(page, s, pickY) {   // pickY(틈) = 마우스 y
  const a = await cellRowOf(page, 'A');
  const e = await edges(page, s.host);
  const y = await pickY(e);
  await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x + 4, a.y + 6, { steps: 3 });
  const dir = y > a.y ? 2 : -2;
  for (let yy = a.y + 6; dir > 0 ? yy <= y : yy >= y; yy += dir) { await page.mouse.move(a.x, yy); await frames2(page); }
  await page.mouse.move(a.x, y); await frames2(page);
  const ls = await lines(page), e2 = await edges(page, s.host);   // 틈 = 선 잰 그때 다시 잼(목록 굴림이 있어도 같은 판)
  await page.mouse.up(); await frames2(page);
  return { e: e2, y, ls, after: await canvas(page, s.host) };
}
const CASES = [
  ['L1', '그리드 머리 위 끝', async (e) => e.gridTop + 2, 'ABCD', (e) => e.gridTop, '그리드 줄 top'],
  ['L2', 'C 줄 머리 위쪽(B·C 사이)', async (e) => e.cTop + 3, 'BACD', (e) => e.cTop, 'C 칸 줄 top(B 와 C 사이)'],
  ['L3', 'D 줄 머리 아래 끝', async (e) => e.dBottom - 2, 'BCDA', (e) => e.gridEnd, '그리드 묶음 끝'],
];
for (const [k, where, pick, landed, gapOf, gapName] of CASES) {
  test(`${k} ${where} 놓기 — 드롭 선 y = 놓일 틈 y(${gapName}) ±2px${k === 'L2' ? ' ★지금 빨' : ' · 양성대조'}`, async ({ page }) => {
    const s = await scene(page);
    expect(await canvas(page, s.host), '[전제] 캔버스 A B/C D').toBe('ABCD');
    const r = await dropAt(page, s, pick);
    expect(r.ls.length, `[전제] ${k} 놓기 직전 드롭 선 하나(지금 ${JSON.stringify(r.ls)})`).toBe(1);
    expect(r.after, `[전제] ${k} 놓인 자리 = ${landed}(채점2 와 같음)`).toBe(landed);
    const gap = gapOf(r.e), line = r.ls[0];
    expect(Math.abs(line - gap) <= 2, `★${k} 드롭 선 y ${Math.round(line)} = 놓일 틈 y ${Math.round(gap)}(${gapName}) ±2px · 마우스 y ${Math.round(r.y)}`).toBe(true);
    expect(s.errs).toEqual([]);
  });
}
