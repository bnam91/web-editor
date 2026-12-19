/* rp-199c-ctx-menu-no-block-tpl-grid-frame-f4.dom.spec.js — #199(❌ 다시 엶 · 지디 범위 (가) · 미카사3 199chk · 바탕 train 8eae5b842 · 고칠 손 s0fill)
 *   원문 «새그리드·프레임 ‹블록 템플릿으로 저장› 뺌 · ‹컴포넌트로 저장› 남음»
 *   R  진짜 우클릭: 프레임(자유 F28 · Stack F28s) · 새 그리드 블럭(호스트 NG) · 새 그리드 칸(NGc) → 메뉴는 뜨고
 *      «블록 템플릿으로 저장»(#bcm-save-template) 0
 *   K  «컴포넌트로 저장» 길 남음 = 그 블럭 패널 머리 ＋(#ss-tpl-toggle) 있고 켜짐(프레임 둘 · 그리드 호스트) · 칸은 패널이 막는 자리라 단언 0(적기만)
 *   글·에셋·비교표는 «남음»이 맞음(지디) → 단언 0. ⛔앱 손 0 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // addFrameGrid = 관리자 입구(frame-grid-p2a 차림)
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(() => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); window.confirm = () => true; });
  for (const [add, id] of [['addFrameBlock()', 'F28'], ['addFrameBlock()', 'F28s'], ['addFrameGrid({ cols: 2, rows: 1 })', 'NG']]) {
    await page.evaluate(async () => { window.deselectAll?.(); window._activeFrame = null; await window.addSection(); const ss = document.querySelectorAll('#canvas .section-block'); window.selectSection(ss[ss.length - 1]); window.__f4Before = new Set(document.querySelectorAll('#canvas *')); });
    await page.evaluate((a) => { window.__f4Ret = (0, eval)('window.' + a); }, add);
    await page.waitForFunction(() => [...document.querySelectorAll('.frame-block')].some((e) => !window.__f4Before.has(e)), null, { timeout: 10000 })
      .catch(() => { throw new Error(`[장면] ${id} = ${add} 뒤 새 .frame-block 0`); });
    await page.evaluate((id) => {
      const fresh = [...document.querySelectorAll('.frame-block')].filter((e) => !window.__f4Before.has(e) && !e.matches('[data-text-frame]'));
      const host = (typeof window.__f4Ret === 'string' && document.getElementById(window.__f4Ret)) || fresh.find((e) => !fresh.some((o) => o !== e && o.contains(e)));
      host.id = id;
      if (id === 'F28s') { delete host.dataset.freeLayout; delete host.dataset.height; }   // Stack 프레임(block-matrix-294 꼴)
      if (id === 'NG') { const c = host.querySelector('[data-grid-cell="true"]'); if (c) c.id = 'NGc'; }
    }, id);
  }
  await page.evaluate(() => { window.rebindAll?.(); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); });
  return errs;
}
async function rclick(page, id) {
  await page.evaluate(() => { const m = document.getElementById('block-context-menu'); if (m) m.style.display = 'none'; window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; });
  const loc = page.locator(`#${id}`); await loc.scrollIntoViewIfNeeded();
  const b = await loc.boundingBox();
  await page.mouse.click(b.x + Math.min(12, b.width / 2), b.y + Math.min(12, b.height / 2), { button: 'right' });
  return page.evaluate(() => { const m = document.getElementById('block-context-menu'), it = document.getElementById('bcm-save-template');
    const r = { open: !!m && getComputedStyle(m).display !== 'none', save: !!it && getComputedStyle(it).display !== 'none', text: it?.textContent.replace(/\s+/g, ' ').trim() || null };
    if (m) m.style.display = 'none'; return r; });
}
test('R #199 새 그리드(블럭·칸)·프레임(자유·Stack) 우클릭 = «블록 템플릿으로 저장» 0', async ({ page }) => {
  const errs = await scene(page);
  expect(await page.evaluate(() => !!document.getElementById('NGc')), '[전제] 새 그리드 칸 있음').toBe(true);
  const out = {};
  for (const id of ['F28', 'F28s', 'NG', 'NGc']) out[id] = await rclick(page, id);
  console.log('[R]', JSON.stringify(out));
  for (const [id, r] of Object.entries(out)) expect(r.open, `[전제] ${id} 우클릭 메뉴 뜸`).toBe(true);
  expect(Object.entries(out).filter(([, r]) => r.save).map(([id, r]) => `${id}: «${r.text}»`), 'R ★«블록 템플릿으로 저장» 보이는 자리 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('K «컴포넌트로 저장» 남음 = 패널 머리 ＋(#ss-tpl-toggle) 켜짐(프레임 자유·Stack · 그리드 호스트)', async ({ page }) => {
  const errs = await scene(page);
  const out = {};
  for (const id of ['F28', 'F28s', 'NG', 'NGc']) {
    out[id] = await page.evaluate((id) => { const el = document.getElementById(id); window.deselectAll(); el.classList.add('selected'); window.showFrameProperties(el);
      const t = document.getElementById('ss-tpl-toggle'); return t ? { has: true, off: t.disabled || t.getAttribute('aria-disabled') === 'true' } : { has: false }; }, id);
  }
  console.log('[K]', JSON.stringify(out));
  for (const id of ['F28', 'F28s', 'NG']) expect(out[id], `K ${id} 컴포넌트로 저장 ＋ 있고 켜짐`).toEqual({ has: true, off: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});
