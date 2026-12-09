/* frame-grid-9470-undo-keeps-pick-79.dom.spec.js — 79 새 그리드 ⌘Z 뒤 고름 그대로(지디 · 대성 261209 · 빨강 먼저) · 시험 = 샤샤
 *   기대: 값 바꾼 뒤 진짜 ⌘Z 한 번 = 값 원래 + 그때 고른 것(칸 · 호스트 · 여러 칸 · 칸 안 글) 그대로 고름(패널도 그 대상)
 *   U1 칸 고른 채 칠(#ss-bg-hex) 111111 → ⌘Z = 칠 원래 · 그 칸 고름 그대로
 *   U2 호스트 고른 채 열 간격(#ss-grid-colgap) 60 → ⌘Z = 24 · 호스트 고름 그대로
 *   U3 칸 둘(첫 칸 고름 + ⌘클릭) 고른 채 칠 111111 → ⌘Z = 둘 다 칠 원래 · 둘 다 고름
 *   U4 [지킴] 칸 안 글 블럭 고른 채 글 크기(#txt-size-number) 40 → ⌘Z = 크기 원래 · 그 글 고름 그대로
 *   고름 = 진짜 클릭(97 꼴 · 첫 = 그리드 · 둘째 = 칸 · 글 = 한 겹씩) · 값 넣기 = 진짜 클릭·입력·Enter · ⌘Z = 진짜 키
 *   바탕 = test/79-ng-c8b 77e62459b(빨강 기대) · 관리자 켬 = __admin._forceState(13579 ④ 문 뒤에도 addFrameGrid 차림)
 * ⛔고정 대기 0 · 인텔 = 문법만 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, { text = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async (text) => {
    window.__admin?._forceState?.({ ok: true, isAdmin: true });
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const host = window.addFrameGrid({ cols: 2, rows: 1, colGap: 24, rowGap: 16, cellPad: 8 }); const h = document.getElementById(host);
    h.dataset.gridRows = JSON.stringify([{ s: '140px' }]); window.applyFrameGrid(h);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => +a.dataset.gc - +b.dataset.gc).map((k) => k.id);
    if (text) { window.deselectAll(); window.selectSection(sec); window._activeFrame = document.getElementById(cells[0]); window.addTextBlock('body', { content: '칸 글' }); [...document.getElementById(cells[0]).querySelectorAll('.text-block')].pop().id = 'u79t'; }
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host, cells };
  }, text);
  await settle(page);
  return { errs, ...s };
}
const ctr = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
const pickedCells = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((x) => window.isFrameGridCell(x) && (x.classList.contains('fg-cell-selected') || (x.classList.contains('selected') && window._activeFrame === x))).map((x) => x.id).sort(), host);
const hostPicked = (page, host) => page.evaluate((host) => { const h = document.getElementById(host); return h.classList.contains('selected') && window._activeFrame === h; }, host);
const bgOf = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); return { bg: e.dataset.bg ?? null, css: getComputedStyle(e).backgroundColor }; }, id);
async function pickHost(page, s) { const p = await ctr(page, s.cells[1]); await page.mouse.click(p.x, p.y); await frames2(page); expect(await hostPicked(page, s.host), '[전제] 첫 클릭 = 호스트').toBe(true); }
async function pickCell(page, s, i) { await pickHost(page, s); const p = await ctr(page, s.cells[i]); await page.mouse.click(p.x, p.y); await frames2(page); expect(await pickedCells(page, s.host), `[전제] 둘째 클릭 = 칸 ${i}`).toEqual([s.cells[i]]); }
async function typeIn(page, sel, v) {
  const l = page.locator(`#panel-right ${sel}`).first(); await expect(l, `[전제] ${sel} 칸`).toHaveCount(1); await l.scrollIntoViewIfNeeded();
  const r = await l.boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await page.keyboard.press('Meta+a'); await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await frames2(page);
}
/* 칠 켬 — 새 칸은 칠 없음(Fill 절 = ＋ 단추 #ss-fill-add 만 · 색 칸 #ss-bg-hex 없음 · 지혜맥 20763dac3 판 U1·U3 [전제] 빨강 = 시험 탓) → ＋ 진짜 클릭 · «원래» = 켠 뒤 값 */
async function fillOn(page) {
  if (await page.locator('#panel-right #ss-bg-hex').count()) return;
  const a = page.locator('#panel-right #ss-fill-add'); await expect(a, '[전제] Fill ＋ 단추').toHaveCount(1); await a.scrollIntoViewIfNeeded();
  const r = await a.boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await frames2(page);
  await expect(page.locator('#panel-right #ss-bg-hex'), '[전제] ＋ 뒤 색 칸').toHaveCount(1);
}
async function undo(page) { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await settle(page); }

