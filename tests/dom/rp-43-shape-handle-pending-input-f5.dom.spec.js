/* rp-43-shape-handle-pending-input-f5.dom.spec.js — #43 SHAPE-HANDLE-COMMIT-PENDING-INPUT-01 빨 먼저(f5 시험 손 · train ab71ba258 위 · 앱 0 · 탑 261217)
 *   원문: 도형 손잡이 끌기 시작 때 포커스된 패널 입력칸(숫자 치고 Tab 없이)을 먼저 blur → change 먼저(값 확정) 그 뒤 끌기
 *   ★도형 고름 → 패널 W(#shape-w-num)에 W0+60 타자(Enter·Tab 0) → 곧바로 se 손잡이 진짜 끌기 +50 → 캔버스 빈 곳 누름
 *     ⇒ 폭 = W0+60+50(친 값 먼저 확정 · 끌기가 그 위) · ⌘Z 한 번 = W0+60(끌기만 되돌림) · ⌘Z 두 번 = W0(친 값 되돌림)
 *   [대조] 같은 손 · 타자 뒤 Tab(확정) 하고 끌기 = 같은 기대
 *   짐작(이름 아님): block-drag.js _onShapeHandleMouseDown 이 e.preventDefault() → 패널 칸 blur·change 안 남 · 끌기 뒤 빈 곳 누름 때 change = 친 값이 끌기 «뒤»에 덮음
 *   고정 대기 0 · 진짜 마우스·키 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 }); const errs = await bootApp(page);
  const id = await page.evaluate(async () => { window.deselectAll(); const s = await window.addSection(); window.selectSection(s);
    const pre = new Set(document.querySelectorAll('#canvas .shape-block')); window.addShapeBlock('rectangle');
    const sh = [...document.querySelectorAll('#canvas .shape-block')].find((e) => !pre.has(e)); window.deselectAll(); sh.scrollIntoView({ block: 'center' }); return sh.id; });
  const b = await page.locator('#' + id).boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await raf(page);
  await rpTab(page, 'design'); await raf(page);
  await expect.poll(() => page.evaluate(() => { const e = document.querySelector('#panel-right #shape-w-num'); return !!e && !!e.getClientRects().length; }), { message: '[전제] 도형 패널 W 칸 보임' }).toBe(true);
  await page.evaluate(() => window.pushHistory?.('전제'));
  return { errs, id };
}
const W = (page, id) => page.evaluate((i) => { const s = document.getElementById(i); const f = s.closest('.frame-block') || s; return Math.round(f.offsetWidth); }, id);
async function typeW(page, v, tab) {
  const f = page.locator('#panel-right #shape-w-num'); await f.scrollIntoViewIfNeeded(); const fb = await f.boundingBox();
  await page.mouse.click(fb.x + Math.min(12, fb.width / 3), fb.y + fb.height / 2);
  await expect.poll(() => page.evaluate(() => document.activeElement?.id), { message: '[전제] W 칸 초점' }).toBe('shape-w-num');
  await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type(String(v));
  if (tab) await page.keyboard.press('Tab');
}
async function dragSE(page, dx) {
  const h = page.locator('.shape-handle.se >> visible=true').first();   /* 도형 손잡이 = block-drag.js _addShapeHandles(고르면 탈출층으로 감) · mousedown preventDefault = 패널 칸 초점 안 빠짐(원문 자리) */
  await expect.poll(async () => !!(await h.boundingBox()), { message: '[전제] se 손잡이 보임' }).toBe(true);
  const b = await h.boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y, { steps: 10 }); await page.mouse.up(); await raf(page);
}
async function blank(page) { const c = await page.locator('#canvas-wrap').boundingBox(); await page.mouse.click(c.x + 20, c.y + c.height - 20); await raf(page); }
async function undo(page) { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('ControlOrMeta+z'); await raf(page); }
const near = (a, b) => Math.abs(a - b) <= 3;

for (const tab of [false, true]) {
  test(`#43 ${tab ? '[대조] 친 값 Tab 확정 뒤' : '★친 값 확정 0(Tab 없이) 곧바로'} se 손잡이 끌기 → 폭 = 친 값 + 끌기 · ⌘Z 차례 = 끌기 · 친 값`, async ({ page }) => {
    const { errs, id } = await scene(page);
    const w0 = await W(page, id);
    await typeW(page, w0 + 60, tab);
    await dragSE(page, 50);
    await blank(page);
    const w1 = await W(page, id);
    const s = tab ? expect : expect.soft;
    s(near(w1, w0 + 110), `${tab ? '[대조]' : '★'} 폭 = 친 값(${w0 + 60}) + 끌기 50 = ${w0 + 110} · 지금 ${w1}`).toBe(true);
    await undo(page); const w2 = await W(page, id);
    s(near(w2, w0 + 60), `${tab ? '[대조]' : '★'} ⌘Z 한 번 = 끌기만 되돌림(${w0 + 60}) · 지금 ${w2}`).toBe(true);
    await undo(page); const w3 = await W(page, id);
    s(near(w3, w0), `${tab ? '[대조]' : '★'} ⌘Z 두 번 = 친 값 되돌림(${w0}) · 지금 ${w3}`).toBe(true);
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
}
