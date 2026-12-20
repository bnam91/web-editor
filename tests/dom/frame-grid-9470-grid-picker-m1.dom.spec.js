/* frame-grid-9470-grid-picker-m1.dom.spec.js — M1(지디 · 13584 ② 고침 줄 맨 앞) · 현빈 13671 «그리드 피커의 부품이다 기억해 놔» · 대성 · 시험 = 샤샤 · 고침 = 네갭
 *   부품 = srv ~/Downloads/goditor-13251/PART-grid-picker-13671.md(8910 grid-v1):
 *     머리 줄 .ui-s2-main.prop-row = 칸1 .ui-s2-cell 라벨 «Grid picker» + .prop-icon-input[data-part=number](.prop-xy-label «열» + input.prop-number)
 *       · 칸2 같은 꼴 «행» · 끝 슬롯 button.prop-chain-btn[data-part=end-slot] 접기(aria-expanded) · 그 아래 접히는 몸 = .grid-picker 8열×8행 64칸 · 고른 범위 .active
 *   새 그리드 호스트 진짜 클릭 고름 → Layout 안:
 *     G1 머리 줄 꼴(위 클래스·차례 · 열/행 숫자 = 칸 수 · 숫자 칸 = 옛 id #ss-grid-cols/#ss-grid-rows)
 *     G2 처음 = 펼침(aria-expanded true · 8910 grid-v1 실물) · 끝 슬롯 진짜 클릭 = 피커 몸 접힘/펼침 · aria-expanded 따라 바뀜(두 번 = 처음)
 *     G3 [지킴] 피커 64칸 · 8열 · 지금 범위(2×2)만 .active
 *     G4 [지킴] 열 숫자 진짜 입력 = 칸 수 바뀜 · 진짜 ⌘Z 한 번 = 처음 · 피커 칸 진짜 클릭도 칸 수 바뀜
 *     G5 [지킴] 옛 id(#ss-grid-picker · #ss-grid-cols · #ss-grid-rows) 그대로 · 간격 슬라이더(#ss-grid-colgap/rowgap) = 같은 Layout 묶음 · 피커 뒤 자리
 *   기대(004467407): G1·G2 = 빨강(지금 = «Grid (C×R) — 칸 수 바꾸기» 라벨 + 피커 + 열/행 줄 · 접기 없음) · G3~G5 = [지킴]
 * ⛔고정 대기 0 · 인텔 = 문법만(대성 판) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const { rpTab } = require('./_comp-tab.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '90px' }, { s: '90px' }]); window.applyFrameGrid(h);
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  });
  await settle(page);
  const k = await page.evaluate((host) => { const c = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '0' && x.dataset.gc === '1').getBoundingClientRect(); return { x: c.left + c.width / 2, y: c.top + c.height / 2 }; }, host);
  await page.mouse.click(k.x, k.y); await frames2(page);   // 9470 ① 첫 클릭 = 그리드 호스트
  expect(await page.evaluate((h) => window._activeFrame?.id === h && document.getElementById(h).classList.contains('selected'), host), '[전제] 진짜 클릭 = 그리드 호스트 고름').toBe(true);
  await rpTab(page, 'design');
  return { errs, host };
}
const dims = (page, host) => page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host)); return { cols: g.cols.length, rows: g.rows.length }; }, host);
const vis = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, sel);
/* 머리 줄 읽기 — #ss-grid-cols 를 품은 .ui-s2-main.prop-row */
const head = (page) => page.evaluate(() => {
  const n = document.getElementById('ss-grid-cols'); const row = n?.closest('.ui-s2-main.prop-row'); if (!row) return { row: false, near: n?.parentElement?.className || null };
  const kind = (e) => e.matches('.ui-s2-cell') ? 'cell' : e.matches('button.prop-chain-btn[data-part="end-slot"]') ? 'end' : e.className || e.tagName;
  const cellOf = (c) => { if (!c) return null; const ii = c.querySelector('.prop-icon-input[data-part="number"]'); const cl = c.cloneNode(true); cl.querySelector('.prop-icon-input')?.remove();
    const inp = ii?.querySelector('input.prop-number'); return { label: cl.textContent.replace(/[\s​]+/g, ' ').trim(), xy: (ii?.querySelector('.prop-xy-label')?.textContent || '').trim(), id: inp?.id || null, val: inp?.value ?? null }; };
  const kids = [...row.children], cells = kids.filter((e) => e.matches('.ui-s2-cell')), end = kids.find((e) => e.matches('button.prop-chain-btn[data-part="end-slot"]'));
  const grp = row.closest('.prop-section[data-sec-group], .prop-section[data-sec]');
  return { row: true, kinds: kids.map(kind), c1: cellOf(cells[0]), c2: cellOf(cells[1]), aria: end?.getAttribute('aria-expanded') ?? null,
    inLayout: /\b(layout|padding|size)\b/.test(grp?.dataset.secGroup || grp?.closest('[data-sec-group]')?.dataset.secGroup || grp?.dataset.sec || '') };
});
async function typeNum(page, sel, v) {
  const loc = page.locator(sel); await expect(loc, `[전제] ${sel}`).toHaveCount(1); await loc.scrollIntoViewIfNeeded();
  const r = await waitStableRect(page, sel); await page.mouse.click(r.cx, r.cy, { clickCount: 3 });
  await page.keyboard.press('Meta+a'); await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await frames2(page);
}
async function undoKey(page) { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page); }
const END = '#panel-right .ui-s2-main.prop-row:has(#ss-grid-cols) > button.prop-chain-btn[data-part="end-slot"]';

