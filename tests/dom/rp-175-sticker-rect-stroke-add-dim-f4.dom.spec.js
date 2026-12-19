/* rp-175-sticker-rect-stroke-add-dim-f4 — #175 STICKER-RECT-STROKE-ADD-DISABLED-ATTR-01 다시 빨(탑 261219 · 지디 채점 intel-미카사3 train 750aec62e ✘ «＋ 흐림이 안 보임» · 근거 hub-in/mikasa3/321-6-180-322-19-175/ · 바탕 train c2ad9aff0 · 앱 0 · 고칠 손 f7)
 *   지금: native disabled 걷은 뒤 #stk-sq-stroke-add(.prop-chain-btn.prop-sec-add[aria-disabled="true"]) = :disabled 꼴 빠짐 → opacity 1 · cursor pointer
 *   R1 [빨] 네모 스티커 고름(진짜 클릭) → Stroke ＋ 의 computed opacity = --ui-disabled-opacity 값(<1) · cursor ≠ pointer(not-allowed 또는 default · 집안 흐림 꼴 둘)
 *   K1 [전제·지킴] 같은 단추 = aria-disabled "true" · native disabled 0 · 까닭 title 있음(앞 고침 e0135556b 뜻 그대로) · --ui-disabled-opacity < 1
 *   장면 = sticker-175-rect-stroke-add-aria-red 와 같음 · 고정 대기 0 */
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
const look = (page) => page.evaluate(() => {
  const b = document.querySelector('#panel-right #stk-sq-stroke-add'); if (!b) return { has: false };
  const cs = getComputedStyle(b), dim = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui-disabled-opacity'));
  return { has: true, aria: b.getAttribute('aria-disabled'), disabledAttr: b.hasAttribute('disabled'), title: (b.getAttribute('title') || '').length > 0, opacity: parseFloat(cs.opacity), cursor: cs.cursor, dim };
});
test('R1 [빨] 네모 스티커 Stroke ＋(aria-disabled) = 흐림 꼴 · opacity = --ui-disabled-opacity · cursor 손가락 아님', async ({ page }) => {
  const s = await scene(page);
  const b = await look(page);
  expect(b.has, '[전제] 패널에 #stk-sq-stroke-add').toBe(true);
  expect(b.aria, '[전제] aria-disabled true').toBe('true');
  expect({ opacity: b.opacity, cursorOk: b.cursor !== 'pointer' }, `#175 ＋ 흐림 안 보임(지금 opacity ${b.opacity} · cursor ${b.cursor} · 기대 opacity ${b.dim})`).toEqual({ opacity: b.dim, cursorOk: true });
  expect(s.errs).toEqual([]);
});
test('K1 [전제·지킴] 같은 단추 = aria-disabled 만 · 까닭 title · --ui-disabled-opacity < 1', async ({ page }) => {
  const s = await scene(page);
  const b = await look(page);
  expect({ has: b.has, aria: b.aria, disabledAttr: b.disabledAttr, title: b.title, dimLt1: b.dim > 0 && b.dim < 1 }, 'K1').toEqual({ has: true, aria: 'true', disabledAttr: false, title: true, dimLt1: true });
  expect(s.errs).toEqual([]);
});
