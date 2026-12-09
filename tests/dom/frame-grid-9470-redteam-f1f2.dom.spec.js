/* frame-grid-9470-redteam-f1f2.dom.spec.js — 지디 레드팀 첫 찾음 둘(/tmp/redteam-9470/REDTEAM-FINDINGS.md · 판 715caf6c3) · 대성 261208 · 시험 = 샤샤 · 고침 = 블루팀(레드팀 ≠ 고친 손)
 *   F1 NEWGRID-RT-F1-MULTIDRAG-CELL-OUT-01 — 레이어 다중 끌기에 빈 칸 줄이 실려 칸째 그리드 밖(layer-panel-items.js:384~389 다중 대상에 칸 거르기 없음 · 단일 :936·:1024 는 막음)
 *     RF1 2×2 · A•1 안 «Body» 줄 진짜 클릭 + 빈 칸 A•2 줄 ⌘진짜 클릭 → Body 줄을 섹션 줄 목록 끝으로 진짜 끌기 = 칸 넷 그대로 · Body 만 섹션으로 · 저장 → 다시 열기 같음
 *   F2 NEWGRID-RT-F2-UNMERGE-LAYER-ORDER-01 — 칸 바뀌는 문 끝에 _settleCells 없음(ensureFrameGridCells appendChild 만) → DOM·레이어 순서 ≠ 캔버스
 *     RF2 A•1 진짜 클릭 고름 → Esc(칸) → 패널 «아래로 합치기»(#ss-gcell-merge-down) → «풀기»(#ss-gcell-unmerge) 진짜 클릭 = 레이어 = DOM = A•1 B•1 A•2 B•2 · 저장 → 다시 열기 같음
 *     RF3 그리드 고름 → 열 [+] 진짜 클릭(2×2 → 3×2) = DOM·레이어 = 읽는 순서(A•1 B•1 C•1 A•2 B•2 C•2)
 *     RF4 옛 굳은 순서(DOM (0,0)(0,1)(1,1)(1,0)) 문서 열기만 = 그대로(로드 고치기 0 · D1) · 다음 편집(열 간격 진짜 입력) 뒤 = 읽는 순서로 정렬
 *   ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, { body = false, frozen = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ body, frozen }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const at = (r, cc) => [...h.children].find((k) => window.isFrameGridCell(k) && +k.dataset.gr === r && +k.dataset.gc === cc);
    if (body) { window.deselectAll(); window.selectSection(sec); window._activeFrame = at(0, 0); window.addTextBlock('body', { content: 'Body' }); [...at(0, 0).querySelectorAll('.text-block')].pop().id = 'tBody'; }
    if (frozen) { h.appendChild(at(1, 0)); }   // 차림: 옛 저장본 굳은 순서 (0,0)(0,1)(1,1)(1,0)
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    if (frozen) { const d = JSON.parse(window.serializeProject()); c.innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); }
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, sec: sec.id };
  }, { body, frozen });
  await settle(page);
  return { errs, ...ids };
}
const domOrder = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).map((k) => `${k.dataset.gr}${k.dataset.gc}`).join(' '), host);
const layerNames = (page, host) => page.evaluate((host) => { const cs = [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k) && k._layerItem && k._layerItem.isConnected);
  cs.sort((a, b) => (a._layerItem.compareDocumentPosition(b._layerItem) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)); return cs.map((k) => (k._layerItem.querySelector('.layer-item-name')?.textContent || '').trim()); }, host);
async function openGridRow(page, host) {
  const c = await page.evaluate((host) => { const h = document.getElementById(host), it = h._layerItem, ch = it && it.querySelector('.layer-chevron'); if (!ch) return null; it.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = ch.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, col: !!h._layerGroup?.classList.contains('collapsed') }; }, host);
  expect(c, '[전제] 그리드 꺾쇠').toBeTruthy(); if (c.col) { await page.mouse.click(c.x, c.y); await frames2(page); }
}
const reopen = (page) => page.evaluate(async () => { window.deselectAll(); window._activeFrame = null; const __o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(__o));   /* 지디 ⓐ(section-toolbar 는 저장본에 원래 있음 · 열 때 rebind 가 심음) — «rebind 한 번 지난 저장» 기준으로 견줌 */ const a = window.serializeProject(); const c = document.getElementById('canvas'); c.innerHTML = ''; await window.applyProjectData(JSON.parse(a)); window.clearHistory?.(); return a === window.serializeProject(); });
const READ4 = '00 01 10 11', NAMES4 = ['A•1', 'B•1', 'A•2', 'B•2'];

