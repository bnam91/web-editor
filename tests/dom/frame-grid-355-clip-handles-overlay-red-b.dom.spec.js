/* frame-grid-355-clip-handles-overlay-red-b.dom.spec.js — #355 NEWGRID-CLIP-HANDLES-OVERLAY-01 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 ng 518b258e2 · 근거 hub-0915/SCOPE-TODO-82-261217.md 줄 90(355)
 *   뜻(Figma 꼴): 자른 틀(Clip content 켬) 안 블럭 고른 동안도 내용은 잘린 채 · 손잡이·선택 테두리만 틀 밖에 보임(overlay 층) · 지금(#255b ⓐ) = 고른 동안 자름 풂
 *   장면 = frame-grid-255b-clip-handles-red 차림 그대로(2열 새 그리드 · 오른 칸 에셋 aEdge · 블럭 배경 켬 · 엔드슬롯 자름 진짜 클릭 · 에셋 폭 = 제 칸 + 120(style.width px) → aEdge 가 틀 밖으로 넘침 [전제])
 *   R1 자름 켬 · aEdge 진짜 클릭 고름 = 틀 computed overflow 자름 그대로(visible 아님) · 크기 손잡이 전부 보임 · 고름 테두리 = overlay 상자(#ss-handles-overlay 안 · aEdge 상자 ±3)
 *   K1 자름 켬 · 고름 풀면 = 틀 overflow 자름
 *   K2 [대조] 자름 끔 · 고름 = 틀 overflow visible · 손잡이 전부 보임(옛 그대로)
 *   (틀 밖 점 맨 위 = 기록만 — 칸이 제 가장자리에서 에셋을 이미 자름(칸 끝 949 < 틀 끝 ≈965) → 화소로는 자름 켬/끔 못 가름 · ×1 실측)
 *   고정 대기 0 · 진짜 클릭 */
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
  /* 넘침 차림 = 에셋 폭을 제 칸 + 120 으로(앱 손잡이와 같은 키 style.width px · 그리드 넓히기는 틀이 따라 커져 안 넘침 · 첫 판 945 < 964) */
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
    const p = await page.evaluate(() => { const a = document.getElementById('aEdge'), r = a.getBoundingClientRect(), k = a.closest('[data-grid-cell]').getBoundingClientRect(); return { x: Math.max(r.left, k.left) + 20, y: r.top + r.height / 2 }; });   // 칸 안에 보이는 에셋 몫(넓힌 에셋은 칸 양쪽으로 넘침 · 첫 판 724 < 칸 754)   // 왼쪽 안(틀 안에 보이는 몫)
    const dbg = await page.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y), a = document.getElementById('aEdge'), k = a.closest('[data-grid-cell]'); const R = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
      return { x: Math.round(x), y: Math.round(y), top: e ? String(e.id || e.className).slice(0, 50) : null, inA: !!e && a.contains(e), a: R(a), cell: R(k) }; }, p);
    await page.mouse.click(p.x, p.y); await frames2(page);
    console.log('#355 pick', n, JSON.stringify({ ...dbg, sel: await page.evaluate(() => [...document.querySelectorAll('#canvas .selected')].map((e) => e.id || e.className.split(' ')[0])) }));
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

/* 틀 밖 넘친 aEdge 몫 — 틀 오른끝과 aEdge 오른끝 사이 · 세로 1/4(가운데 = 그리드 «＋»(fg-add) 단추 · 꼭짓점 = 손잡이 피함 · 첫 판 K2 맨 위 fg-add) · 맨 위가 aEdge(안)인지 · 틀 overflow */
const outside = (page, wid) => page.evaluate((wid) => { const a = document.getElementById('aEdge'), A = a.getBoundingClientRect(), w = document.getElementById(wid), W = w.getBoundingClientRect();
  const x = Math.round((W.right + A.right) / 2), y = Math.round(A.top + A.height * 0.25), at = document.elementFromPoint(x, y), cs = getComputedStyle(w);
  return { x, y, seen: !!(at && (at === a || a.contains(at))), who: at ? String(at.id || at.className).slice(0, 40) : null, overflow: cs.overflowX + '/' + cs.overflowY, clip: w.dataset.clipContent }; }, wid);
