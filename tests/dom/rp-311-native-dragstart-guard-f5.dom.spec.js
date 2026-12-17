/* rp-311-native-dragstart-guard-f5.dom.spec.js — #311 T6-15717-08 «꼴 지킴»(지디 판 ② · 헤드리스 재현 못 해도 고친 뜻 잼 · f5 · 시험만 · 고친 손 typo 434eff9e2)
 *   고친 뜻: 우리 블럭 끌기 누름(mousedown) 동안 document 캡처에서 네이티브 dragstart 를 막고(preventDefault) · 놓으면(mouseup) 걷음
 *   G1 ★누름 중 블럭에 dispatchEvent(new DragEvent('dragstart',{bubbles:true,cancelable:true})) → defaultPrevented true
 *   G2 ★놓은 뒤 같은 것 → defaultPrevented false(걷음 · 남으면 레이어·스크래치 HTML5 끌기가 영구로 죽음)
 *   대조 = 고침 전 바탕 babf8fe2c 에선 G1 false(빨) · 고정 대기 0(rAF) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const fire = (page, id) => page.evaluate((id) => { const ev = new DragEvent('dragstart', { bubbles: true, cancelable: true }); document.getElementById(id).dispatchEvent(ev); return ev.defaultPrevented; }, id);
test('#311 ★우리 블럭 누름 중 네이티브 dragstart 막힘 · 놓은 뒤 걷힘', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s1 = await window.addSection(); window.deselectAll(); window._activeFrame = null; window.selectSection(s1);
    const before = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('body');
    const t = [...c.querySelectorAll('.text-block')].find((e) => !before.has(e));
    window.deselectAll(); window._activeFrame = null; window.applyZoom?.(100); t.scrollIntoView({ block: 'center' }); return t.id;
  });
  await raf(page);
  expect(await fire(page, id), '[전제] 누르기 전 = 막힘 없음').toBe(false);
  const r = await page.evaluate((id) => { const b = document.getElementById(id).getBoundingClientRect(); return { x: b.left + Math.min(b.width / 2, 40), y: b.top + b.height / 2 }; }, id);
  await page.mouse.move(r.x, r.y); await page.mouse.down();
  const during = await fire(page, id);
  await page.mouse.up(); await raf(page);
  const after = await fire(page, id);
  expect({ during, after }, '#311 ★누름 중 막힘 true · 놓은 뒤 false').toEqual({ during: true, after: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});
