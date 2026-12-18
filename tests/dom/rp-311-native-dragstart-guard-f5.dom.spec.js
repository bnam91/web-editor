/* rp-311-native-dragstart-guard-f5.dom.spec.js — #311 T6-15717-08 «꼴 지킴»(지디 판 ② · 헤드리스 재현 못 해도 고친 뜻 잼 · f5 · 시험만 · 고친 손 typo 434eff9e2)
 *   고친 뜻: 우리 블럭 끌기 누름(bindBlock mousedown) 동안 document 캡처에서 네이티브 dragstart 를 막고 · 놓으면 걷음
 *   v3(v2 [전제] 빨: 칸 글에 쏜 dragstart 는 누르기 전부터 막힘(다른 막개 · 바탕도) → 쏘는 곳 = body 의 맨 draggable div · 고침 막개(document 캡처)는 누름 동안 그것까지 막음)
 *   v2(첫 판 = 섹션 흐름 글 누름 → 고침 머리에서도 막힘 false · 그 누름은 bindBlock 끌기 길 앞에서 return(글 틀·떠 있음 위임) = 시험 탓)
 *      → 원문 장면 그대로: 새 슬라이드 → 가운데 더블클릭 둘(칸 진입) → 본문 글 넣기 → 그 글 누름(slide-cell-first-text-drag-t6-08-f4 길)
 *   G1 ★누름 중 그 글에 dispatchEvent(new DragEvent('dragstart',{bubbles:true,cancelable:true})) → defaultPrevented true
 *   G2 ★놓은 뒤 같은 것 → false(걷음)
 *   대조 = 고침 전 바탕 babf8fe2c 에선 G1 false(빨) · 고정 대기 0(rAF·조건) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
/* v3: 칸 글 자체는 누르기 전에도 dragstart 를 막음(바탕·고침 둘 다 · 다른 막개) → 가를 수 없음. 고침 막개 = document 캡처 = 누름 동안 «아무» dragstart 를 막음 ⇒ 캔버스 밖 맨 div 에 쏨 */
const fire = (page) => page.evaluate(() => { let d = document.getElementById('t311-probe'); if (!d) { d = document.createElement('div'); d.id = 't311-probe'; d.draggable = true; document.body.appendChild(d); } const ev = new DragEvent('dragstart', { bubbles: true, cancelable: true }); d.dispatchEvent(ev); return ev.defaultPrevented; });
test('#311 ★슬라이드 칸 첫 글 누름 중 네이티브 dragstart 막힘 · 놓은 뒤 걷힘', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); await window.addSection();
    window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window.applyZoom?.(100);
    const before = new Set(document.querySelectorAll('.slide-block')); window.addSlideBlock();
    [...document.querySelectorAll('.slide-block')].find((e) => !before.has(e)).dataset.t311 = 'slide';
  });
  await waitZoomSettled(page, 100);
  const sr = await waitStableRect(page, '[data-t311="slide"]', { center: true });
  await page.mouse.dblclick(sr.cx, sr.cy);
  await expect.poll(() => page.evaluate(() => document.querySelector('[data-t311="slide"]')?.classList.contains('selected')), { message: '[전제] 더블클릭 하나 = 슬라이드 고름' }).toBe(true);
  await page.mouse.dblclick(sr.cx, sr.cy);
  await expect.poll(() => page.evaluate(() => !!window._activeFrame?.classList.contains('sld-cell')), { message: '[전제] 더블클릭 둘 = 칸 진입' }).toBe(true);
  const inSlide = await page.evaluate(() => { const before = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('body');
    const t = [...document.querySelectorAll('.text-block')].find((e) => !before.has(e)); t.dataset.t311 = 'text'; return !!t.closest('[data-t311="slide"]'); });
  expect(inSlide, '[전제] 글 = 슬라이드 칸 안').toBe(true);
  const tr = await waitStableRect(page, '[data-t311="text"]', { center: true });
  expect(await fire(page), '[전제] 누르기 전 = 막힘 없음').toBe(false);
  await page.mouse.move(tr.cx, tr.cy); await page.mouse.down();
  const during = await fire(page);
  await page.mouse.up(); await raf(page);
  const after = await fire(page);
  expect({ during, after }, '#311 ★누름 중 막힘 true · 놓은 뒤 false').toEqual({ during: true, after: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});
