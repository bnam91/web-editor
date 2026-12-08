/* c8b-13611.dom.spec.js — 현빈 13611 «슬라이드 만지다 빨간 선»(sld_rdm5r_1mnmgm6 · data-slide-layout mode single) · 짠 손 = c8b-test · ⛔앱 손 0
 *   까닭(코드 읽기 · SLIDE-RED-13611.md): 임시 가로 막대(.sld-hscroll) 자석 안내선 .smart-guide(slide-block.js:232) 를 지우는 곳 = input 자석 밖(:233) · change(:237) 뿐
 *     → 손잡이를 1~2px 밀어 0 으로 붙고 놓으면 값 무변 = change 0 = 선 남음 · 막대 걷을 때(:381 · 해제)도 안 지움
 *   G1 1~2px 밀고 놓음 → #ss-handles-overlay .smart-guide 0 · G2 그 뒤 빈 캔버스 누름(해제) → 0 · G3 대조: 자석 밖 멀리 밀고 놓음 → 0
 *   막대 사건 직접(누름·input·놓음 · 아래 자 고침) · 블럭 고르기 = 진짜 마우스 · 기다림 = 값·요소 조건 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    return window.addSection();
  });
  await page.evaluate(() => {
    const sec = document.querySelector('#canvas .section-block'); sec.id = 'c8s'; window.deselectAll(); window.selectSection(sec);
    const made = window.addSlideBlock(); made.block.id = 'c8b';
    window.setSlideLayout(made.block, { mode: 'single' });   // 현빈 블럭 = data-slide-layout mode single(add* 로 맞출 수 있는 만큼)
    window.deselectAll(); made.block.scrollIntoView({ block: 'center' });
  });
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  /* 한 번 누름(진짜 마우스 · 펼치지 않음) → 임시 가로 막대 */
  const r = await page.evaluate(() => { const b = document.getElementById('c8b').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await page.mouse.click(r.x, r.y);
  await expect(page.locator('#grd-plus-layer .sld-hscroll'), '[전제] 한 번 누름 = 임시 가로 막대').toHaveCount(1);
  expect(await page.evaluate(() => JSON.parse(document.getElementById('c8b').dataset.slideLayout || '{}').mode), '[전제] mode single').toBe('single');
  expect(await page.evaluate(() => document.getElementById('c8b').classList.contains('sld-unfold')), '[전제] 펼치지 않음').toBe(false);
  return errs;
}
const guides = (page) => page.evaluate(() => document.querySelectorAll('#ss-handles-overlay .smart-guide').length);
/* ★자 고침(pos Intel: 손잡이 left+8 누름이 안 맞아 «미는 동안 선» 전제 빨강 · G2 는 선이 안 그려진 채 해제해 바탕에서 헛초록)
 *   → 막대(input range) 에 직접: 누름(pointerdown·mousedown) → 값 = 작은 수 + input(앱 자석이 0 으로 되돌리며 선 그림) → 놓음(pointerup·mouseup · 값 = 처음 0 = change 안 쏨 = 브라우저와 같음)
 *   큰 밀기(대조) = 값 바뀜 → change 쏨(브라우저와 같음) */
const bar = '#grd-plus-layer .sld-hscroll';
const press = (page) => page.evaluate((sel) => { const e = document.querySelector(sel), r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.left + 8, clientY: r.top + r.height / 2, button: 0, pointerId: 1, pointerType: 'mouse' };
  e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new MouseEvent('mousedown', o)); e.focus(); return { v: +e.value, max: +e.max }; }, bar);
const slideTo = (page, v) => page.evaluate(([sel, v]) => { const e = document.querySelector(sel); e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); return +e.value; }, [bar, v]);
const release = (page, v0) => page.evaluate(([sel, v0]) => { const e = document.querySelector(sel), r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.left + 8, clientY: r.top + r.height / 2, button: 0, pointerId: 1, pointerType: 'mouse' };
  e.dispatchEvent(new PointerEvent('pointerup', o)); e.dispatchEvent(new MouseEvent('mouseup', o)); if (+e.value !== v0) e.dispatchEvent(new Event('change', { bubbles: true })); return +e.value; }, [bar, v0]);
