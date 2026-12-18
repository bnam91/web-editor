/* ng-381-fill-width-handle-to-fixed-red-b.dom.spec.js — #381 NEWGRID-FILL-WIDTH-HANDLE-DRAG-TO-FIXED-01 · imac-탑-b-빨 · 앱 0 · 바탕 ng 267aa2da7
 *   지금(245 실앱): 툴바 그리드 폭 796 · style.width 100%(Fill) · 오른 변 e 손잡이 +60/+240 끌기 = 아무 일 0
 *   판(Figma 꼴): Fill 을 손잡이로 끌면 Fixed 로 바뀌며 폭 바뀜
 *   폭 모드 data 키 = style.width «100%»(Fill) ↔ «Npx» + dataset.width(Fixed) · (dataset.fullWidth 는 stack 표식이라 모드 키 아님)
 *   패널 모드 = 표준 Layout «Width sizing» select(_layout-section.js LAY_SIZING_LABEL · aria-label) 값 fixed
 *   R1 Fill 그리드 e 진짜 끌기 −120 → 폭 = 처음 −120(±2) · data Fixed · 패널 W 칸 · 패널 Width sizing = fixed
 *   R2 Fill 그리드 e 진짜 끌기 +60 → 폭 = min(처음+60, 틀 안쪽 폭)(±2) · data Fixed · 패널 Width sizing = fixed
 *   K1 [대조] Fixed 그리드(패널 W 칸 500 입력) e 끌기 −120 = 380 그대로
 *   고름 = 툴바 «그리드(새)» 진짜 클릭(넣으면 호스트 고름) · 끌기 = 점 임자 = e 손잡이 [전제] · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');   // 바탕 267aa2da7 = 툴바 «그리드(새)» 관리자 문
const { bootApp } = require('./_root-harness.js');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const BTN = '#fp-newgrid-btn';

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null; });
  await frames2(page);
  await expect.poll(() => page.evaluate((b) => { const e = document.querySelector(b); return !!e && getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0; }, BTN), { timeout: 4000 }).toBe(true);
  const pt = await page.evaluate((b) => { const e = document.querySelector(b); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const t = document.elementFromPoint(x, y); return { x, y, own: !!t && (t === e || e.contains(t)) }; }, BTN);
  expect(pt.own, '[전제] 누를 점 임자 = 그리드(새) 단추').toBe(true);
  await page.mouse.click(pt.x, pt.y); await frames2(page);
  await expect.poll(() => page.evaluate(() => { const h = document.querySelector('#canvas .frame-block[data-layout="grid"]'); return !!h && h.classList.contains('selected') && !!document.querySelector('.ss-resize-handle.e'); }), { timeout: 3000 }).toBe(true);
  return errs;
}
const st = (page) => page.evaluate(() => {
  const h = document.querySelector('#canvas .frame-block[data-layout="grid"]');
  const sel = [...document.querySelectorAll('select[aria-label="Width sizing"]')].find((s) => s.getClientRects().length);
  const box = h.parentElement, cs = getComputedStyle(box);
  return { w: Math.round(h.getBoundingClientRect().width), sw: h.style.width, dw: h.dataset.width ?? null, num: document.getElementById('ss-width-num')?.value ?? null,
    mode: sel ? sel.value : null, room: Math.round(box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) };
});
async function dragE(page, dx) {
  const p = await page.evaluate(() => { const e = document.querySelector('.ss-resize-handle.e'); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const t = document.elementFromPoint(x, y); return { x, y, own: t === e }; });
  expect(p.own, '[전제] 누를 점 임자 = e 손잡이').toBe(true);
  await page.mouse.move(p.x, p.y); await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(p.x + (dx * i) / 6, p.y);
  await page.mouse.up(); await frames2(page);
}
const isFixed = (s) => /^\d+(\.\d+)?px$/.test(s.sw) && s.dw !== null && s.dw !== '100%';

test('R1 ★Fill 그리드 e 손잡이 −120 = Fixed 로 바뀌며 폭 −120', async ({ page }) => {
  const errs = await scene(page);
  const s0 = await st(page); console.log('#381 R1 s0', JSON.stringify(s0));
  expect(s0.sw, '[전제] 처음 Fill(style.width 100%)').toBe('100%');
  await dragE(page, -120);
  const s1 = await st(page); console.log('#381 R1 s1', JSON.stringify(s1));
  expect(Math.abs(s1.w - (s0.w - 120)), '★R1 폭 = 처음 −120(±2)').toBeLessThanOrEqual(2);
  expect(isFixed(s1), '★R1 data = Fixed(px + dataset.width)').toBe(true);
  expect(Number(s1.num), '★R1 패널 W 칸 = 새 폭').toBe(s1.w);
  expect(s1.mode, '★R1 패널 Width sizing = fixed').toBe('fixed');
  expect(errs).toEqual([]);
});
test('R2 ★Fill 그리드 e 손잡이 +60 = Fixed 로 바뀌며 폭 = 틀 안 남는 만큼', async ({ page }) => {
  const errs = await scene(page);
  const s0 = await st(page); console.log('#381 R2 s0', JSON.stringify(s0));
  expect(s0.sw, '[전제] 처음 Fill(style.width 100%)').toBe('100%');
  await dragE(page, 60);
  const s1 = await st(page); console.log('#381 R2 s1', JSON.stringify(s1));
  expect(Math.abs(s1.w - Math.min(s0.w + 60, s0.room)), '★R2 폭 = min(처음+60, 틀 안쪽)(±2)').toBeLessThanOrEqual(2);
  expect(isFixed(s1), '★R2 data = Fixed(px + dataset.width)').toBe(true);
  expect(s1.mode, '★R2 패널 Width sizing = fixed').toBe('fixed');
  expect(errs).toEqual([]);
});
test('K1 [대조] Fixed 그리드(패널 W 500) e 손잡이 −120 = 380 그대로', async ({ page }) => {
  const errs = await scene(page);
  const num = page.locator('#ss-width-num');
  await num.click(); await num.fill('500'); await num.press('Enter'); await frames2(page);
  const s0 = await st(page); console.log('#381 K1 s0', JSON.stringify(s0));
  expect(s0.sw, '[전제] 패널 W 500 = px 폭').toBe('500px');
  await dragE(page, -120);
  const s1 = await st(page); console.log('#381 K1 s1', JSON.stringify(s1));
  expect(Math.abs(s1.w - 380), 'K1 폭 380(±2)').toBeLessThanOrEqual(2);
  expect(isFixed(s1), 'K1 data Fixed').toBe(true);
  expect(errs).toEqual([]);
});
