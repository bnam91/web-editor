/* ng-13249-rest.dom.spec.js — 13249 남은 손 ⑪·⑩ · 대성 261210 (지디 14:30) · 빨강 = ② 시험 · 고침 = 네갭
 *   ⑪ 우측 패널 머리 이름 = 레이어 줄 이름
 *     H1 새 그리드 칸 고름 → 머리 이름 = 레이어 줄 이름(2×2 의 r1·c0 = «A•2» 꼴)            [빨강 기대]
 *     H2 레이어에서 이름 «Hero» 로 바꿈(더블클릭·글·Enter) → 머리도 «Hero»                    [빨강 기대]
 *     H3 새 그리드 호스트 고름 → 머리 이름 = 레이어 줄 이름                                   [지킴]
 *     H4 보통 프레임 머리 무변(이름 «Frame» · 레이어 줄과 같음)                                [지킴]
 *     H5 옛 그리드 머리 무변(«Grid Block» 그대로)                                            [지킴]
 *   ⑩ 새 그리드 블럭 배경 켬 = 감싼 틀 상하 패딩 30
 *     P1 켬 → 감싼 틀 data-pad-y = 30 · 위·아래 padding 30px                                  [빨강 기대]
 *     P2 같은 섹션 보통 프레임·옛 그리드의 padding·data-pad-* 켜기 전후 무변                   [지킴]
 *   관리자 문 = _ng-admin.js 한 줄 · ⛔고정 대기 0 · 누름은 진짜 마우스(켬 단추 = Component 탭 special «Grid» → _comp-tab showComp) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const { showComp, rpTab } = require('./_comp-tab.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const TOGGLE = '#ss-grid-bbg-toggle';

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const sel = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; };
    sel(); const host = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 });
    sel(); const b0 = new Set(sec.querySelectorAll('.frame-block')); window.addFrameBlock?.();
    const fr = [...sec.querySelectorAll('.frame-block')].find((e) => !b0.has(e) && e.dataset.gridCell !== 'true')?.id || null;
    sel(); const g0 = new Set(sec.querySelectorAll('.grid-block')); window.addGridBlock?.();
    const old = [...sec.querySelectorAll('.grid-block')].find((e) => !g0.has(e))?.id || null;
    if (fr) { const f = document.getElementById(fr); f.dataset.padY = '12'; f.dataset.padX = '12'; f.style.padding = '12px'; }
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    return { host, fr, old, sec: sec.id };
  });
  await settle(page);
  expect(ids.fr, '[전제] 보통 프레임 만들어짐').toBeTruthy();
  expect(ids.old, '[전제] 옛 그리드 만들어짐').toBeTruthy();
  return { errs, ...ids };
}
/* 그리드 레이어 줄 펼침 — 칸 줄이 아직 안 그려졌으면(접힘) 꺾쇠 진짜 클릭 */
async function openGridRow(page, host) {
  const shown = () => page.evaluate((host) => [...document.getElementById(host).children].some((k) => k.dataset.gridCell === 'true' && k._layerItem && k._layerItem.isConnected), host);
  if (await shown()) return;
  const c = await page.evaluate((host) => { const it = document.getElementById(host)._layerItem, ch = it && it.querySelector('.layer-chevron'); if (!ch) return null; it.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = ch.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, host);
  expect(c, '[전제] 그리드 레이어 줄 꺾쇠').toBeTruthy();
  await page.mouse.click(c.x, c.y); await frames2(page);
  expect(await shown(), '[전제] 꺾쇠 뒤 칸 레이어 줄이 그려짐').toBe(true);
}
const cellOf = (page, host, r, c) => page.evaluate(([host, r, c]) => [...document.getElementById(host).children].find((k) => k.dataset.gridCell === 'true' && k.dataset.gr === String(r) && k.dataset.gc === String(c))?.id || null, [host, r, c]);
const layerName = (page, id) => page.evaluate((id) => { const it = document.getElementById(id)?._layerItem; return it && it.isConnected ? (it.querySelector('.layer-item-name')?.textContent || '').trim() : null; }, id);
const headName = (page) => page.evaluate(() => (document.querySelector('#panel-right .prop-block-label .prop-block-name')?.textContent || '').trim());
/* 사람 길과 같은 고름 — 앱의 고름 문(칸·프레임) + 패널 그림 */
const pickFrame = async (page, id) => { await page.evaluate((id) => { const k = document.getElementById(id); window.deselectAll(); k.classList.add('selected'); window._activeFrame = k; window.showFrameProperties(k); window.showFrameHandles?.(k); }, id); await frames2(page); };

test('H1 새 그리드 칸 고름 → 패널 머리 이름 = 레이어 줄 이름(A•2 꼴)', async ({ page }) => {
  const s = await scene(page); await openGridRow(page, s.host);
  const cell = await cellOf(page, s.host, 1, 0); expect(cell, '[전제] 칸 r1·c0').toBeTruthy();
  const row = await layerName(page, cell);
  expect(row, '[전제] 레이어 줄 이름 = 자리 이름 A•2').toBe('A•2');
  await pickFrame(page, cell);
  expect(await headName(page), `H1 머리 이름 = 레이어 줄 «${row}»`).toBe(row);
  expect(s.errs).toEqual([]);
});

test('H2 레이어에서 이름 바꿈 → 패널 머리도 그 이름', async ({ page }) => {
  const s = await scene(page); await openGridRow(page, s.host);
  const cell = await cellOf(page, s.host, 1, 0);
  await pickFrame(page, cell);
  const b = await page.evaluate((id) => { const n = document.getElementById(id)._layerItem.querySelector('.layer-item-name'); n.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = n.getBoundingClientRect(); return { x: r.left + Math.min(12, r.width / 2), y: r.top + r.height / 2 }; }, cell);
  await page.mouse.dblclick(b.x, b.y); await frames2(page);
  expect(await page.evaluate((id) => document.getElementById(id)._layerItem.querySelector('.layer-item-name').isContentEditable, cell), '[전제] 이름 고치기 열림').toBe(true);
  await page.keyboard.press('Meta+a'); await page.keyboard.type('Hero'); await page.keyboard.press('Enter'); await frames2(page);
  expect(await layerName(page, cell), '[전제] 레이어 줄 = Hero').toBe('Hero');
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected') || window._activeFrame?.id === id, cell), '[전제] 그 칸이 고른 채').toBe(true);
  expect(await headName(page), 'H2 머리 이름도 Hero').toBe('Hero');
  expect(s.errs).toEqual([]);
});

test('H3 [지킴] 새 그리드 호스트 머리 = 레이어 줄 이름', async ({ page }) => {
  const s = await scene(page);
  const row = await layerName(page, s.host); expect(row, '[전제] 호스트 레이어 줄').toBeTruthy();
  await pickFrame(page, s.host);
  expect(await headName(page), `H3 머리 = 레이어 줄 «${row}»`).toBe(row);
  expect(s.errs).toEqual([]);
});

test('H4 [지킴] 보통 프레임 머리 무변 — Frame · 레이어 줄과 같음', async ({ page }) => {
  const s = await scene(page);
  const row = await layerName(page, s.fr);
  await pickFrame(page, s.fr);
  expect({ head: await headName(page), row }, 'H4').toEqual({ head: 'Frame', row: 'Frame' });
  expect(s.errs).toEqual([]);
});

test('H5 [지킴] 옛 그리드 머리 무변 — 머리 = 레이어 줄 이름', async ({ page }) => {
  const s = await scene(page);
  const row = await layerName(page, s.old); expect(row, '[전제] 옛 그리드 레이어 줄').toBeTruthy();
  await page.evaluate((id) => { const b = document.getElementById(id); window.deselectAll(); b.classList.add('selected'); window.showGridProperties(b, null); }, s.old); await frames2(page);
  const head = await headName(page);
  expect({ head, row }, 'H5 옛 그리드 머리 = «Grid Block»(레이어 줄 «Grid» 와 달라도 그대로 — 지킴)').toEqual({ head: 'Grid Block', row: 'Grid' });
  expect(s.errs).toEqual([]);
});

/* ── ⑩ ── 블럭 배경 켬 */
const padSnap = (page, ids) => page.evaluate((ids) => Object.fromEntries(ids.map((id) => { const e = document.getElementById(id), cs = getComputedStyle(e);
  return [id, { ds: Object.fromEntries(Object.entries(e.dataset).filter(([k]) => /^pad/i.test(k))), css: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].join(' '), inline: e.style.padding }]; })), ids);
