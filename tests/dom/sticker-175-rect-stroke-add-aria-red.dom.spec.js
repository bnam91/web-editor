/* sticker-175-rect-stroke-add-aria-red.dom.spec.js — 시트 0.9.15 175행 STICKER-RECT-STROKE-ADD-DISABLED-ATTR-01 빨 먼저(갈래 F 빌림 · intel-탑-b-ngopen · 탑-b 261217 · 바탕 train aece5f46a · nm = 제 일터 복제 · 앱 0)
 *   원문: 네모 스티커 Stroke ＋ 단추가 disabled 속성을 같이 담아 맥에서 까닭 글(title)이 안 뜸 · 집안 규약 = 흐림은 aria-disabled 만(까닭 title 보이게) · 동작·값 무변
 *   지금: js/props/prop-sticker.js 네모(sqStrokeNA) 갈래 #stk-sq-stroke-add = disabled + aria-disabled="true" + title(STK_SQ_STROKE_WHY)
 *   R1 네모 스티커 고름(진짜 클릭) → Stroke ＋(#stk-sq-stroke-add) = disabled 속성 없음 · aria-disabled "true" · title 까닭 글 있음
 *   K1 [지킴 · 동작 무변] 그 단추 진짜 클릭 = 스티커 바뀜 0(class 뺀 outerHTML 같음) · 이력 0
 *   고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');

const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.confirm = () => true; window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(c.querySelectorAll('.sticker-block')); window.addStickerBlock({ shape: 'square' });
    const st = [...c.querySelectorAll('.sticker-block')].find((e) => !b.has(e)); if (!st) return null; st.id = st.id || 'stkSq';
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    st.scrollIntoView({ block: 'center', behavior: 'instant' }); return st.id;
  });
  expect(id, '[전제] 네모 스티커').toBeTruthy();
  await f2(page);
  for (let i = 0; i < 3 && !(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id)); i++) {
    const p = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
    await page.mouse.click(p[0], p[1]); await f2(page);
  }
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), '[전제] 진짜 클릭 = 스티커 고름').toBe(true);
  await f2(page);
  return { errs, id };
}
const btn = (page) => page.evaluate(() => { const b = document.querySelector('#panel-right #stk-sq-stroke-add'); return b ? { has: true, disabledAttr: b.hasAttribute('disabled'), aria: b.getAttribute('aria-disabled'), title: (b.getAttribute('title') || '').length > 0 } : { has: false }; });
const snap = (page, id) => page.evaluate((id) => ({ html: document.getElementById(id).outerHTML.replace(/\sclass="[^"]*"/g, ''), len: window.getHistoryTip?.().len }), id);

test('R1 네모 스티커 Stroke ＋ = disabled 속성 없음 · aria-disabled true · 까닭 title', async ({ page }) => {
  const s = await scene(page);
  const b = await btn(page);
  expect(b.has, '[전제] 패널에 #stk-sq-stroke-add').toBe(true);
  expect(b, 'R1 집안 규약 = 흐림은 aria-disabled 만').toEqual({ has: true, disabledAttr: false, aria: 'true', title: true });
  expect(s.errs).toEqual([]);
});
test('K1 [지킴 · 동작 무변] Stroke ＋ 진짜 클릭 = 스티커 바뀜 0 · 이력 0', async ({ page }) => {
  const s = await scene(page);
  expect((await btn(page)).has, '[전제] 패널에 #stk-sq-stroke-add').toBe(true);
  const h0 = await snap(page, s.id);
  const r = await page.locator('#panel-right #stk-sq-stroke-add').boundingBox();
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await f2(page);
  const h1 = await snap(page, s.id);
  expect({ same: h1.html === h0.html, len: h1.len }, 'K1 누름 = 손 0').toEqual({ same: true, len: h0.len });
  expect(s.errs).toEqual([]);
});
