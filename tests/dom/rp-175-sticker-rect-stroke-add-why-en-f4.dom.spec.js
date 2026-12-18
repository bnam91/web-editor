/* rp-175-sticker-rect-stroke-add-why-en-f4 — #175 ◑(지디 261219) 빨 · 고칠 손 f7 · 바탕 train e6d00d235 · 앱 0
 *   지디: 네모 스티커 Stroke ＋(#stk-sq-stroke-add) 흐림 까닭 title = 영어 공용 흐림 글(#322 잣대 · 예 «Can't add a stroke to a rectangle sticker yet») · 한글 0
 *         cursor = 공용 흐림 꼴(setCtlOff 등) 값 그대로(not-allowed 따로 박지 않음)
 *   지금: prop-sticker.js:141 STK_SQ_STROKE_WHY = 한글 글 · 흐림 꼴 = editor-props.css:1516 공용 줄(cursor default · opacity 0.5 · f7 #175 앞 고침)
 *   R1 [빨] title = 비지 않음 · 한글 0 · «Can't » 로 시작(#322 «한 앱 한 말투» 영어 흐림 글 꼴)
 *   R2 [빨] (탑 261219 덧) 같은 단추 aria-label = «Add stroke»(원 쪽 공용 _stroke-section.js:61 같은 글 · 한글 0 · 지금 «Stroke 추가»)
 *   G1 [지킴] cursor · opacity = 같은 절 머리에 둔 기준 단추(prop-chain-btn prop-sec-add · 공용 setCtlOff 로 흐림)와 같음 · aria-disabled true · native disabled 0
 *   장면 = rp-175-sticker-rect-stroke-add-dim-f4(75edd52fa) 그대로 · 고정 대기 0 */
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
const HANGUL = /[\u3131-\u318E\uAC00-\uD7A3]/;
const look = (page) => page.evaluate(async () => {
  const b = document.querySelector('#panel-right #stk-sq-stroke-add'); if (!b) return { has: false };
  const H = await import('/js/props/_helpers.js');
  const ref = document.createElement('button'); ref.type = 'button'; ref.className = 'prop-chain-btn prop-sec-add'; ref.id = 'f4-175-ref'; b.parentElement.appendChild(ref);
  H.setCtlOff(ref, true, 'ref');
  const cs = getComputedStyle(b), rs = getComputedStyle(ref);
  const r = { has: true, label: b.getAttribute('aria-label') || '', title: b.getAttribute('title') || '', aria: b.getAttribute('aria-disabled'), disabledAttr: b.hasAttribute('disabled'), cursor: cs.cursor, opacity: cs.opacity, refCursor: rs.cursor, refOpacity: rs.opacity };
  ref.remove(); return r;
});
test('R1 [빨] #175 네모 스티커 Stroke ＋ 흐림 title = 영어 공용 꼴(«Can\'t …») · 한글 0', async ({ page }) => {
  const s = await scene(page); const b = await look(page);
  expect(b.has, '[전제] 패널에 #stk-sq-stroke-add').toBe(true);
  expect({ nonEmpty: b.title.length > 0, hangul: HANGUL.test(b.title), cant: b.title.startsWith("Can't ") }, `#175 title «${b.title}»`).toEqual({ nonEmpty: true, hangul: false, cant: true });
  expect(s.errs).toEqual([]);
});
test('R2 [빨] #175 같은 단추 aria-label = «Add stroke»(원 쪽 같은 글) · 한글 0', async ({ page }) => {
  const s = await scene(page); const b = await look(page);
  expect(b.has, '[전제] 패널에 #stk-sq-stroke-add').toBe(true);
  expect({ label: b.label, hangul: HANGUL.test(b.label) }, `#175 aria-label «${b.label}»`).toEqual({ label: 'Add stroke', hangul: false });
  expect(s.errs).toEqual([]);
});
test('G1 [지킴] cursor·opacity = 공용 setCtlOff 기준 단추 · aria-disabled 만', async ({ page }) => {
  const s = await scene(page); const b = await look(page);
  expect({ aria: b.aria, disabledAttr: b.disabledAttr, cursor: b.cursor, opacity: b.opacity }, `[지킴](${JSON.stringify(b)})`).toEqual({ aria: 'true', disabledAttr: false, cursor: b.refCursor, opacity: b.refOpacity });
  expect(b.opacity !== '1', `[전제] 흐림 보임(opacity ${b.opacity})`).toBe(true);
  expect(s.errs).toEqual([]);
});