async function turnOn(page, s) {
  const k = await page.evaluate((host) => { const c = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '0' && x.dataset.gc === '1'); c.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = c.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, s.host);
  await page.mouse.click(k.cx, k.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  expect(await page.locator(TOGGLE).count(), `[전제] 블럭 배경 켬 단추 ${TOGGLE}`).toBe(1);
  await rpTab(page, 'design');
  const loc = await showComp(page, TOGGLE, { what: '블럭 배경 켬' });
  const b = await loc.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page);
  await rpTab(page, 'design');
  const w = await page.evaluate((host) => { const p = document.getElementById(host).parentElement; return p && p.dataset.gridBbg === '1' ? p.id : null; }, s.host);
  expect(w, '[전제] 켬 = 감싼 틀(data-grid-bbg=1) 생김').toBeTruthy();
  return w;
}

test('P1 새 그리드 블럭 배경 켬 → 감싼 틀 data-pad-y 30 · 위·아래 30px', async ({ page }) => {
  const s = await scene(page);
  const w = await turnOn(page, s);
  const got = await page.evaluate((w) => { const e = document.getElementById(w), cs = getComputedStyle(e); return { padY: e.dataset.padY ?? null, top: cs.paddingTop, bottom: cs.paddingBottom }; }, w);
  expect(got, `P1 감싼 틀 ${w}`).toEqual({ padY: '30', top: '30px', bottom: '30px' });
  expect(s.errs).toEqual([]);
});

test('P2 [지킴] 같은 섹션 보통 프레임·옛 그리드 padding·data-pad-* 켜기 전후 무변', async ({ page }) => {
  const s = await scene(page);
  const before = await padSnap(page, [s.fr, s.old]);
  await turnOn(page, s);
  expect(await padSnap(page, [s.fr, s.old]), 'P2 켜기 전후').toEqual(before);
  expect(s.errs).toEqual([]);
});
