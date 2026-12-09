/* frame-grid-9470-undo-rebind-alive.dom.spec.js — ⑦ merge 문 ⑴(탑 리뷰 · 대성 261209 · 네갭 grep 좁힘) · 시험 = 샤샤
 *   이미 있음(안 짬): 79 U1 칠·U2 열 간격·U3 · gutter-12690 행 거터 ⌘Z · 9470-panel K1·K2
 *   S1 패널 행 높이(머리띠 고름 → #ss-grid-band-rowh) 140 → 200 → 진짜 ⌘Z 한 번 = 앞 값(캔버스 행 140px)
 *   O1~O3 프로젝트 열기(serializeProject → applyProjectData = rebindAll 다시 그림 · _frame-judge-294 reopen 꼴) 뒤 진짜 고름 → 값 바꿈 = 캔버스 바뀜(먹통 아님) + ⌘Z 한 번 = 앞 값
 *     O1 칸 칠(#ss-fill-add ＋ 뒤 #ss-bg-hex 111111) · O2 호스트 열 간격(#ss-grid-colgap 60) · O3 행 높이(머리띠 → #ss-grid-band-rowh 200)
 *   값 넣기 = 진짜 클릭·⌘A·입력·Enter · ⌘Z = 진짜 키 · 칸 안 보이면 Component/Design 탭 진짜 클릭([차림:…] 이름 박음)
 *   바탕 = nk 87b545fe1(→ 네갭 새 머리) · 관리자 켬 = __admin._forceState
 * ⛔고정 대기 0 · 공유 하네스 손 0 · 인텔 = 문법만(판 = 인텔 줄) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.__admin?._forceState?.({ ok: true, isAdmin: true });
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const host = window.addFrameGrid({ cols: 2, rows: 1, colGap: 24, rowGap: 16, cellPad: 8 }); const h = document.getElementById(host);
    h.dataset.gridRows = JSON.stringify([{ s: '140px' }]); window.applyFrameGrid(h);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => +a.dataset.gc - +b.dataset.gc).map((k) => k.id);
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host, cells };
  });
  await settle(page);
  return { errs, ...s };
}
const ctr = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
const hostPicked = (page, host) => page.evaluate((host) => { const h = document.getElementById(host); return h.classList.contains('selected') && window._activeFrame === h; }, host);
const cellPicked = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); return e.classList.contains('fg-cell-selected') || (e.classList.contains('selected') && window._activeFrame === e); }, id);
async function pickHost(page, s) { if (await hostPicked(page, s.host)) return; await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); const p = await ctr(page, s.cells[1]); await page.mouse.click(p.x, p.y); await frames2(page); expect(await hostPicked(page, s.host), '[차림:호스트 고름] 첫 클릭 = 호스트').toBe(true); }
async function pickCell(page, s) { await pickHost(page, s); const p = await ctr(page, s.cells[0]); await page.mouse.click(p.x, p.y); await frames2(page); expect(await cellPicked(page, s.cells[0]), '[차림:칸 고름] 둘째 클릭 = 칸').toBe(true); }

/* 안 보이면 Component → Design 탭 진짜 클릭 · 그래도면 [차림:…] 빨강(이름 박음) */
async function reveal(page, sel, what) {
  const vis = () => page.evaluate((s) => { const e = document.querySelector(s); return !!e && e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 0; }, sel);
  const tried = [];
  for (const tab of ['component', 'design']) {
    if (await vis()) break;
    const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${tab}"]`);
    if (await t.count() && !(await t.isDisabled())) { tried.push(tab); await t.click(); await frames2(page); }
  }
  expect(await vis(), `[차림:${what}] ${sel} 보임(해 본 탭 ${tried.join('·') || '없음'})`).toBe(true);
}
async function typeIn(page, sel, v, what) {
  await reveal(page, sel, what);
  const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded({ timeout: 5000 }); const r = await l.boundingBox();
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await page.keyboard.press('Meta+a'); await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await frames2(page);
  await page.evaluate(() => document.activeElement?.blur?.()); await settle(page);
}
async function clickIn(page, sel, what) { await reveal(page, sel, what); const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded({ timeout: 5000 }); const r = await l.boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await frames2(page); }
async function undo(page) { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await settle(page); }

