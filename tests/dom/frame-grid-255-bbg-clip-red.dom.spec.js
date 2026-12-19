/* frame-grid-255-bbg-clip-red.dom.spec.js — 시트 0.9.15 255행 T2-15510-27 + 326행 T2-15510-27b 빨 먼저(intel-탑-b-ngopen · 지디 판 261216 ⑥ · 바탕 ng 25578fbfa · 앱 0)
 *   원문: «블럭배경 켜고 stack 모드인데 아웃라인 움직이면 프레임(배경) 벗어남 → 블럭배경 켜기 옆 엔드슬롯에 «배경 밖 못나게/나가게» 옵션»
 *   지디 판: #255 = 그리드 크기 손잡이로 넓힐 때 · #326 옵션 = 바깥 틀(data-grid-bbg) 표준 Clip content(data-clip-content) 다시 씀 · 새 저장 키 0
 *   지금: 켤 때 틀 clipContent 'false'(frame-grid.js:573 · 호스트 넘친 글 안 자르게) → 넓힌 그리드가 배경 밖으로 그대로 나감
 *   엔드슬롯 찾기 = #ss-grid-bbg-toggle 와 같은 줄(.prop-row) 안 켜기·끄기 단추 말고 다른 누를 것([aria-pressed] · 체크칸 · 단추) — 글·모양은 안 잼(지디 판: 꼴 = 앱 엔드슬롯 꼴)
 *   (장면 고침 · #252 뒤 = 틀을 px 로 좁힌 꼴로 차림 · widen 머리말) K1 [대조 · 현상] 블럭 배경 켬(진짜 클릭) → 그리드 오른 변 손잡이(.ss-resize-handle.e) 진짜 끌기 +240 = 그리드 오른끝 > 배경 오른끝(#255 현상이 장면에서 남)
 *   R1 켬 뒤 Component «블럭 배경» 줄에 엔드슬롯 있음 · 진짜 누름 = 틀 data-clip-content 'true'(새 키 0) · ⌘Z 한 번 = 'false'
 *   R2 엔드슬롯 켠 채 같은 끌기 = 배경 밖 그리드 안 보임(틀 overflow 자름 · 배경 오른끝 +8px 점 = 그리드 아님)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-255-bbg-clip-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');
const { showComp, rpTab } = require('./_comp-tab.js');

const TOGGLE = '#ss-grid-bbg-toggle';
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(50);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 });
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, sec: sec.id };
  });
  await settle(page);
  return { errs, ...ids };
}
async function compClick(page, sel, what) {
  if (typeof sel === 'string') await rpTab(page, 'design');   // locator(엔드슬롯) = 이미 showComp 로 연 Component 탭 줄 — design 으로 바꾸면 숨어 boundingBox null(245 고친 뒤 판)
  const loc = typeof sel === 'string' ? await showComp(page, sel, { what }) : sel;
  const b = await loc.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page);
}
async function pickGrid(page, s) {
  const k = await waitStableRect(page, `#${s.host} > [data-grid-cell="true"]`);
  await page.mouse.click(k.cx, k.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
}
async function turnOn(page, s) {
  await pickGrid(page, s);
  await compClick(page, TOGGLE, '블럭 배경 켬');
  const w = await page.evaluate((h) => { const p = document.getElementById(h).parentElement; return window.isGridBbgWrap?.(p) ? p.id : null; }, s.host);
  expect(w, '[전제] 블럭 배경 틀 생김').toBeTruthy();
  return w;
}
/* 켠 뒤 다시 그리드 고름(첫 클릭이 틀을 집으면 둘째 클릭) */
async function regrid(page, s) {
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  const k = await waitStableRect(page, `#${s.host} > [data-grid-cell="true"]`);
  for (let n = 0; n < 3; n++) { if (await page.evaluate((h) => window._activeFrame?.id === h, s.host)) break; await page.mouse.click(k.cx, k.cy); await frames2(page); }
  expect(await page.evaluate((h) => window._activeFrame?.id === h, s.host), '[전제] 그리드 고름(손잡이 = 그리드 것)').toBe(true);
}
async function widen(page, s, dx = 240) {
  /* 장면 고침(ng d69a96863 #252 뒤): 틀 안 그리드 손잡이 상한 = 틀 «부모» 안쪽 − 틀 패딩 → 틀이 제 자리 폭이면 그리드 못 넘음(첫 판 949 < 964).
     #252 shortcut 이 남긴 넘는 꼴 «틀 폭을 px 로 좁힌 꼴» 로 차림 = 틀 style.width = 지금 폭 − 240(레이아웃 px · 앱 함수 차림) · 끌기는 그대로 진짜 손잡이 */
  await page.evaluate((h) => { const w = document.getElementById(h).parentElement; w.style.width = (w.offsetWidth - 240) + 'px'; window.rebindAll?.({ preserveHistory: true }); }, s.host);
  await settle(page);
  await regrid(page, s);
  const h = await waitStableRect(page, '#ss-handles-overlay .ss-resize-handle.e');
  await page.mouse.move(h.cx, h.cy); await page.mouse.down(); await page.mouse.move(h.cx + dx / 2, h.cy, { steps: 5 }); await page.mouse.move(h.cx + dx, h.cy, { steps: 8 }); await page.mouse.up(); await frames2(page); await settle(page);
}
const geo = (page, s, wid) => page.evaluate(({ host, wid }) => { const h = document.getElementById(host).getBoundingClientRect(), w = document.getElementById(wid), wr = w.getBoundingClientRect();
  const x = wr.right + 8, y = h.top + h.height / 2, at = document.elementFromPoint(x, y);
  return { hostR: h.right, wrapR: wr.right, clip: w.dataset.clipContent, overflow: getComputedStyle(w).overflowX, seenOutside: !!(at && document.getElementById(host).contains(at)) }; }, { host: s.host, wid });