/* 1~2 화면 px 만큼의 값(자석 문턱 4.5px 안) */
const smallV = (page, px) => page.evaluate(([sel, px]) => { const e = document.querySelector(sel); return Math.max(1, Math.round(px * (+e.max) / e.getBoundingClientRect().width)); }, [bar, px]);

async function nudge(page, px) {
  const t = await press(page);
  expect(t.v, '[전제] 손잡이 = 0').toBe(0);
  expect(t.max, '[전제] 밀 거리 있음(트랙 > 블럭)').toBeGreaterThan(0);
  await slideTo(page, await smallV(page, px));
  await expect.poll(() => guides(page), { message: '[전제] 0 자리 자석 = 미는 동안 안내선 뜸(버그 길 · 양성대조)' }).toBeGreaterThan(0);
  expect(await page.evaluate((sel) => +document.querySelector(sel).value, bar), '[전제] 자석이 0 으로 되돌림').toBe(0);
  return t;
}

test('G1 13611 슬라이드 single — 가로 막대 손잡이 1~2px 밀고 놓으면 빨간 안내선 0', async ({ page }) => {
  const errs = await scene(page);
  await nudge(page, 2);
  expect(await release(page, 0), '[전제] 0 으로 붙어 놓임(값 무변 = change 0)').toBe(0);
  await expect.poll(() => guides(page), { message: '★놓은 뒤 빨간 안내선 0(현빈 13611 · 지금 = change 없어 남음)' }).toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G2 13611 슬라이드 single — 밀고 놓은 뒤 빈 캔버스 누름(해제) = 막대·빨간 안내선 0', async ({ page }) => {
  const errs = await scene(page);
  await nudge(page, 1);   // 선이 그려진 «뒤»에 놓고 해제(옛: 선 안 그려진 채 해제 = 헛초록)
  await release(page, 0);
  /* 빈 캔버스 점 — 섹션 오른쪽 바깥(그 점 임자가 섹션·블럭이 아님을 확인) */
  const p = await page.evaluate(() => { const s = document.getElementById('c8s').getBoundingClientRect(), W = document.getElementById('canvas-wrap')?.getBoundingClientRect() || { right: innerWidth };
    const x = Math.min(s.right + 40, W.right - 10), y = s.top + 20, h = document.elementFromPoint(x, y);
    return { x, y, ok: !!h && !h.closest('.section-block, #panel-right, #panel-left, #grd-plus-layer') && !!h.closest('#canvas-wrap, #canvas') }; });
  expect(p.ok, '[전제] 빈 캔버스 점').toBe(true);
  await page.mouse.click(p.x, p.y);
  await expect(page.locator('#grd-plus-layer .sld-hscroll'), '[전제] 해제 = 막대 걷힘').toHaveCount(0);
  await expect.poll(() => guides(page), { message: '★해제(막대 걷힘) 뒤 빨간 안내선 0(:381 걷을 때 안 지움)' }).toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G3 13611 대조 — 자석 밖 멀리 밀고 놓으면 안내선 0(change 길)', async ({ page }) => {
  const errs = await scene(page);
  const t = await press(page);
  await slideTo(page, Math.round(t.max * 0.3) + 7);   // 칸 가운데 자석 밖(대개) · 값 바뀜
  await release(page, 0);
  await expect.poll(() => page.evaluate(() => +document.querySelector('#grd-plus-layer .sld-hscroll')?.value || 0), { message: '[전제] 값이 바뀜' }).toBeGreaterThan(0);
  await expect.poll(() => guides(page), { message: '대조 — 멀리 밀고 놓음 = 안내선 0' }).toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
