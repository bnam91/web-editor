/* std-fold-pl-366.dom.spec.js — 366 P(position_v1.3) · L(layout_v1.20 머리) — 범위 30 패널(COMP_TAB_SCOPE 26 + 갈래 끝 넷) 절 머리 접기(공용 부품 48ae1cdfd)
 *   P1 글 블럭(01) Position 절 = 머리 끝 접기 토글 · 처음 접힘(몸 안 보임 · aria-expanded=false) · 누르면 펼침(정렬·X/Y·Rotation 보임) · 머리 = IAL + 슬라이드 그대로(Q1: Layout 슬라이드가 회전을 안 덮음 → 남김 · _layout-section.js:234)
 *   P2 같은 블럭 다시 고름 = 펼친 상태 유지(블럭 id 키 · 저장 0)
 *   L1 글 블럭 Layout 묶음 머리 = [슬라이드 모드][접기] 순 · 처음 펼침 · 누르면 몸(Size·Layout·Padding) 접힘
 *   K1 [지킴] 범위 밖 블럭(모달 38) = 접기 토글 0(옛 바이트)
 *   K2 [지킴] 저장 바이트 = 접고 펴도 그대로
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/std-fold-pl-366.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, make) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (make) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); window.selectSection(s); await eval(make); window.deselectAll(); }, make);
  return errs;
}
const showText = (page) => page.evaluate(() => { const tb = [...document.querySelectorAll('#canvas .text-block')].pop(); window.deselectAll(); window.selectBlock?.(tb.id || tb.closest('.frame-block').id); window.showTextProperties(tb); });
const fold = (page, sel) => page.evaluate((sel) => { const box = document.querySelector(`#panel-right ${sel}`); if (!box) return null;
  const headBtns = [...box.querySelectorAll(':scope > .prop-sec-head > button')];
  const f = box.querySelector(':scope > .prop-sec-head > .ui-fold');
  const bodies = [...box.children].filter((c) => !c.classList.contains('prop-sec-head'));
  return { has: !!f, exp: f?.getAttribute('aria-expanded') ?? null, last: headBtns.length ? headBtns[headBtns.length - 1].classList.contains('ui-fold') : null,
    order: headBtns.map((b) => (b.classList.contains('ui-fold') ? 'fold' : b.classList.contains('ui-lay-slide') ? 'slide' : b.classList.contains('ui-pos-slide') ? 'pslide' : b.id || 'btn')),
    shown: bodies.some((b) => b.getClientRects().length > 0) }; }, sel);
const POS = '.prop-section[data-sec="position"]', LAY = '.prop-sec-group';

test('P1 글 블럭 Position = 처음 접힘 · 머리 끝 접기 · 누르면 펼침', async ({ page }) => {
  const errs = await scene(page, "window.addTextBlock('body')");
  await showText(page); await raf(page);
  const p0 = await fold(page, POS);
  console.log('[P1 처음]', JSON.stringify(p0));
  expect(p0 && [p0.has, p0.exp, p0.last, p0.shown], '★Position 머리 끝 접기 · 처음 접힘 · 몸 안 보임').toEqual([true, 'false', true, false]);
  expect(p0.order.includes('pslide'), '[Q1] Position 슬라이드 단추 남김(Layout 슬라이드가 회전 안 덮음)').toBe(true);
  await page.locator(`#panel-right ${POS} > .prop-sec-head > .ui-fold`).click(); await raf(page);
  const p1 = await fold(page, POS);
  expect([p1.exp, p1.shown], '★누르면 펼침 · 몸 보임').toEqual(['true', true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P2 같은 블럭 다시 고름 = 펼친 상태 유지(저장 0)', async ({ page }) => {
  const errs = await scene(page, "window.addTextBlock('body')");
  await showText(page); await raf(page);
  const b0 = await page.evaluate(() => window.getSerializedCanvas());
  await page.locator(`#panel-right ${POS} > .prop-sec-head > .ui-fold`).click(); await raf(page);
  await showText(page); await raf(page);
  const p = await fold(page, POS);
  expect([p.exp, p.shown], '★다시 그려도 펼침 유지').toEqual(['true', true]);
  expect(await page.evaluate(() => window.getSerializedCanvas()) === b0, '[K2] 접고 펴도 저장 바이트 그대로').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L1 글 블럭 Layout 머리 = [슬라이드][접기] · 처음 펼침 · 누르면 접힘', async ({ page }) => {
  const errs = await scene(page, "window.addTextBlock('body')");
  await showText(page); await raf(page); await raf(page);
  const l0 = await fold(page, LAY);
  console.log('[L1 처음]', JSON.stringify(l0));
  expect(l0 && [l0.has, l0.exp, l0.last, l0.shown], '★Layout 머리 끝 접기 · 처음 펼침').toEqual([true, 'true', true, true]);
  expect(l0.order.slice(-2), '★슬라이드 모드 오른쪽 = 접기(layout_v1.20)').toEqual(['slide', 'fold']);
  await page.locator(`#panel-right ${LAY} > .prop-sec-head > .ui-fold`).click(); await raf(page);
  const l1 = await fold(page, LAY);
  expect([l1.exp, l1.shown], '★누르면 접힘').toEqual(['false', false]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('K1 [지킴] 범위 밖 블럭(모달) = 접기 토글 0', async ({ page }) => {
  const errs = await scene(page, 'window.addModalBlock()');
  await page.evaluate(() => { const b = [...document.querySelectorAll('#canvas .modal-block')].pop(); window.selectBlock?.(b.id); window.showModalProperties(b); });
  await raf(page);
  expect(await page.locator('#panel-right .ui-fold').count(), '[지킴] 범위 밖 = 접기 0').toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