/* 블럭 배경 줄의 엔드슬롯(켜기·끄기 단추 말고) */
const endslot = (page) => page.locator(`.prop-row:has(${TOGGLE}) :is([aria-pressed], input[type="checkbox"], button):not(${TOGGLE}):not(#ss-grid-bbg-off)`);

test('K1 [대조 · 현상] 블럭 배경 켜고 그리드 오른 손잡이 +240 = 그리드가 배경 밖으로', async ({ page }) => {
  const s = await scene(page);
  const wid = await turnOn(page, s);
  await widen(page, s);
  const g = await geo(page, s, wid);
  expect(g.hostR > g.wrapR + 20, `K1 그리드 오른끝 ${g.hostR} > 배경 오른끝 ${g.wrapR}`).toBe(true);
  expect(g.clip, 'K1 지금 틀 clipContent').toBe('false');
  expect(g.overflow, '[전제 · frame-clip-axis-roster R4] 자름 끔 = 틀 computed overflow visible').toBe('visible');
  expect(s.errs).toEqual([]);
});
test('R1 블럭 배경 줄 엔드슬롯 진짜 누름 = 틀 data-clip-content true(새 키 0) · ⌘Z 한 번 = false', async ({ page }) => {
  const s = await scene(page);
  const wid = await turnOn(page, s);
  await regrid(page, s);
  await showComp(page, TOGGLE, { what: '블럭 배경 줄' });
  const n = await endslot(page).count();
  expect(n, 'R1 «블럭 배경 켜기» 옆 엔드슬롯(배경 밖 못 나가게) 있음').toBeGreaterThanOrEqual(1);
  const before = await page.evaluate((wid) => Object.keys(document.getElementById(wid).dataset).sort(), wid);
  await compClick(page, endslot(page).first());
  const after = await page.evaluate((wid) => ({ clip: document.getElementById(wid).dataset.clipContent, keys: Object.keys(document.getElementById(wid).dataset).sort() }), wid);
  expect(after, 'R1 clipContent true · 저장 키 그대로').toEqual({ clip: 'true', keys: before });
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z'); await settle(page);
  expect(await page.evaluate((wid) => document.getElementById(wid)?.dataset.clipContent, wid), 'R1 ⌘Z 한 번').toBe('false');
  expect(s.errs).toEqual([]);
});
test('R2 엔드슬롯 켠 채 그리드 +240 넓힘 = 배경 밖 그리드 안 보임(자름)', async ({ page }) => {
  const s = await scene(page);
  const wid = await turnOn(page, s);
  await regrid(page, s);
  await showComp(page, TOGGLE, { what: '블럭 배경 줄' });
  expect(await endslot(page).count(), 'R2 엔드슬롯 있음').toBeGreaterThanOrEqual(1);
  await compClick(page, endslot(page).first());
  await widen(page, s);
  const g = await geo(page, s, wid);
  expect(g.overflow, '[전제 · frame-clip-axis-roster R4] 자름 켬 = 틀 computed overflow clip').toBe('clip');
  expect({ clip: g.clip, overflowClipped: g.overflow !== 'visible', seenOutside: g.seenOutside }, `R2 (그리드 오른끝 ${g.hostR} · 배경 ${g.wrapR})`).toEqual({ clip: 'true', overflowClipped: true, seenOutside: false });
  expect(s.errs).toEqual([]);
});
