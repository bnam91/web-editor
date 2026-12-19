/* asset-bleed-156-resize-keeps-red.dom.spec.js — 시트 0.9.15 156행 ASSET-BLEED-RESIZE-KEEPS-01 빨 먼저(intel-탑-b-ngopen · 탑-b 261217 · 갈래 F 빌림 · 바탕 train aece5f46a · nm = 제 일터 복제 · 앱 0)
 *   원문: 패딩 제외(음수 margin) 에셋을 자석 없이 손잡이로 줄이면 margin '' 로 패딩 제외가 풀림(applyAssetWidth 옛 세트 규약) · 현빈 13469 «패딩 제외 지킴»과 어긋남 → «손잡이로 줄여도 패딩 제외 그대로(폭만)»
 *   지금: overlay-handles.js 에셋 손잡이 — 자석 안 붙은 틱 = applyAssetWidth(ab, newW<860) = margin '' · 자석 붙은 틱만 쥔 때 짝(_bleed0) 지킴
 *   R1 섹션 바로 아래 패딩 제외 에셋 se 손잡이 왼쪽 −200 끌기(자석 없음 = 섹션 자리) → 놓은 뒤 음수 margin·usePadx 그대로 · 폭만 줄음
 *   R2 stack 프레임 안 패딩 제외 에셋 ⌥ 누른 채(자석 끔) se −200 끌기 → 같음
 *   K1 [대조] 패딩 제외 아닌 에셋(stack 프레임 안 · ⌥) −200 = 옛 그대로(폭 px · margin '')
 *   고름·토글·끌기 = 진짜 마우스 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.confirm = () => true; window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); window.deselectAll(); window._activeFrame = null;
  });
  return errs;
}
const ctr = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
/* 에셋 하나 · inFrame = stack 프레임(패딩 24) 안 / 아니면 섹션 바로 */
async function setup(page, inFrame) {
  const s = await page.evaluate(async (inFrame) => {
    const c = document.getElementById('canvas'), sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    let f = null;
    if (inFrame) { const b = new Set(c.querySelectorAll('.frame-block')); await window.addFrameBlock(); f = [...c.querySelectorAll('.frame-block')].find((e) => !b.has(e)); f.id = f.id || 'lff'; f.style.paddingLeft = '24px'; f.style.paddingRight = '24px'; f.dataset.padX = '24'; }
    const before = new Set(c.querySelectorAll('.asset-block')); window.deselectAll(); window.selectSection(sec); window._activeFrame = f; window.addAssetBlock?.();
    const ab = [...c.querySelectorAll('.asset-block')].find((e) => !before.has(e)); if (!ab) return null; ab.id = ab.id || 'lfa'; ab.style.height = '160px';
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    ab.scrollIntoView({ block: 'center', behavior: 'instant' }); return { f: f?.id ?? null, ab: ab.id };
  }, inFrame);
  expect(s, '[차림:에셋]').toBeTruthy();
  await settle(page);
  return s;
}
const look = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); return { sw: e.style.width, ml: e.style.marginLeft, mr: e.style.marginRight, padx: e.dataset.usePadx ?? null, fb: e.dataset.fullBleed ?? null, w: Math.round(e.getBoundingClientRect().width), on: !!document.querySelector('#panel-right #asset-padx-toggle')?.checked }; }, id);
const neg = (b) => parseFloat(b.ml) < 0 && parseFloat(b.mr) < 0;
/* 진짜 클릭으로 에셋 고름(프레임 → 안 블럭 한 겹씩 ≤3) */
async function pick(page, s) {
  for (let i = 0; i < 3 && !(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.ab)); i++) { const p = await ctr(page, s.ab); await page.mouse.click(p.x, p.y); await frames2(page); }
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.ab), '[차림:에셋 고름]').toBe(true);
}
/* 에셋 패널 «패딩 제외»(#asset-padx-toggle) 진짜 클릭 — 음수 margin 서면 멈춤(≤2) */
async function bleedOn(page, s) {
  const tried = [await look(page, s.ab)];
  for (let i = 0; i < 2 && !neg(tried[tried.length - 1]); i++) {
    const sw = page.locator('#panel-right label:has(#asset-padx-toggle)').first(); await sw.scrollIntoViewIfNeeded(); const r = await sw.boundingBox();
    await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await frames2(page); tried.push(await look(page, s.ab));
  }
  const b = tried[tried.length - 1];
  expect(neg(b), `[차림:패딩 제외 = 음수 margin · 토글 자취 ${JSON.stringify(tried)}]`).toBe(true);
  return b;
}
async function shrink(page, s, dx = -200, alt = false) {
  const h = await page.evaluate(() => { const e = document.querySelector('#ss-handles-overlay .asset-overlay-handle.se'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  expect(h, '[차림:에셋 코너 손잡이 se]').toBeTruthy();
  if (alt) await page.keyboard.down('Alt');
  await page.mouse.move(h.x, h.y); await page.mouse.down(); await page.mouse.move(h.x + dx / 2, h.y, { steps: 4 }); await page.mouse.move(h.x + dx, h.y, { steps: 4 }); await page.mouse.up();
  if (alt) await page.keyboard.up('Alt');
  await frames2(page); await settle(page);
}

for (const [name, inFrame, alt] of [['R1 섹션 바로 아래', false, false], ['R2 stack 프레임 안 · ⌥(자석 끔)', true, true]]) {
  test(`${name} 패딩 제외 에셋 손잡이로 −200 줄임 = 음수 margin·usePadx 그대로 · 폭만 줄음`, async ({ page }) => {
    const errs = await boot(page);
    const s = await setup(page, inFrame);
    await pick(page, s);
    const b0 = await bleedOn(page, s);
    await shrink(page, s, -200, alt);
    const b1 = await look(page, s.ab);
    console.log('#156', name, JSON.stringify({ b0, b1 }));
    expect(b1.w < b0.w - 100, `[차림:폭 줄음 ${b0.w} → ${b1.w}]`).toBe(true);
    expect({ ml: b1.ml, mr: b1.mr, padx: b1.padx }, `${name} 줄인 뒤 패딩 제외 그대로(${JSON.stringify(b0)} → ${JSON.stringify(b1)})`).toEqual({ ml: b0.ml, mr: b0.mr, padx: b0.padx });
    expect(errs).toEqual([]);
  });
}
test('K1 [대조] 패딩 제외 아닌 에셋(stack 프레임 안 · 기본 = 패딩 제외 아님 · 섹션 바로 아래는 기본이 패딩 제외라 못 씀) ⌥ −200 = 옛 그대로(폭 px · margin \'\')', async ({ page }) => {
  const errs = await boot(page);
  const s = await setup(page, true);
  await pick(page, s);
  const b0 = await look(page, s.ab);
  expect(neg(b0), '[차림:패딩 제외 아님]').toBe(false);
  await shrink(page, s, -200, true);
  const b1 = await look(page, s.ab);
  expect({ px: /px$/.test(b1.sw), less: b1.w < b0.w - 100, ml: b1.ml, mr: b1.mr }, `K1(${JSON.stringify(b0)} → ${JSON.stringify(b1)})`).toEqual({ px: true, less: true, ml: '', mr: '' });
  expect(errs).toEqual([]);
});
