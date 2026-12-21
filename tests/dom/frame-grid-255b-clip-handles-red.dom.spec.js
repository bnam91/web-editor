/* frame-grid-255b-clip-handles-red.dom.spec.js — #255 덧 b(지디 판) 빨 먼저(intel-탑-b-ngopen · 탑-b 261217 · 바탕 intel-탑-b-245 tp/0915-255-fix-i 68111881a · nm = 제 일터 복제 · 앱 0)
 *   장면 = 2열 새 그리드(오른 칸에 에셋 aEdge) · 블럭 배경 켬(진짜 클릭) · 엔드슬롯 «자름» 켬(진짜 클릭 · 끔 = K1) · 그리드 오른 손잡이 +60(틀 패딩 30 넘김) → (장면 고침 · #252 뒤 = 에셋 폭 칸+120 으로 넘침 · 355 꼴) aEdge 가 틀 오른 가장자리에 닿음/넘음
 *   aEdge 고름 = 진짜 클릭(그리드 → 칸 → 에셋 · 고름 될 때까지 ≤4)
 *   손잡이 = #ss-handles-overlay .asset-overlay-handle(에셋 손잡이 이름 · 9470 BL 과 같음) · 에셋 크기 손잡이 = 꼭짓점 넷(nw·ne·sw·se · 첫 판 실측) → 잣대 «8» 은 «에셋 손잡이 전부(≥4) 다 보임» 으로
 *   R1 자름 켬 + aEdge 고름 = 크기 손잡이 전부(넷) 보임(각 손잡이 가운데 elementFromPoint = 그 손잡이(안)) · 틀 overflow clip 그대로 · 고름 테두리 = overlay 상자(기대 바뀜 · #355 뜻 · 옛 = 제 outline 이 자르는 틀 안)
 *   K1 [대조] 자름 끔 = 같은 장면 손잡이 넷 보임
 *   K2 자름 켬 = 틀 밖으로 넘친 내용(장면 고침 뒤 = 에셋 aEdge)은 안 보임(고름 풀고 · 틀 오른끝 +8 점 = 그리드 아님 · 자름 뜻 유지)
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
  /* 넘침 차림(장면 고침 · ng d69a96863 #252 뒤 = 틀 안 그리드 손잡이 넓히기는 틀 안쪽 폭 상한 → 틀 못 넘음 · 옛 widen +60 꼴 945 < 964 로 전제 빨)
     = 에셋 폭 제 칸 + 120(앱 손잡이와 같은 키 style.width px) · frame-grid-355-clip-handles-overlay-red-b 장면 그대로 */
  await page.evaluate(() => { const a = document.getElementById('aEdge'), k = a.closest('[data-grid-cell]'); a.style.maxWidth = 'none'; a.style.width = Math.round(k.getBoundingClientRect().width / (() => { const sc = document.getElementById('canvas-scaler'); return sc ? sc.getBoundingClientRect().width / sc.offsetWidth : 1; })() + 120) + 'px'; window.rebindAll?.({ preserveHistory: true }); });
  await settle(page);
  const edge = await page.evaluate((w) => { const a = document.getElementById('aEdge').getBoundingClientRect(), r = document.getElementById(w).getBoundingClientRect(); return { aR: a.right, wR: r.right }; }, wid);
  expect(edge.aR > edge.wR + 8, `[전제] aEdge 오른끝 ${edge.aR} 이 틀 오른끝 ${edge.wR} 밖으로 넘침(>8)`).toBe(true);
  return { s, wid };
}
async function pickEdge(page) {
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  for (let n = 0; n < 4; n++) {
    if (await page.evaluate(() => document.getElementById('aEdge').classList.contains('selected'))) break;
    const p = await page.evaluate(() => { const a = document.getElementById('aEdge'), r = a.getBoundingClientRect(), k = a.closest('[data-grid-cell]').getBoundingClientRect(); return { x: Math.max(r.left, k.left) + 20, y: r.top + r.height / 2 }; });   // 칸 안에 보이는 에셋 몫(넓힌 에셋 = 칸 밖으로 넘침 · 355 꼴)   // 왼쪽 안(틀 안에 보이는 몫)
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

/* 고름 테두리 overlay 상자 — #ss-handles-overlay 안(손잡이 아님) · aEdge 상자와 네 변 ±3 · 보임(frame-grid-355-clip-handles-overlay-red-b ovBox 그대로) */
const ovBox = (page) => page.evaluate(() => { const A = document.getElementById('aEdge').getBoundingClientRect();
  return [...document.querySelectorAll('#ss-handles-overlay *')].filter((e) => !/handle/.test(String(e.className))).some((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && Math.abs(r.left - A.left) <= 3 && Math.abs(r.right - A.right) <= 3 && Math.abs(r.top - A.top) <= 3 && Math.abs(r.bottom - A.bottom) <= 3; }); });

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
test('R1 ★자름 켬 · 틀 가장자리 에셋 고름 = 크기 손잡이 전부(꼭짓점 넷) 보임 · 자름 그대로 · 고름 테두리 overlay', async ({ page }) => {
  const { s, wid } = await build(page, true);
  await pickEdge(page);
  const h = await handles(page);
  console.log('#255b R1', JSON.stringify(h));
  /* 기대 바뀜 · #355 뜻(지디 · 샤샤 REVIEW-8bbddb73b 8): 고른 동안도 틀 자름 그대로 → 틀 밖 고름 테두리 = 블럭 제 outline 아닌 overlay 상자(#ss-handles-overlay 안 · aEdge 상자 ±3 · 355 spec 과 같은 자) */
  const box = await ovBox(page), ov = await page.evaluate((w) => getComputedStyle(document.getElementById(w)).overflowX, wid);
  expect({ n: h.n >= 4, seen: h.seen === h.n, overlayBox: box, wrapClip: ov }, 'R1').toEqual({ n: true, seen: true, overlayBox: true, wrapClip: 'clip' });
  expect(s.errs).toEqual([]);
});
test('K2 자름 켬 = 틀 밖 넘친 그리드 내용 안 보임(자름 뜻 유지)', async ({ page }) => {
  const { s, wid } = await build(page, true);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await settle(page);
  /* 장면 고침(#252 뒤 그리드는 틀 못 넘음) — 넘친 내용 = 에셋 aEdge · 틀 오른끝과 aEdge 오른끝 사이 점(세로 1/4) 맨 위가 aEdge 아님 */
  const g = await page.evaluate((wid) => { const A = document.getElementById('aEdge').getBoundingClientRect(), W = document.getElementById(wid).getBoundingClientRect();
    const at = document.elementFromPoint(Math.round((W.right + A.right) / 2), Math.round(A.top + A.height * 0.25)), a = document.getElementById('aEdge');
    return { aR: A.right, wR: W.right, seenOutside: !!(at && (at === a || a.contains(at))) }; }, wid);
  expect({ over: g.aR > g.wR, seenOutside: g.seenOutside }, `K2 (에셋 ${g.aR} · 틀 ${g.wR})`).toEqual({ over: true, seenOutside: false });
  expect(s.errs).toEqual([]);
});
