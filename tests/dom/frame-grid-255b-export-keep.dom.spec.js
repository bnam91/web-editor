/* frame-grid-255b-export-keep.dom.spec.js — #255b 지킴(지디 261217 · intel-탑-b-245 · 앱 고침 css :has 고름 풂 뒤)
 *   G1 자름 켬 · 칸 안 에셋 고른 «동안» = 캔버스 틀 overflow clip(기대 바뀜 · #355 뜻 · 옛 visible) 이고
 *      저장(serializeProject) · Figma JSON(buildFigmaExportJSON · meta.exportedAt 만 뺌) = 고름 풂 뒤와 바이트 같음 · 저장 글에 data-clip-content="true" · PNG 클론 틀 overflow = clip(고름 클래스 안 남음)
 *   K1 [대조] 자름 끔 = 고른 동안·푼 뒤 둘 다 data-clip-content false · computed visible(frame-clip-axis-roster R2 끔 쪽 칸)
 *   장면·고름 = frame-grid-255b-clip-handles-red 그대로(진짜 클릭) · 고정 대기 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-255b-export-keep.dom.spec.js */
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
  const hs = [...document.querySelectorAll('#ss-handles-overlay [class*="resize-handle"]'), ...a.querySelectorAll('[class*="resize-handle"]')]
    .filter((h) => { const r = h.getBoundingClientRect(), cs = getComputedStyle(h); return r.width > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; });
  const hit = hs.map((h) => { const r = h.getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!(at && (at === h || h.contains(at))); });
  const ar = a.getBoundingClientRect(), cs = getComputedStyle(a), ow = (parseFloat(cs.outlineWidth) || 0) + (parseFloat(cs.outlineOffset) || 0);
  let outlineIn = true;
  for (let e = a.parentElement; e && e.id !== 'canvas'; e = e.parentElement) {
    const o = getComputedStyle(e); if (o.overflowX === 'visible' && o.overflowY === 'visible') continue;
    const r = e.getBoundingClientRect();
    if (ar.left - ow < r.left - 0.5 || ar.right + ow > r.right + 0.5 || ar.top - ow < r.top - 0.5 || ar.bottom + ow > r.bottom + 0.5) outlineIn = false;
  }
  return { n: hs.length, seen: hit.filter(Boolean).length, outlineIn, dirs: hs.map((h) => h.className).join(' | ') };
});

test('K1 [대조 · frame-clip-axis-roster R2] 자름 끔 · 칸 안 블럭 고른 동안·푼 뒤 = 틀 data-clip-content false · computed overflow visible', async ({ page }) => {
  const { s, wid } = await build(page, false);
  const st = () => page.evaluate((w) => { const e = document.getElementById(w); return { attr: e.dataset.clipContent, ov: getComputedStyle(e).overflowX }; }, wid);
  await pickEdge(page);
  const a = await st();
  expect(a.attr, '[전제] 자름 끔').toBe('false');
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await settle(page);
  expect({ sel: a.ov, off: (await st()).ov }, 'K1 자름 끔 = 고름과 무관히 visible').toEqual({ sel: 'visible', off: 'visible' });
  expect(s.errs).toEqual([]);
});
test('G1 ★자름 켬 · 칸 안 블럭 고른 동안 = 저장·Figma·PNG 클론은 자름 그대로', async ({ page }) => {
  const { s, wid } = await build(page, true);
  await pickEdge(page);
  const snap = (wid) => page.evaluate(async ({ wid, sec }) => {
    const sv = window.serializeProject(), fj = JSON.stringify(window.buildFigmaExportJSON([sec])).replace(/"exportedAt":"[^"]*"/, '');   // 내보낸 시각만 뺌(부를 때마다 다름)
    const m = await import(new URL('js/io/export-image.js', location.href).href);
    const clone = await m.prepareCloneForCapture(document.getElementById(sec), 860, false);
    const cw = clone.querySelector('#' + wid), r = { ov: cw ? getComputedStyle(cw).overflowX : null, sel: clone.querySelectorAll('.selected').length };
    clone.remove();
    return { sv, fj, live: getComputedStyle(document.getElementById(wid)).overflowX, ...r };
  }, { wid, sec: s.sec });
  const a = await snap(wid);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await settle(page);
  const b = await snap(wid);
  const clipKey = /data-clip-content=\\"true\\"/.test(a.sv);
  console.log('#255b G1', JSON.stringify({ live: [a.live, b.live], png: [a.ov, a.sel], sv: a.sv === b.sv, fj: a.fj === b.fj, clipKey }));
  expect({ liveSel: a.live, liveOff: b.live, sv: a.sv === b.sv, fj: a.fj === b.fj, clipKey, pngOv: a.ov, pngSel: a.sel }, 'G1')
    .toEqual({ liveSel: 'clip', liveOff: 'clip',   /* 기대 바뀜 · #355 뜻(고른 동안도 자름 · 옛 visible) */ sv: true, fj: true, clipKey: true, pngOv: 'clip', pngSel: 0 });
  expect(s.errs).toEqual([]);
});
