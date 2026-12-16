/* frame-grid-255b-clip-handles-red.dom.spec.js — #255 덧 b(지디 판) 빨 먼저(intel-탑-b-ngopen · 탑-b 261217 · 바탕 intel-탑-b-245 tp/0915-255-fix-i 68111881a · nm = 제 일터 복제 · 앱 0)
 *   장면 = 2열 새 그리드(오른 칸에 에셋 aEdge) · 블럭 배경 켬(진짜 클릭) · 엔드슬롯 «자름» 켬(진짜 클릭 · 끔 = K1) · 그리드 오른 손잡이 +60(틀 패딩 30 넘김) → aEdge 가 틀 오른 가장자리에 닿음/넘음
 *   aEdge 고름 = 진짜 클릭(그리드 → 칸 → 에셋 · 고름 될 때까지 ≤4)
 *   손잡이 = #ss-handles-overlay .asset-overlay-handle(에셋 손잡이 이름 · 9470 BL 과 같음) · 에셋 크기 손잡이 = 꼭짓점 넷(nw·ne·sw·se · 첫 판 실측) → 잣대 «8» 은 «에셋 손잡이 전부(≥4) 다 보임» 으로
 *   R1 자름 켬 + aEdge 고름 = 크기 손잡이 전부(넷) 보임(각 손잡이 가운데 elementFromPoint = 그 손잡이(안)) · 고름 테두리(outline) 상자가 자르는 조상 사각형 안
 *   K1 [대조] 자름 끔 = 같은 장면 손잡이 넷 보임
 *   K2 자름 켬 = 틀 밖으로 넘친 그리드 내용은 안 보임(고름 풀고 · 틀 오른끝 +8 점 = 그리드 아님 · 자름 뜻 유지)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-255b-clip-handles-red.dom.spec.js */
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
    { const h = document.getElementById(id); const k = [...h.children].filter((x) => window.isFrameGridCell(x)).sort((a, b) => a.dataset.gc - b.dataset.gc)[1]; window.deselectAll(); window._activeFrame = k; window.addAssetBlock(); const a = [...k.querySelectorAll('.asset-block')].pop(); a.id = 'aEdge'; }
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
  await regrid(page, s);
  const h = await waitStableRect(page, '#ss-handles-overlay .ss-resize-handle.e');
  await page.mouse.move(h.cx, h.cy); await page.mouse.down(); await page.mouse.move(h.cx + dx / 2, h.cy, { steps: 5 }); await page.mouse.move(h.cx + dx, h.cy, { steps: 8 }); await page.mouse.up(); await frames2(page); await settle(page);
}
const geo = (page, s, wid) => page.evaluate(({ host, wid }) => { const h = document.getElementById(host).getBoundingClientRect(), w = document.getElementById(wid), wr = w.getBoundingClientRect();
  const x = wr.right + 8, y = h.top + h.height / 2, at = document.elementFromPoint(x, y);
  return { hostR: h.right, wrapR: wr.right, clip: w.dataset.clipContent, overflow: getComputedStyle(w).overflowX, seenOutside: !!(at && document.getElementById(host).contains(at)) }; }, { host: s.host, wid });
/* 블럭 배경 줄의 엔드슬롯(켜기·끄기 단추 말고) */
const endslot = (page) => page.locator(`.prop-row:has(${TOGGLE}) :is([aria-pressed], input[type="checkbox"], button):not(${TOGGLE}):not(#ss-grid-bbg-off)`);


