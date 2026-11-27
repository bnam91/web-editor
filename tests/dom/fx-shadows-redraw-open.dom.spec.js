/* fx-shadows-redraw-open.dom.spec.js — 161 FX-SHADOWS-REDRAW-ON-OPEN-01(0.9.14 · 78 후속)
 *   ① R1 그림자 도형(사각·타원 × 단색·그라데이션)을 열 때(rebindAll)·⌘Z·⌘⇧Z 때 refreshShapeInnerSVG 가 svg 를 «다시 쓰지» 않는다
 *      (비교 문자열에 filter 가 없어 늘 다시 씀 · 바이트는 같음 = 헛일). 자 = svg.shape-svg innerHTML 쓰기 횟수(감싼 setter) + 도형 MO 변이 0.
 *      ★양성대조: 선 두께를 바꾸면 쓰기 ≥ 1(자가 쓰기를 본다).
 *   ② R2 단색 도형(fill 있음) → 그림자 추가 → 그 뒤 그라데이션 — 저장본 순서 fill,filter · 다시 열기 = 도형 바이트 무변.
 * ⛔page.waitForTimeout 0곳.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const frame2 = (page) => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const SEC = '<div class="section-block" id="rS" data-section="1" style="background:#ffffff"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="rR" data-layout="stack"></div><div class="gap-block" data-type="gap" style="height:60px"></div></div></div>';
const ROWS = [{ type: 'drop', x: 4, y: 4, blur: 2, color: '#ff0000', op: 100 }, { type: 'inner', y: 6, color: '#000000', op: 100 }];
const GRAD = { type: 'linear', angle: 90, stops: [{ color: '#ff0000', pos: 0 }, { color: '#0000ff', pos: 100 }] };
const GCSS = 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)';

async function boot(page) {
  await page.setViewportSize({ width: 1400, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    document.getElementById('canvas').querySelectorAll('.section-block').forEach(s => s.remove());
    /* 자 — svg.shape-svg 의 innerHTML 쓰기 횟수 */
    const d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    window.__svgW = 0;
    Object.defineProperty(SVGSVGElement.prototype, 'innerHTML', { configurable: true, get() { return d.get.call(this); }, set(v) { if (this.classList.contains('shape-svg') && this.isConnected) window.__svgW++; d.set.call(this, v); } });
  });
  return errs;
}
const settle = async (page) => { await page.evaluate(() => { window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100); }); await waitZoomSettled(page, 100); await frame2(page); };
/** 도형을 짓고(그림자 · 그라데이션 고르기) 섹션 바이트를 돌려준다(캔버스에서 걷어 냄). */
const build = (page, type, grad, order) => page.evaluate(([type, grad, order, SEC, ROWS, GRAD, GCSS]) => {
  document.getElementById('canvas').insertAdjacentHTML('beforeend', SEC);
  const { block: sb } = window.makeShapeBlock(type); sb.id = 'rSh';
  const w = document.createElement('div'); w.className = 'frame-block'; w.id = 'rShF'; w.dataset.width = '120'; w.dataset.height = '120'; w.style.width = '120px'; w.style.height = '120px';
  w.appendChild(sb); document.getElementById('rR').appendChild(w);
  window.rebindAll?.();
  const shadow = () => window.setFxShadows(sb, ROWS, { history: false });
  const gradient = () => { window._applyShapeGradient(sb, sb.querySelector('svg'), { css: GCSS, ...GRAD }); sb.dataset.shapeColor = GCSS; sb.dataset.shapeGradient = JSON.stringify(GRAD); };
  if (order === 'solid-shadow-grad') { window.updateShapeBlock(sb.id, { shapeColor: '#22aa55' }); shadow(); gradient(); }
  else { shadow(); if (grad) gradient(); }
  const h = document.getElementById('rS').outerHTML; document.getElementById('rS').remove(); return h;
}, [type, grad, order, SEC, ROWS, GRAD, GCSS]);
const shapeOf = (page, html) => page.evaluate((s) => { const d = document.createElement('div'); d.innerHTML = s; return d.querySelector('#rSh').outerHTML.replace(/ class="[^"]*"/, ''); }, html);
const live = (page) => page.evaluate(() => document.getElementById('rSh').outerHTML.replace(/ class="[^"]*"/, ''));

for (const type of ['rectangle', 'ellipse']) for (const grad of [false, true]) {
  test(`R1 ${type}${grad ? ' 그라데이션' : ' 단색'} 그림자 — 열기·⌘Z·⌘⇧Z 때 svg 다시 쓰기 0`, async ({ page }) => {
    const errs = await boot(page);
    const saved = await build(page, type, grad, 'plain');
    /* 열기 */
    await page.evaluate((s) => { document.getElementById('canvas').insertAdjacentHTML('beforeend', s); window.watchAllFx?.(document); window.__svgW = 0; }, saved);
    await settle(page);
    const open = await page.evaluate(() => window.__svgW);
    /* 다시 묶기 한 번 더 — 도형 MO 변이 */
    const mo = await page.evaluate(() => { const sb = document.getElementById('rSh'); const o = new MutationObserver(() => {}); o.observe(sb, { attributes: true, childList: true, subtree: true, characterData: true }); window.refreshShapeInnerSVG(sb); const n = o.takeRecords().length; o.disconnect(); return n; });
    /* ⌘Z / ⌘⇧Z */
    await page.evaluate(() => window.pushHistory?.('R 앞'));
    await page.evaluate(() => { const g = document.querySelector('#rS .gap-block'); g.style.height = '50px'; window.pushHistory?.('R 바꿈'); window.__svgW = 0; });
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.keyboard.press('Meta+z');
    await expect.poll(() => page.evaluate(() => document.querySelector('#rS .gap-block').style.height)).toBe('40px');
    await frame2(page);
    const undo = await page.evaluate(() => { const n = window.__svgW; window.__svgW = 0; return n; });
    await page.keyboard.press('Meta+Shift+z');
    await expect.poll(() => page.evaluate(() => document.querySelector('#rS .gap-block').style.height)).toBe('50px');
    await frame2(page);
    const redo = await page.evaluate(() => window.__svgW);
    /* 양성대조 — 선 두께가 바뀌면 다시 쓴다 */
    const pos = await page.evaluate(() => { window.__svgW = 0; const sb = document.getElementById('rSh'); sb.dataset.shapeStrokeWidth = '3'; window.refreshShapeInnerSVG(sb); return window.__svgW; });
    console.log(`[R1 ${type} ${grad}] ` + JSON.stringify({ open, mo, undo, redo, pos }));
    expect(pos, '[양성대조] 선 두께 바꿈 = 다시 씀').toBeGreaterThan(0);
    expect(open, '열기 = 다시 쓰기 0').toBe(0);
    expect(mo, '다시 묶기 = 도형 변이 0').toBe(0);
    expect(undo, '⌘Z = 다시 쓰기 0').toBe(0);
    expect(redo, '⌘⇧Z = 다시 쓰기 0').toBe(0);
    expect(errs).toEqual([]);
  });
}

for (const type of ['rectangle', 'ellipse']) {
  test(`R2 ${type} 단색 → 그림자 → 그라데이션 — 저장 fill,filter · 다시 열기 바이트 무변`, async ({ page }) => {
    const errs = await boot(page);
    const saved = await build(page, type, true, 'solid-shadow-grad');
    const shape0 = await shapeOf(page, saved);
    console.log(`[R2 ${type}] ` + (shape0.match(/<(rect|ellipse|circle|path)[^>]*>/) || [''])[0]);
    expect(shape0, '저장 = fill 이 filter 앞').toMatch(/fill="url\(#grad-rSh\)"[^>]*filter="url\(#fxsh-rSh\)"/);
    await page.evaluate((s) => { document.getElementById('canvas').insertAdjacentHTML('beforeend', s); window.watchAllFx?.(document); }, saved);
    await settle(page);
    expect(await live(page), '열기만 = 도형 바이트 무변').toBe(shape0);
    expect(errs).toEqual([]);
  });
}
