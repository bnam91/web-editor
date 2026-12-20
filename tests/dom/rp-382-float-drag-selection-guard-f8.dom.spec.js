/* rp-382-float-drag-selection-guard-f8 — #382 T301-HEADLESS-GUARD-MISSING-01(범위 · #301 빚 · 탑 261219 · 빨 손 f8 · 시험만 · 바탕 train 34e92c8ac)
 *   #301 고침(typo 2decbfce8 · df2b7f663) = overlay-float.js bindFloatMoveDrag onMove 에서 편집 아니면 getSelection().removeAllRanges() — «떠 있는» 블럭 끌기 길만
 *   f5 v1~v3(rp-301-selection-guard-f5 · 허브 t301-guard-f5-*) 못 섬 까닭 짐작: 흐름 글(block-drag.js 길)을 끌어 고친 길을 안 지남 · 헤드리스는 브라우저 글 선택이 절로 안 자람(FLAKY.md rp-301 줄)
 *   ⇒ 떠 있는 글 X(enterFloat) 를 잡고 · 끄는 중 코드로 글 선택(addRange) 넣고 · 다음 mousemove 뒤 범위 0
 *   G1 ★ X 잡음(점 임자 = X 의 떠 있는 틀 · 두 프레임 멈춤 뒤) → 문턱 넘게 끎(틀 자리 바뀜 = 떠 있는 끌기 길 탐 전제) → T3 글 선택 넣음 → 다음 mousemove 뒤 rangeCount 범위 0자
 *   C1 [대조] 끌기 없이 마우스만 움직임 = 넣은 선택 그대로(> 0) — 걷음이 «끌기» 몫임을 가름
 *   바탕 #301 머지 전 df2b7f663^1(800c77fdb) = G1 빨 · ×20 흔들림 0 · 고정 대기 0(rAF) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
test.use({ viewport: { width: 1440, height: 1000 } });
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  const errs = await bootApp(page);
  const ok = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    window.applyZoom?.(100);
    const sec = await window.addSection(); sec.id = 's382';
    const add = (txt) => { window.deselectAll(); window._activeFrame = null; window.selectSection(sec); const before = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('body', { content: txt }); return [...c.querySelectorAll('.text-block')].find((e) => !before.has(e)); };
    const X = add('떠 있는 글 끌 글'); X.id = 'X382'; const T3 = add('셋 지나감 셋 지나감'); T3.id = 'T382';
    const P = window.OverlayFloat.posElOf(X) || X; window.OverlayFloat.enterFloat(P); P.id = P.id || 'P382'; P.dataset.t382 = 'p';
    window.deselectAll(); window._activeFrame = null; getSelection().removeAllRanges(); window.clearHistory?.();
    sec.scrollIntoView({ block: 'start' });
    return { float: P.dataset.overlayBlock === 'true', t3flow: !T3.closest('[data-overlay-block="true"]') };
  });
  expect(ok, '[전제] X = 떠 있음 · T3 = 흐름').toEqual({ float: true, t3flow: true });
  await page.evaluate(() => document.fonts.ready); await raf(page);
  return errs;
}
/* 잡을 점 = 떠 있는 틀 안 글 왼쪽 · 틀 사각형 멈춘 뒤(waitStableRect · 글꼴 실린 뒤) · 점 임자 = 그 틀
 *   ×20 첫 판 1/20 = 누른 뒤 틀 자리 무변(끌기 길 안 탐) → 사각형 멈춤 기다림 + 마우스 올린 뒤 점 임자 다시 잼(옛 좌표로 누르지 않음) */
const owner = (page, x, y) => page.evaluate(({ x, y }) => { const h = document.elementFromPoint(x, y); return !!h && !!h.closest('[data-t382="p"]') && !h.closest('[contenteditable="true"]'); }, { x, y });
async function grab(page) {
  const b = await waitStableRect(page, '[data-t382="p"]');
  const x = b.left + Math.min(b.width / 2, 30), y = b.cy;
  return { x, y, own: await owner(page, x, y) };
}
const pos = (page) => page.evaluate(() => { const P = document.querySelector('[data-t382="p"]'); return [parseFloat(P.style.left) || 0, parseFloat(P.style.top) || 0]; });
const selLen = (page) => page.evaluate(() => { const s = getSelection(); return s && s.rangeCount ? s.getRangeAt(0).toString().length : 0; });
const selectT3 = (page) => page.evaluate(() => { const el = document.getElementById('T382'); const r = document.createRange(); r.selectNodeContents(el.querySelector('[class^="tb-"]') || el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return s.rangeCount ? s.getRangeAt(0).toString().length : 0; });

test('G1 ★#382 떠 있는 글 끄는 중 넣은 글 선택 = 다음 mousemove 뒤 0', async ({ page }) => {
  const errs = await scene(page);
  const g = await grab(page);
  expect(g.own, `[전제] 잡을 점 임자 = 떠 있는 틀 ${JSON.stringify(g)}`).toBe(true);
  const p0 = await pos(page);
  await page.mouse.move(g.x, g.y); await raf(page);
  const g2 = await grab(page);
  expect({ same: g2.x === g.x && g2.y === g.y, own: g2.own }, `[전제] 올린 뒤도 같은 점 · 임자 = 떠 있는 틀 ${JSON.stringify([g, g2])}`).toEqual({ same: true, own: true });
  await page.mouse.down();
  for (let k = 1; k <= 4; k++) await page.mouse.move(g.x + k * 4, g.y + k * 4);   // 16px = 문턱(3) 넘음
  await raf(page);
  const p1 = await pos(page);
  expect(p1[0] !== p0[0] || p1[1] !== p0[1], `[전제] 떠 있는 끌기 길 탐(틀 자리 바뀜 ${p0} → ${p1})`).toBe(true);
  expect(await selectT3(page), '[전제] 코드로 T3 글 선택 생김').toBeGreaterThan(0);
  await page.mouse.move(g.x + 24, g.y + 24); await raf(page);
  const left = await selLen(page);
  await page.mouse.up(); await raf(page);
  expect(left, '★#382 끄는 중 다음 mousemove 뒤 글 선택 0자(#301 고침 길)').toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C1 [대조] 끌기 없이 마우스만 움직임 = 넣은 글 선택 그대로', async ({ page }) => {
  const errs = await scene(page);
  const g = await grab(page);
  await page.mouse.move(g.x, g.y);
  expect(await selectT3(page), '[전제] 코드로 T3 글 선택 생김').toBeGreaterThan(0);
  for (let k = 1; k <= 5; k++) await page.mouse.move(g.x + k * 4, g.y + k * 4);
  await raf(page);
  expect(await selLen(page), '[대조] 끌기 아님 = 선택 그대로 > 0').toBeGreaterThan(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