async function tapRowBand(page, i = 0) {
  const sel = `#ss-handles-overlay .fg-band[data-axis="row"][data-i="${i}"]`;
  await page.waitForFunction((sel) => !!document.querySelector(sel), sel, { timeout: 5000 }).catch(() => null);
  const r = await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, own: document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) === e }; }, sel);
  expect(r && r.own, `[차림:행 머리띠 ${i} 누름] ${sel} 있음·누를 점 임자`).toBe(true);
  await page.mouse.click(r.x, r.y); await frames2(page);
}
async function reopen(page) { await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.deselectAll?.(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); }); await settle(page); }
const rows0 = (page, s) => page.evaluate((h) => getComputedStyle(document.getElementById(h)).gridTemplateRows.split(' ')[0], s.host);

test('S1 행 머리띠 고름 → 패널 행 높이 200 → ⌘Z 한 번 = 앞 값', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s); await tapRowBand(page, 0);
  const v0 = await rows0(page, s);
  await typeIn(page, '#panel-right #ss-grid-band-rowh', 200, '패널 행 높이 200');
  expect(await rows0(page, s), '[차림:행 높이 바뀜]').toBe('200px');
  await undo(page);
  expect(await rows0(page, s), `S1 ⌘Z 한 번 = 앞 값 ${v0}`).toBe(v0);
  expect(s.errs).toEqual([]);
});

const OPEN = [
  { k: 'O1', name: '칸 칠', who: 'cell', sel: '#panel-right #ss-bg-hex', v: '111111',
    pre: async (page) => { if (!(await page.locator('#panel-right #ss-bg-hex').count())) await clickIn(page, '#panel-right #ss-fill-add', 'Fill ＋'); },
    read: (page, s) => page.evaluate((c) => getComputedStyle(document.getElementById(c)).backgroundColor, s.cells[0]), want: 'rgb(17, 17, 17)' },
  { k: 'O2', name: '호스트 열 간격', who: 'host', sel: '#panel-right #ss-grid-colgap', v: 60,
    read: (page, s) => page.evaluate((h) => getComputedStyle(document.getElementById(h)).columnGap, s.host), want: '60px' },
  { k: 'O3', name: '행 높이(머리띠)', who: 'host', sel: '#panel-right #ss-grid-band-rowh', v: 200, pre: (page) => tapRowBand(page, 0),
    read: (page, s) => rows0(page, s), want: '200px' },
];
for (const c of OPEN) {
  test(`${c.k} 프로젝트 열기(다시 그림) 뒤 ${c.name} 바꿈 = 캔버스 바뀜(먹통 아님) · ⌘Z 한 번 = 앞 값`, async ({ page }) => {
    const s = await scene(page);
    await reopen(page);
    expect(await page.evaluate((s) => !!document.getElementById(s.host) && s.cells.every((id) => !!document.getElementById(id)), s), '[차림:열기 뒤 같은 id]').toBe(true);
    if (c.who === 'host') await pickHost(page, s); else await pickCell(page, s);
    if (c.pre) await c.pre(page);
    const v0 = await c.read(page, s);
    await typeIn(page, c.sel, c.v, `${c.name} ${c.v}`);
    const alive = (await c.read(page, s)) === c.want;
    await undo(page);
    const v2 = await c.read(page, s);
    expect({ alive, back: v2 === v0 }, `${c.k} 열기 뒤 ${c.name} ${c.v} = 캔버스 ${c.want} · ⌘Z 한 번 = 앞 값 ${v0}(받음 ${v2})`).toEqual({ alive: true, back: true });
    expect(s.errs).toEqual([]);
  });
}