test('G1 머리 줄 = .ui-s2-main.prop-row [칸 «Grid picker» 열 N | 칸 행 M | 끝 슬롯] · 숫자 = 칸 수 · 옛 id · Layout 안', async ({ page }) => {
  const s = await scene(page);
  const h = await head(page);
  expect(h, `G1 머리 줄 꼴(부품 13671 · 받은 ${JSON.stringify(h)})`).toEqual({ row: true, kinds: ['cell', 'cell', 'end'],
    c1: { label: 'Grid picker', xy: 'Columns', id: 'ss-grid-cols', val: '2' }, c2: { label: '', xy: 'Rows', id: 'ss-grid-rows', val: '2' }, aria: 'true', inLayout: true });   // 처음 = 펼침(대성 판정 · 8910 grid-v1 실물 aria-expanded="true" title «접기»)
  expect(s.errs).toEqual([]);
});
test('G2 끝 슬롯 진짜 클릭 = 피커 몸 접힘/펼침 · aria-expanded 따라감 · 두 번 = 처음', async ({ page }) => {
  const s = await scene(page);
  await expect(page.locator(END), '[전제] 머리 줄 끝 슬롯(부품 13671)').toHaveCount(1);
  const st = async () => ({ aria: await page.locator(END).getAttribute('aria-expanded'), body: await vis(page, '#ss-grid-picker') });
  const a0 = await st();
  expect(a0, 'G2 처음 = 펼침(aria true · 몸 보임 · 대성 판정 = 8910 grid-v1 실물)').toEqual({ aria: 'true', body: true });
  await page.locator(END).scrollIntoViewIfNeeded(); const r = await waitStableRect(page, END);
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  const a1 = await st();
  expect(a1, 'G2 한 번 = 반대(aria·몸)').toEqual({ aria: a0.aria === 'true' ? 'false' : 'true', body: !a0.body });
  const r2 = await waitStableRect(page, END); await page.mouse.click(r2.cx, r2.cy); await frames2(page);
  expect(await st(), 'G2 두 번 = 처음').toEqual(a0);
  expect(s.errs).toEqual([]);
});
async function openPicker(page) {   // 접혀 있으면 끝 슬롯 진짜 클릭(없으면 = 지금 꼴 · 늘 펼침)
  if (await vis(page, '#ss-grid-picker')) return;
  const r = await waitStableRect(page, END); await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await vis(page, '#ss-grid-picker'), '[전제] 피커 몸 펼침').toBe(true);
}
test('G3 [지킴] 피커 = 64칸 · 8열 · 지금 범위(2×2)만 .active', async ({ page }) => {
  const s = await scene(page); await openPicker(page);
  const p = await page.evaluate(() => { const g = document.getElementById('ss-grid-picker'); const ks = [...g.querySelectorAll('.grid-picker-cell')];
    return { n: ks.length, cols: getComputedStyle(g).gridTemplateColumns.split(' ').length, active: ks.filter((k) => k.classList.contains('active')).map((k) => `${k.dataset.r},${k.dataset.c}`).sort() }; });
  expect(p, 'G3 피커 칸').toEqual({ n: 64, cols: 8, active: ['1,1', '1,2', '2,1', '2,2'] });
  expect(s.errs).toEqual([]);
});
test('G4 [지킴] 열 숫자 진짜 입력 3 = 칸 3×2 · 진짜 ⌘Z 한 번 = 2×2 · 피커 칸(열 2·행 3) 진짜 클릭 = 2×3', async ({ page }) => {
  const s = await scene(page);
  await typeNum(page, '#ss-grid-cols', 3);
  expect(await dims(page, s.host), 'G4 열 3').toEqual({ cols: 3, rows: 2 });
  await undoKey(page);
  expect(await dims(page, s.host), 'G4 ⌘Z 한 번 = 처음').toEqual({ cols: 2, rows: 2 });
  await page.evaluate((h) => { const e = document.getElementById(h); if (window._activeFrame !== e) { window.deselectAll(); e.classList.add('selected'); window._activeFrame = e; window.showFrameProperties(e); } }, s.host);   // ⌘Z 뒤 패널 다시(차림)
  await rpTab(page, 'design'); await openPicker(page);
  const sel = '#ss-grid-picker .grid-picker-cell[data-r="3"][data-c="2"]';
  await page.locator(sel).scrollIntoViewIfNeeded(); const r = await waitStableRect(page, sel); await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await dims(page, s.host), 'G4 피커 2×3').toEqual({ cols: 2, rows: 3 });
  expect(s.errs).toEqual([]);
});
test('G5 [지킴] 옛 id 그대로(#ss-grid-picker · #ss-grid-cols · #ss-grid-rows) · 간격 슬라이더 = 같은 Layout 묶음 · 피커 뒤 자리', async ({ page }) => {
  const s = await scene(page); await openPicker(page);
  const r = await page.evaluate(() => { const ids = ['ss-grid-picker', 'ss-grid-cols', 'ss-grid-rows', 'ss-grid-colgap-slider', 'ss-grid-colgap', 'ss-grid-rowgap-slider', 'ss-grid-rowgap'];
    const el = Object.fromEntries(ids.map((i) => [i, document.getElementById(i)])); const grp = (e) => e?.closest('[data-sec-group]') || e?.closest('.prop-section[data-sec]');
    const after = (a, b) => !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING));
    return { have: ids.filter((i) => el[i]), sameGroup: grp(el['ss-grid-colgap']) === grp(el['ss-grid-picker']) && grp(el['ss-grid-rowgap']) === grp(el['ss-grid-picker']), gapAfterPicker: after(el['ss-grid-picker'], el['ss-grid-colgap-slider']) && after(el['ss-grid-colgap-slider'], el['ss-grid-rowgap-slider']) }; });
  expect(r, 'G5').toEqual({ have: ['ss-grid-picker', 'ss-grid-cols', 'ss-grid-rows', 'ss-grid-colgap-slider', 'ss-grid-colgap', 'ss-grid-rowgap-slider', 'ss-grid-rowgap'], sameGroup: true, gapAfterPicker: true });
  await typeNum(page, '#ss-grid-rows', 3);
  expect(await dims(page, s.host), 'G5 #ss-grid-rows 배선 그대로').toEqual({ cols: 2, rows: 3 });
  expect(s.errs).toEqual([]);
});
