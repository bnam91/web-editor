/* frame-grid-9470-panel.dom.spec.js — 현빈 12818 · 0.9.15 시트 77 · 대성 261207 (9470 덧 · 다음 판)
 *   새 그리드 우측 패널 = 옛 그리드 꼴로
 *   ⓐ 옛 피커(«Grid C×R» 칸 수 고르는 그림 · prop-grid.js:4115-4227 buildGridPicker) — 그리드 고름 패널에
 *   ⓑ 열 비율 «균등» 단추(옛 #grd-col-ratio-reset prop-grid.js:2672·4287)
 *   ⓒ 탭(블록·열·행·글줄 칩 · 옛 _grdApplyScopeFilter prop-grid.js:3979) 안 넣음 → 고른 것 따라 패널이 바뀐다
 *      그리드 고름 = 블록 칸(피커·간격·비율·균등) · 열 머리띠 고름 = 그 열 너비 비율 · 행 머리띠 고름 = 그 행 높이 · 칸 고름 = 칸 패널(지금 그대로)
 *   K1 그리드 고름 → 피커(.grid-picker) · 3×2 칸 누름 = 3열 2행 · ⌘Z 한 번 = 2×1
 *   K2 비율 1:2 → «균등» = 1fr 1fr · ⌘Z 한 번 = 1:2
 *   K3 열 머리띠 고름 → 패널 = 그 열 비율 하나(#ss-grid-band-colw · 피커·행 높이 없음) · 3 넣으면 그 열만 3fr
 *   K4 행 머리띠 고름 → 패널 = 그 행 높이 하나(#ss-grid-band-rowh · 피커·비율 없음) · 120 넣으면 그 행만 120px
 *   K5 [지킴] 칸 고름 = 칸 머리(#ss-gcell-at) · 피커 없음
 *   K6 [지킴] 탭 칩 0(button[data-scope] 0)
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-panel.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const { showComp, rpTab } = require('./_comp-tab.js');   // C7c 합친 머리 — 새 그리드 판 = Component 탭(네갭 nk-c7c-51 «B 옮김» · 탑 13427 ③)

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));

async function scene(page, rows = 1) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async (rows) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows, colGap: 16, rowGap: 16, cellPad: 8 }); window.deselectAll(); window.clearHistory?.();
    return id;
  }, rows);
  await settle(page);
  await page.evaluate((host) => { const h = document.getElementById(host); h.scrollIntoView({ block: 'center' });
    window.deselectAll(); h.closest('.section-block')?.classList.add('selected'); h.classList.add('selected'); window._activeFrame = h; window.showFrameProperties(h); window.showFrameHandles(h); }, host);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-band'));
  await settle(page);
  return { errs, host };
}
const grid = (page, host) => page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host)); return { cols: g.cols, rows: g.rows }; }, host);
const panel = (page) => page.evaluate(() => { const p = document.getElementById('prop-panel') || document.querySelector('#panel-right .panel-body') || document.body;
  return { picker: !!p.querySelector('.grid-picker'), colw: !!document.getElementById('ss-grid-band-colw'), rowh: !!document.getElementById('ss-grid-band-rowh'),
    ratio: !!document.getElementById('ss-grid-ratio'), rowhAll: !!document.getElementById('ss-grid-rowh-0'), chips: p.querySelectorAll('button[data-scope]').length, cellHead: !!document.getElementById('ss-gcell-at') }; });
async function tapBand(page, axis, i) {
  const sel = `#ss-handles-overlay .fg-band[data-axis="${axis}"][data-i="${i}"]`;
  const r = await waitStableRect(page, sel);
  await page.mouse.click(r.cx, r.cy); await frames2(page);
}
async function setInput(page, id, v) { await page.evaluate(({ id, v }) => { const e = document.getElementById(id); e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, { id, v }); await frames2(page); }

test('K1 ⓐ 그리드 고름 → 피커 · 3×2 칸 누름 = 3열 2행 · ⌘Z 한 번 = 2×1', async ({ page }) => {
  const s = await scene(page);
  expect((await panel(page)).picker, '★옛 피커(.grid-picker)').toBe(true);
  await page.evaluate(() => { const t = document.querySelector('.grid-picker'); const b = t?.closest('[id$="-size-body"], details, .prop-section'); if (b && b.style.display === 'none') b.style.display = 'block'; });
  const cell = page.locator('.grid-picker .grid-picker-cell[data-r="2"][data-c="3"]');
  await cell.scrollIntoViewIfNeeded(); await cell.click(); await frames2(page);
  const g = await grid(page, s.host);
  expect([g.cols.length, g.rows.length], '3열 2행').toEqual([3, 2]);
  await page.evaluate(() => window.undo()); await frames2(page);
  const g0 = await grid(page, s.host);
  expect([g0.cols.length, g0.rows.length], '⌘Z 한 번').toEqual([2, 1]);
  expect(s.errs).toEqual([]);
});

test('K2 ⓑ 비율 1:2 → 균등 = 1fr 1fr · ⌘Z 한 번 = 1:2', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate((host) => { window.frameGridSetColRatio(document.getElementById(host), '1:2'); window.showFrameProperties(document.getElementById(host)); window.clearHistory?.(); window.pushHistory?.(); }, s.host);
  expect((await grid(page, s.host)).cols, '[전제] 1:2').toEqual(['1fr', '2fr']);
  expect(await page.locator('#ss-grid-ratio-reset').count(), '★균등 단추').toBe(1);
  await rpTab(page, 'design'); const b = await showComp(page, '#ss-grid-ratio-reset', { what: 'K2 균등(Component «Grid»)' });   // C7c 기대 고침(nk-c7c-51 B) — 누름 점·단언 그대로
  await b.click(); await frames2(page);
  expect((await grid(page, s.host)).cols).toEqual(['1fr', '1fr']);
  await page.evaluate(() => window.undo()); await frames2(page);
  expect((await grid(page, s.host)).cols, '⌘Z 한 번').toEqual(['1fr', '2fr']);
  expect(s.errs).toEqual([]);
});

test('K3 ⓒ 열 머리띠 고름 → 패널 = 그 열 비율 하나 · 3 = 그 열만 3fr', async ({ page }) => {
  const s = await scene(page, 2);
  await tapBand(page, 'col', 1);
  const p = await panel(page);
  expect({ colw: p.colw, picker: p.picker, rowh: p.rowh, rowhAll: p.rowhAll }, '★열 고름 패널').toEqual({ colw: true, picker: false, rowh: false, rowhAll: false });
  await setInput(page, 'ss-grid-band-colw', 3);
  expect((await grid(page, s.host)).cols).toEqual(['1fr', '3fr']);
  expect(s.errs).toEqual([]);
});

test('K4 ⓒ 행 머리띠 고름 → 패널 = 그 행 높이 하나 · 120 = 그 행만 120px', async ({ page }) => {
  const s = await scene(page, 2);
  await tapBand(page, 'row', 1);
  const p = await panel(page);
  expect({ rowh: p.rowh, picker: p.picker, colw: p.colw, ratio: p.ratio }, '★행 고름 패널').toEqual({ rowh: true, picker: false, colw: false, ratio: false });
  await setInput(page, 'ss-grid-band-rowh', 120);
  const g = await grid(page, s.host);
  expect(g.rows[1]).toBe('120px');
  expect(g.rows[0], '다른 행 그대로').not.toBe('120px');
  expect(s.errs).toEqual([]);
});

test('K5 [지킴] 칸 고름 = 칸 머리 · 피커 없음', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate((host) => { const k = document.getElementById(host).children[0]; window.deselectAll(); k.classList.add('selected'); window._activeFrame = k; window.showFrameProperties(k); }, s.host);
  const p = await panel(page);
  expect({ cellHead: p.cellHead, picker: p.picker }).toEqual({ cellHead: true, picker: false });
  expect(s.errs).toEqual([]);
});

test('K6 [지킴] ⓒ 탭 칩 0(새 패널엔 원래 없음 · 넣지 않음을 지킴)', async ({ page }) => {
  const s = await scene(page);
  expect((await panel(page)).chips).toBe(0);
  await tapBand(page, 'col', 0);
  expect((await panel(page)).chips).toBe(0);
  expect(s.errs).toEqual([]);
});
