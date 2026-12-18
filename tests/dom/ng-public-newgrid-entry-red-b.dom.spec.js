/* ng-public-newgrid-entry-red-b.dom.spec.js — ★현빈 줄(지디): 새 그리드 관리자 문 걷기 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 ng/0915-public(= ng e80467f8d)
 *   지금: 툴바 «그리드(새)»(#fp-newgrid-btn) = 관리자만 보임(editor.js _applyAdminEntryGate · frameGridCreateOk = animGifVisible(true, __admin.state()))
 *   판: 누구나 보이고 넣기
 *   R1 비관리자(하네스 기본 · _ng-admin 안 부름) → 단추 보임 + 진짜 클릭 = 새 그리드 들어감
 *   R2 비관리자 admin:state 사건(로그인 상태 바뀜 · isAdmin false) 뒤에도 보임
 *   K1 [대조] 관리자 = 보임 · 넣기 그대로
 *   K2 [지킴] 비관리자 ⌥L(레이어 접기) = 지금 뜻 그대로 = 무동작(ng-13249-review R6 · 이 줄이 안 건드림)
 *   고정 대기 0(보임은 expect.poll · 1.5초 다시 잼 길 포함 ≤4초) · 진짜 클릭(점 임자 [전제]) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const BTN = '#fp-newgrid-btn';
const shown = (page) => page.evaluate((b) => { const e = document.querySelector(b); return !!e && getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0; }, BTN);
const grids = (page) => page.evaluate(() => document.querySelectorAll('#canvas .frame-block[data-layout="grid"]').length);
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null; });
  await frames2(page);
  return errs;
}
const waitShown = (page, ms = 4000) => expect.poll(() => shown(page), { timeout: ms }).toBe(true).then(() => true, () => false);
async function clickBtn(page) {
  const pt = await page.evaluate((b) => { const e = document.querySelector(b); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const t = document.elementFromPoint(x, y); return { x, y, own: !!t && (t === e || e.contains(t)) }; }, BTN);
  expect(pt.own, '[전제] 누를 점 임자 = 그리드(새) 단추').toBe(true);
  const n0 = await grids(page); await page.mouse.click(pt.x, pt.y); await frames2(page);
  return { n0, n1: await grids(page) };
}

test.describe('비관리자', () => {
  test('R1 ★비관리자 = «그리드(새)» 단추 보임 + 진짜 클릭 = 새 그리드 들어감', async ({ page }) => {
    const errs = await scene(page);
    expect(await page.evaluate(() => window.__admin?.state?.()?.isAdmin ?? null), '[전제] 비관리자 판').not.toBe(true);
    const vis = await waitShown(page); console.log('#public R1 보임', vis);
    expect(vis, '★R1 비관리자 단추 보임').toBe(true);
    const r = await clickBtn(page); console.log('#public R1 넣기', JSON.stringify(r));
    expect(r.n1, '★R1 진짜 클릭 = 새 그리드 +1').toBe(r.n0 + 1);
    expect(errs).toEqual([]);
  });
  test('R2 ★비관리자 admin:state 바뀜 뒤에도 보임', async ({ page }) => {
    const errs = await scene(page);
    await page.evaluate(() => { try { window.__admin?._forceState?.({ ok: true, isAdmin: false }); } catch (_) {} window.dispatchEvent(new Event('admin:state')); }); await frames2(page);
    expect(await page.evaluate(() => window.__admin?.state?.()?.isAdmin ?? null), '[전제] 사건 뒤 비관리자').not.toBe(true);
    const vis = await waitShown(page); console.log('#public R2', vis);
    expect(vis, '★R2 admin:state 뒤 보임').toBe(true);
    expect(errs).toEqual([]);
  });
  test('K2 [지킴] 비관리자 ⌥L = 레이어 접힘 무변(ng-13249-review R6 뜻)', async ({ page }) => {
    const errs = await scene(page);
    await page.evaluate(async () => { const c = document.getElementById('canvas'), sec = c.querySelector('.section-block');
      const add = (into) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = into; const b = new Set(c.querySelectorAll('.frame-block')); window.addFrameBlock(); return [...c.querySelectorAll('.frame-block')].find((e) => !b.has(e)); };
      const f = add(null); f.id = 'pubF'; const f2 = add(f); f2.id = 'pubF2'; window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel?.(); f.scrollIntoView({ block: 'center', behavior: 'instant' }); });
    await frames2(page);
    const p = await page.evaluate(() => { const r = document.getElementById('pubF').getBoundingClientRect(); const x = r.left + 6, y = r.top + 6; const t = document.elementFromPoint(x, y); return { x, y, own: !!t && (t.id === 'pubF' || document.getElementById('pubF').contains(t)) }; });
    expect(p.own, '[전제] 누를 점 임자 = 프레임 F').toBe(true);
    await page.mouse.click(p.x, p.y); await frames2(page);
    expect(await page.evaluate(() => document.querySelectorAll('#canvas .selected:not(.section-block)').length > 0), '[전제] 캔버스 블럭 고름').toBe(true);
    const all = () => page.evaluate(() => [...document.querySelectorAll('#layer-panel-body .layer-row-group, #layer-panel-body .layer-section')].map((g) => g.classList.contains('collapsed') ? 1 : 0).join(''));
    const f0 = await all();
    await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Alt+KeyL'); await frames2(page);
    const f1 = await all(); console.log('#public K2', f0, f1);
    expect(f1, 'K2 비관리자 ⌥L = 접힘 무변').toBe(f0);
    expect(errs).toEqual([]);
  });
});
test.describe('관리자', () => {
  test.beforeEach(async ({ page }) => {   // _ng-admin.js 꼴(그 모듈은 파일 전체에 걸려 비관리자 판까지 바꿈 → 이 describe 에만)
    await page.addInitScript(() => { let real; Object.defineProperty(window, '__admin', { configurable: true, enumerable: true, get() { return real; },
      set(v) { real = v; try { v?._forceState?.({ ok: true, isAdmin: true }); } catch (e) {} } }); });
  });
  test('K1 [대조] 관리자 = 단추 보임 · 진짜 클릭 넣기', async ({ page }) => {
    const errs = await scene(page);
    expect(await waitShown(page), 'K1 보임').toBe(true);
    const r = await clickBtn(page); console.log('#public K1', JSON.stringify(r));
    expect(r.n1, 'K1 넣기').toBe(r.n0 + 1);
    expect(errs).toEqual([]);
  });
});