async function build(page, clipOn) {
  const s = await scene(page);
  const wid = await turnOn(page, s);
  if (clipOn) {
    await regrid(page, s);
    await showComp(page, TOGGLE, { what: '블럭 배경 줄' });
    await compClick(page, endslot(page).first());
    expect(await page.evaluate((w) => document.getElementById(w).dataset.clipContent, wid), '[전제] 자름 켬').toBe('true');
  }
  await widen(page, s, 60);
  const edge = await page.evaluate((w) => { const a = document.getElementById('aEdge').getBoundingClientRect(), r = document.getElementById(w).getBoundingClientRect(); return { aR: a.right, wR: r.right }; }, wid);
  expect(edge.aR >= edge.wR - 2, `[전제] aEdge 오른끝 ${edge.aR} 이 틀 오른끝 ${edge.wR} 에 닿음/넘음`).toBe(true);
  return { s, wid };
}
async function pickEdge(page) {
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  for (let n = 0; n < 4; n++) {
    if (await page.evaluate(() => document.getElementById('aEdge').classList.contains('selected'))) break;
    const p = await page.evaluate(() => { const r = document.getElementById('aEdge').getBoundingClientRect(); return { x: r.left + 20, y: r.top + r.height / 2 }; });   // 왼쪽 안(틀 안에 보이는 몫)
    await page.mouse.click(p.x, p.y); await frames2(page);
  }
  expect(await page.evaluate(() => document.getElementById('aEdge').classList.contains('selected')), '[전제] aEdge 고름(진짜 클릭)').toBe(true);
  await settle(page);
}
const handles = (page) => page.evaluate(() => {
  const a = document.getElementById('aEdge');
  const hs = [...document.querySelectorAll('#ss-handles-overlay .asset-overlay-handle, #ss-handles-overlay .ss-resize-handle'), ...a.querySelectorAll('.asset-overlay-handle')]
    .filter((h) => { const r = h.getBoundingClientRect(), cs = getComputedStyle(h); return r.width > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; });
  const hit = hs.map((h) => { const r = h.getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!(at && (at === h || h.contains(at))); });
  const ar = a.getBoundingClientRect(), cs = getComputedStyle(a), ow = (parseFloat(cs.outlineWidth) || 0) + (parseFloat(cs.outlineOffset) || 0);
  let outlineIn = true;
  for (let e = a.parentElement; e && e.id !== 'canvas'; e = e.parentElement) {   // 잣대 = 블럭 배경 틀(자름 켬)이 고름 테두리를 자르나 — 칸·섹션 자름은 이 줄 밖
    if (!window.isGridBbgWrap?.(e)) continue;
    const o = getComputedStyle(e); if (o.overflowX === 'visible' && o.overflowY === 'visible') continue;
    const r = e.getBoundingClientRect();
    if (ar.left - ow < r.left - 0.5 || ar.right + ow > r.right + 0.5 || ar.top - ow < r.top - 0.5 || ar.bottom + ow > r.bottom + 0.5) outlineIn = false;
  }
  return { n: hs.length, seen: hit.filter(Boolean).length, outlineIn, dirs: hs.map((h) => h.className).join(' | ') };
});

test('K1 [대조] 자름 끔 · 틀 가장자리 에셋 고름 = 크기 손잡이 전부(꼭짓점 넷) 보임', async ({ page }) => {
  const { s, wid } = await build(page, false);
  expect(await page.evaluate((w) => document.getElementById(w).dataset.clipContent, wid), '[전제 · frame-clip-axis-roster R2] 자름 끔').toBe('false');
  expect(await page.evaluate((w) => getComputedStyle(document.getElementById(w)).overflowX, wid), '[전제 · roster R4] 자름 끔 = 틀 computed overflow visible').toBe('visible');
  await pickEdge(page);
  const h = await handles(page);
  console.log('#255b K1', JSON.stringify(h));
  expect({ n: h.n >= 4, seen: h.seen === h.n }, 'K1').toEqual({ n: true, seen: true });
  expect(s.errs).toEqual([]);
});
test('R1 ★자름 켬 · 틀 가장자리 에셋 고름 = 크기 손잡이 전부(꼭짓점 넷) 보임 · 고름 테두리 안 잘림', async ({ page }) => {
  const { s } = await build(page, true);
  await pickEdge(page);
  const h = await handles(page);
  console.log('#255b R1', JSON.stringify(h));
  expect({ n: h.n >= 4, seen: h.seen === h.n, outlineIn: h.outlineIn }, 'R1').toEqual({ n: true, seen: true, outlineIn: true });
  expect(s.errs).toEqual([]);
});
test('K2 자름 켬 = 틀 밖 넘친 그리드 내용 안 보임(자름 뜻 유지)', async ({ page }) => {
  const { s, wid } = await build(page, true);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await settle(page);
  const g = await geo(page, s, wid);
  expect({ over: g.hostR > g.wrapR, seenOutside: g.seenOutside }, `K2 (그리드 ${g.hostR} · 틀 ${g.wrapR})`).toEqual({ over: true, seenOutside: false });
  expect(s.errs).toEqual([]);
});