test('RF1 Body 줄 + 빈 칸 A•2 줄 ⌘클릭 → 섹션으로 진짜 끌기 = 칸 넷 그대로 · Body 만 나감 · 다시 열기 같음', async ({ page }) => {
  const s = await scene(page, { body: true }); await openGridRow(page, s.host);
  /* A•1 줄 펼침(Body 줄 보이게 · 접혀 있을 때만) */
  const a1 = await page.evaluate((host) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '0' && x.dataset.gc === '0'); const it = k._layerItem, ch = it && it.querySelector('.layer-chevron'); if (!ch) return null; const r = ch.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, col: !!k._layerGroup?.classList.contains('collapsed') }; }, s.host);
  if (a1 && a1.col) { await page.mouse.click(a1.x, a1.y); await frames2(page); }
  const row = (js) => page.evaluate((js) => { const el = (0, eval)(js), it = el && el._layerItem; if (!it || !it.isConnected) return null; it.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = it.getBoundingClientRect(); return { x: r.left + Math.min(60, r.width / 2), y: r.top + r.height / 2 }; }, js);
  const b = await row("document.getElementById('tBody')"); expect(b, '[전제] Body 줄').toBeTruthy();
  await page.mouse.click(b.x, b.y); await frames2(page);
  const a2 = await row(`[...document.getElementById('${s.host}').children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '1' && x.dataset.gc === '0')`); expect(a2, '[전제] 빈 칸 A•2 줄').toBeTruthy();
  await page.keyboard.down('Meta'); await page.mouse.click(a2.x, a2.y); await page.keyboard.up('Meta'); await frames2(page);
  const b2 = await row("document.getElementById('tBody')");
  const end = await page.evaluate((sec) => { const L = document.getElementById(sec)._layerItem?.closest?.('.layer-section') || document.querySelector('#layer-panel-body .layer-section'); const last = L.querySelector('.layer-children').lastElementChild; last.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = last.getBoundingClientRect(); return { x: r.left + 60, y: r.bottom - 3 }; }, s.sec);
  await page.mouse.move(b2.x, b2.y); await page.mouse.down(); await page.mouse.move(b2.x + 4, b2.y + 6, { steps: 3 }); await page.mouse.move(end.x, end.y, { steps: 12 }); await page.mouse.move(end.x, end.y + 1); await frames2(page); await page.mouse.up(); await frames2(page);
  const got = await page.evaluate(({ host }) => ({ cells: [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).length, strayCells: document.querySelectorAll('.section-inner > [data-grid-cell="true"], .section-block > [data-grid-cell="true"]').length, bodyOut: !document.getElementById('tBody').closest('[data-grid-cell="true"]') }), s);
  expect(got, 'RF1 칸 넷 · 섹션 직속 칸 0 · Body 섹션으로').toEqual({ cells: 4, strayCells: 0, bodyOut: true });
  expect(await reopen(page), 'RF1 저장 → 다시 열기 같음').toBe(true);
  expect(await page.evaluate((host) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).length, s.host), 'RF1 다시 연 뒤 칸 넷').toBe(4);
  expect(s.errs).toEqual([]);
});
test('RF2 아래로 합치기 → 풀기(패널 진짜 클릭) = 레이어 = DOM = A•1 B•1 A•2 B•2 · 다시 열기 같음', async ({ page }) => {
  const s = await scene(page, { body: true }); await openGridRow(page, s.host);
  const r = await waitStableRect(page, '#tBody'); await page.mouse.click(r.cx, r.cy); await frames2(page); await page.mouse.click(r.cx, r.cy); await frames2(page);
  await page.keyboard.press('Escape'); await frames2(page);
  expect(await page.evaluate(() => window._activeFrame?.dataset.gridCell === 'true'), '[전제] Esc = 칸 고름').toBe(true);
  for (const id of ['#ss-gcell-merge-down', '#ss-gcell-unmerge']) { const b = await waitStableRect(page, id); await page.mouse.click(b.cx, b.cy); await frames2(page); }
  await page.evaluate(() => window.buildLayerPanel()); await openGridRow(page, s.host);
  expect({ dom: await domOrder(page, s.host), names: await layerNames(page, s.host) }, 'RF2 풀기 뒤 순서').toEqual({ dom: READ4, names: NAMES4 });
  expect(await reopen(page), 'RF2 다시 열기 같음').toBe(true);
  expect(await domOrder(page, s.host), 'RF2 다시 연 뒤 DOM').toBe(READ4);
  expect(s.errs).toEqual([]);
});
test('RF3 열 [+] 진짜 클릭(2×2 → 3×2) = DOM 읽는 순서 A•1 B•1 C•1 A•2 B•2 C•2', async ({ page }) => {
  const s = await scene(page);
  const cid = await page.evaluate((host) => document.getElementById(host).children[0].id, s.host);
  const r = await waitStableRect(page, `#${cid}`); await page.mouse.click(r.cx, r.cy); await frames2(page);
  const add = await waitStableRect(page, '#ss-handles-overlay .fg-add[data-axis="col"]'); await page.mouse.click(add.cx, add.cy); await frames2(page);
  await page.evaluate(() => window.buildLayerPanel()); await openGridRow(page, s.host);
  expect({ dom: await domOrder(page, s.host), names: await layerNames(page, s.host) }, 'RF3').toEqual({ dom: '00 01 02 10 11 12', names: ['A•1', 'B•1', 'C•1', 'A•2', 'B•2', 'C•2'] });
  expect(s.errs).toEqual([]);
});
test('RF4 옛 굳은 순서 문서 = 열기만 그대로 · 다음 편집(열 간격 진짜 입력) 뒤 = 읽는 순서', async ({ page }) => {
  const s = await scene(page, { frozen: true });
  expect(await domOrder(page, s.host), 'RF4 열기만 = 그대로(로드 고치기 0)').toBe('00 01 11 10');
  const cid = await page.evaluate((host) => document.getElementById(host).children[0].id, s.host);
  const r = await waitStableRect(page, `#${cid}`); await page.mouse.click(r.cx, r.cy); await frames2(page);
  const gap = page.locator('#ss-grid-colgap'); expect(await gap.count(), '[전제] 패널 열 간격').toBe(1); await gap.scrollIntoViewIfNeeded(); await gap.click({ clickCount: 3 }); await page.keyboard.type('20'); await page.keyboard.press('Enter'); await frames2(page);
  expect(await domOrder(page, s.host), 'RF4 다음 편집 뒤 = 읽는 순서').toBe(READ4);
  expect(s.errs).toEqual([]);
});
