/* frame-grid-9470-cell-layer-reflow-141.dom.spec.js — 현빈 13141 · 지디 100 판정 · 미카사 Figma 실측(/tmp/FIGMA-13141.md) · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   Figma 오토레이아웃 Grid = 레이어 줄 끌면 캔버스 칸도 바뀜 · 규칙 = 순서대로 다시 채움(맞바꿈 아님): A B/C D → A 를 C 아래로 = B C/A D → D 맨 위로 = D B/C A
 *   새 그리드도 같게: 칸 레이어 순서 = 읽는 순서(왼→오 · 위→아래) · 놓으면 칸들이 그 순서로 자리 다시 채움 · 칸 안 블럭 칸 따라감 · 99 이름 다시 매김 · ⌘Z 한 칸
 *   합친 칸(span) 있는 그리드 = 칸 레이어 끌기 막음 + title «합친 칸이 있으면 핸들로 옮겨요» · 저장 = 칸 gr/gc 만 바뀜
 *   R1 A 줄 → C 줄 아래 진짜 끌기 = 캔버스 B C/A D · 레이어 칸 이름(위→아래) A•1 B•1 A•2 B•2 · 진짜 키 ⌘Z 한 번 = A B/C D
 *   R2 R1 뒤 D 줄 → 맨 위 진짜 끌기 = D B/C A
 *   R3 합친 칸 그리드 = 칸 줄 진짜 끌기 해도 자리 그대로 · 칸 줄 title «합친 칸이 있으면 핸들로 옮겨요»
 * ⛔고정 대기 0 · 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-cell-layer-reflow-141.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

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
async function dragRow(page, from, to) {
  await page.mouse.move(from.x, from.y); await page.mouse.down(); await page.mouse.move(from.x + 4, from.y + 6, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 12 }); await page.mouse.move(to.x, to.y + 1); await frames2(page); await page.mouse.up(); await frames2(page);
}

test('R1 A 칸 줄 → C 칸 줄 아래 진짜 끌기 = 캔버스 B C/A D · 칸 이름 A•1 B•1 A•2 B•2 · 진짜 ⌘Z 한 번 = A B/C D', async ({ page }) => {
  const s = await scene(page);
  expect(await canvas(page, s.host), '[전제] 캔버스 A B/C D').toBe('ABCD');
  const a = await cellRowOf(page, 'A'), c = await cellRowOf(page, 'C');
  expect(a && c, '[전제] 칸 줄 A · C').toBeTruthy();
  await dragRow(page, a, { x: c.x, y: c.bottom - 3 });
  const l = await layer(page, s.host);
  expect({ canvas: await canvas(page, s.host), names: l.names, marks: l.marks }, 'R1 다시 채움(맞바꿈 아님) · 이름 = 지금 자리 · 레이어 = 읽는 순서').toEqual({ canvas: 'BCAD', names: ['A•1', 'B•1', 'A•2', 'B•2'], marks: 'BCAD' });
  await page.keyboard.press('Meta+z'); await frames2(page);
  expect(await canvas(page, s.host), 'R1 ⌘Z 한 번 = A B/C D').toBe('ABCD');
  expect(s.errs).toEqual([]);
});
test('R2 R1 뒤 D 칸 줄 → 맨 위 진짜 끌기 = 캔버스 D B/C A', async ({ page }) => {
  const s = await scene(page);
  const a = await cellRowOf(page, 'A'), c = await cellRowOf(page, 'C');
  await dragRow(page, a, { x: c.x, y: c.bottom - 3 });
  expect(await canvas(page, s.host), '[전제] R1 결과 B C/A D').toBe('BCAD');
  const d = await cellRowOf(page, 'D'), top = await cellRowOf(page, 'B');
  await dragRow(page, d, { x: top.x, y: top.top + 3 });
  expect(await canvas(page, s.host), 'R2 D 맨 위 = D B/C A').toBe('DBCA');
  expect(s.errs).toEqual([]);
});
test('R2b 칸 줄 끌기 도중 레이어 목록 밀림 0 — 끌기 내내 칸 줄 A•1 top 그대로(드롭 표시 = 줄 흐름 밖 · pos R2-PLAN H2 · 5px = .layer-drop-indicator 높이 3 + 위아래 1)', async ({ page }) => {
  const s = await scene(page);
  const a = await cellRowOf(page, 'A'), c = await cellRowOf(page, 'C');
  await dragRow(page, a, { x: c.x, y: c.bottom - 3 });
  expect(await canvas(page, s.host), '[전제] R1 결과 B C/A D').toBe('BCAD');
  const d = await cellRowOf(page, 'D'), top = await cellRowOf(page, 'B');
  const rowTop = () => page.evaluate(() => { const k = document.getElementById('tB').closest('[data-grid-cell="true"]'); return Math.round(k._layerItem.getBoundingClientRect().top); });
  const t0 = await rowTop();
  const gridTop = await page.evaluate((h) => Math.round(document.getElementById(h)._layerItem.getBoundingClientRect().top), s.host);
  await page.mouse.move(d.x, d.y); await page.mouse.down(); await page.mouse.move(d.x + 4, d.y + 6, { steps: 3 });
  const seen = [];
  for (let y = d.y; y >= gridTop; y -= 2) {   // 진짜 마우스로 D 줄에서 그리드 머리까지 2px 씩 — 줄·틈·머리 다 지남
    await page.mouse.move(d.x, y); await frames2(page);
    const r = await page.evaluate(() => ({ ind: document.querySelectorAll('#layer-panel-body .layer-drop-indicator').length }));
    const tt = await rowTop(); if (tt !== t0) seen.push(`y${y}:${tt - t0}px(ind ${r.ind})`);
  }
  await page.mouse.move(top.x, top.top + 3); await frames2(page); await page.mouse.up(); await frames2(page);
  expect(seen, `끌기 도중 맨 위 칸 줄(B) 밀림 — 처음 top ${t0}`).toEqual([]);
  expect(s.errs).toEqual([]);
});
test('R3 합친 칸 그리드 = 칸 줄 진짜 끌기 막힘(자리 그대로) · 칸 줄 title «합친 칸이 있으면 핸들로 옮겨요»', async ({ page }) => {
  const s = await scene(page, { merge: true });
  const before = await canvas(page, s.host), a = await cellRowOf(page, 'A'), b = await cellRowOf(page, 'B');
  expect(a && b && before.startsWith('AB'), `[전제] 합친 칸 그리드 · 칸 줄 · 캔버스 ${before}`).toBeTruthy();
  expect(a.title, 'R3 칸 줄 title').toContain(TITLE);
  await dragRow(page, a, { x: b.x, y: b.bottom - 3 });
  expect(await canvas(page, s.host), 'R3 끌어도 자리 그대로').toBe(before);
  expect(s.errs).toEqual([]);
});