test('U1 칸 고른 채 칠 111111 → ⌘Z = 칠 원래 · 그 칸 고름 그대로', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s, 0);
  await fillOn(page);
  expect(await pickedCells(page, s.host), '[전제] ＋ 뒤에도 칸 고름').toEqual([s.cells[0]]);
  const b0 = await bgOf(page, s.cells[0]);
  await typeIn(page, '#ss-bg-hex', '111111');
  expect((await bgOf(page, s.cells[0])).css, '[전제] 칠 바뀜').toBe('rgb(17, 17, 17)');
  await undo(page);
  expect({ bg: await bgOf(page, s.cells[0]), picked: await pickedCells(page, s.host) }, 'U1 ⌘Z = 칠 원래 + 칸 고름 그대로').toEqual({ bg: b0, picked: [s.cells[0]] });
  expect(s.errs).toEqual([]);
});
test('U2 호스트 고른 채 열 간격 60 → ⌘Z = 24 · 호스트 고름 그대로', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s);
  await typeIn(page, '#ss-grid-colgap', 60);
  expect(await page.evaluate((h) => document.getElementById(h).dataset.gridColGap, s.host), '[전제] 열 간격 60').toBe('60');
  await undo(page);
  expect({ gap: await page.evaluate((h) => document.getElementById(h).dataset.gridColGap, s.host), host: await hostPicked(page, s.host) }, 'U2 ⌘Z = 24 + 호스트 고름 그대로').toEqual({ gap: '24', host: true });
  expect(s.errs).toEqual([]);
});
test('U3 칸 둘(⌘) 고른 채 칠 111111 → ⌘Z = 둘 다 칠 원래 · 둘 다 고름', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s, 0);
  const p = await ctr(page, s.cells[1]); await page.keyboard.down('Meta'); await page.mouse.click(p.x, p.y); await page.keyboard.up('Meta'); await frames2(page);
  expect(await pickedCells(page, s.host), '[전제] ⌘클릭 = 칸 둘').toEqual([...s.cells].sort());
  await fillOn(page);
  expect(await pickedCells(page, s.host), '[전제] ＋ 뒤에도 칸 둘').toEqual([...s.cells].sort());
  const b0 = [await bgOf(page, s.cells[0]), await bgOf(page, s.cells[1])];
  await typeIn(page, '#ss-bg-hex', '111111');
  expect([(await bgOf(page, s.cells[0])).css, (await bgOf(page, s.cells[1])).css], '[전제] 둘 다 칠 바뀜').toEqual(['rgb(17, 17, 17)', 'rgb(17, 17, 17)']);
  await undo(page);
  expect({ bg: [await bgOf(page, s.cells[0]), await bgOf(page, s.cells[1])], picked: await pickedCells(page, s.host) }, 'U3 ⌘Z = 둘 다 원래 + 둘 다 고름').toEqual({ bg: b0, picked: [...s.cells].sort() });
  expect(s.errs).toEqual([]);
});
test('U4 [지킴] 칸 안 글 고른 채 글 크기 40 → ⌘Z = 크기 원래 · 그 글 고름 그대로', async ({ page }) => {
  const s = await scene(page, { text: true });
  const t = await waitStableRect(page, '#u79t');
  for (let i = 0; i < 3 && !(await page.evaluate(() => document.getElementById('u79t').classList.contains('selected'))); i++) { await page.mouse.click(t.cx, t.cy); await frames2(page); }
  expect(await page.evaluate(() => document.getElementById('u79t').classList.contains('selected')), '[전제] 진짜 클릭 한 겹씩 = 칸 안 글 고름').toBe(true);
  const fs0 = await page.evaluate(() => getComputedStyle(document.querySelector('#u79t [class^="tb-"]')).fontSize);
  await typeIn(page, '#txt-size-number', 40);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('#u79t [class^="tb-"]')).fontSize), '[전제] 크기 40').toBe('40px');
  await undo(page);
  expect({ fs: await page.evaluate(() => getComputedStyle(document.querySelector('#u79t [class^="tb-"]')).fontSize), sel: await page.evaluate(() => document.getElementById('u79t').classList.contains('selected')) }, 'U4 ⌘Z = 크기 원래 + 글 고름 그대로').toEqual({ fs: fs0, sel: true });
  expect(s.errs).toEqual([]);
});