/* 고름 테두리 overlay 상자 — #ss-handles-overlay 안(손잡이 아님) · aEdge 상자와 네 변 ±3 · 보임 */
const ovBox = (page) => page.evaluate(() => { const A = document.getElementById('aEdge').getBoundingClientRect();
  return [...document.querySelectorAll('#ss-handles-overlay *')].filter((e) => !/handle/.test(String(e.className))).some((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && Math.abs(r.left - A.left) <= 3 && Math.abs(r.right - A.right) <= 3 && Math.abs(r.top - A.top) <= 3 && Math.abs(r.bottom - A.bottom) <= 3; }); });

test('R1 ★자름 켬 · 넘친 에셋 고른 동안 = 내용 잘린 채 · 손잡이 전부 보임 · 고름 테두리 overlay', async ({ page }) => {
  const { s, wid } = await build(page, true);
  await pickEdge(page);
  const o = await outside(page, wid), h = await handles(page), box = await ovBox(page);
  console.log('#355 R1', JSON.stringify({ o, h, box }));
  expect({ clipped: !/visible/.test(o.overflow), handlesAll: h.n >= 4 && h.seen === h.n, overlayBox: box }, `★R1 (틀 overflow ${o.overflow} · 점 맨 위 ${o.who} = 기록만)`)
    .toEqual({ clipped: true, handlesAll: true, overlayBox: true });
  expect(s.errs).toEqual([]);
});
test('K1 자름 켬 · 고름 풀면 = 넘친 몫 안 보임', async ({ page }) => {
  const { s, wid } = await build(page, true);
  await pickEdge(page);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await settle(page);
  const o = await outside(page, wid); console.log('#355 K1', JSON.stringify(o));
  expect(!/visible/.test(o.overflow), `K1 틀 overflow ${o.overflow}(맨 위 ${o.who} = 기록만)`).toBe(true);
  expect(s.errs).toEqual([]);
});
test('K2 [대조] 자름 끔 · 넘친 에셋 고름 = 넘친 몫 보임 · 손잡이 전부 보임(옛 그대로)', async ({ page }) => {
  const { s, wid } = await build(page, false);
  expect(await page.evaluate((w) => document.getElementById(w).dataset.clipContent, wid), '[전제] 자름 끔').toBe('false');
  await pickEdge(page);
  const o = await outside(page, wid), h = await handles(page); console.log('#355 K2', JSON.stringify({ o, h }));
  expect({ overflowVisible: /visible/.test(o.overflow), handlesAll: h.n >= 4 && h.seen === h.n }, `K2 (틀 overflow ${o.overflow} · 맨 위 ${o.who} = 기록만)`).toEqual({ overflowVisible: true, handlesAll: true });
  expect(s.errs).toEqual([]);
});
/* #355 덧(탑-b 판 261219 · #110 켬 칸도 같은 꼴 · intel-탑-b-ngopen) — ★지킴(빨 아님): 8bbddb73b 에서도 초 · 고름 테두리 = 원래 overlay svg.ss-sel-layer(50c67427e 까닭)
 *   K3 블럭 배경 없음 · 칸 Clip content 켬(data-clip-content true) · 칸보다 넓은 에셋 고른 동안 = 칸 자름 그대로 · 크기 손잡이 전부 보임 · 고름 테두리 = overlay 상자 */
test('K3 [지킴] #110 켬 칸 · 넘친 에셋 고른 동안 = 칸 자름 그대로 · 손잡이 전부 보임 · 고름 테두리 overlay', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(() => { const a = document.getElementById('aEdge'), k = a.closest('[data-grid-cell]'); k.dataset.clipContent = 'true'; a.style.maxWidth = 'none'; a.style.width = Math.round(k.offsetWidth + 120) + 'px'; window.clearHistory?.(); window.pushHistory?.(); });
  await settle(page);
  expect(await page.evaluate(() => { const a = document.getElementById('aEdge').getBoundingClientRect(), k = document.getElementById('aEdge').closest('[data-grid-cell]').getBoundingClientRect(); return a.right > k.right + 8; }), '[전제] 에셋이 칸 밖으로 넘침').toBe(true);
  await pickEdge(page);
  const ov = await page.evaluate(() => getComputedStyle(document.getElementById('aEdge').closest('[data-grid-cell]')).overflowX);
  const h = await handles(page), box = await ovBox(page);
  expect({ clipped: ov !== 'visible', handlesAll: h.n >= 4 && h.seen === h.n, overlayBox: box }, `K3 (칸 overflow ${ov})`).toEqual({ clipped: true, handlesAll: true, overlayBox: true });
  expect(s.errs).toEqual([]);
});
