/* section-bottom-handle-p15-scan.dom.spec.js — P1.5 ㉠ «포인터 움직일 때마다 섹션 안 글자 블럭 전부를 잰다»
 * 관찰(인텔 trace · ds/grid-frame-mode 71a97a057 · S8): mousemove 89ms 작업 · section-bottom-handle.js:186 59ms · 강제 재계산 :192.
 *   pointermove(capture)가 사건마다 ① sbh-pass 쓰기 → ② 섹션 getBoundingClientRect(쓰기 뒤 읽기 = 강제) → ③ 섹션 안 .text-block·.sticker-block «전부» getBoundingClientRect.
 *   그런데 «비키기(sbh-out)» 판정은 띠(섹션 바닥) 근처에서만 쓸모가 있다.
 * 자:
 *   S1 섹션 가운데(바닥에서 멀리)에서 포인터를 10번 움직이면 글자 블럭 getBoundingClientRect = 0번(지금 = 블럭 수 × 10)
 *   S2 [음성] 바닥 띠 근처로 오면 여전히 판정한다 — 글자 바닥이 띠에 닿는 섹션에서 손잡이는 비킨다(sbh-out) · 기존 yield 시험이 자세히 잰다 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

test('S1·S2 가운데 움직임 = 글자 블럭 재기 0 · 바닥 근처 = 비키기 판정 그대로', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    window.addTextBlock('body', { content: '원본' });
    const tb0 = c.querySelector('.text-block'); const row0 = tb0.closest('.row') || tb0;
    const inner = c.querySelector('.section-inner');
    for (let i = 0; i < 200; i++) { const r = row0.cloneNode(true); r.removeAttribute('id'); r.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id')); r.classList.remove('selected'); r.querySelectorAll('.selected').forEach((e) => e.classList.remove('selected')); inner.appendChild(r); }
    window.rebindAll(); window.deselectAll(); window.applyZoom?.(40);
    window.__gbcr = 0; const g = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function () { if (window.__gbcrOn && this.classList && this.classList.contains('text-block')) window.__gbcr++; return g.call(this); };
  });
  await waitStableRect(page, '#canvas .section-block');
  const sec = await page.evaluate(() => { const r = document.querySelector('#canvas .section-block').getBoundingClientRect(); return { x: r.left + r.width / 2, top: Math.max(r.top, 0), bottom: Math.min(r.bottom, innerHeight) }; });
  const midY = Math.round(sec.top + 60);
  await page.mouse.move(sec.x, midY);
  await page.evaluate(() => { window.__gbcr = 0; window.__gbcrOn = true; });
  for (let i = 1; i <= 10; i++) await page.mouse.move(sec.x + i * 3, midY + i);
  const mid = await page.evaluate(() => { window.__gbcrOn = false; return window.__gbcr; });
  console.log('[P15-S] text-block getBCR on 10 mid moves = ' + mid);
  expect(mid, 'S1 바닥에서 먼 움직임 = 글자 블럭 재기 0').toBe(0);
  // S2 — 바닥 띠 근처: 마지막 글자 블럭 바닥이 섹션 바닥에 붙어 있으면 손잡이가 비킨다
  const s2 = await page.evaluate(() => { const s = document.querySelector('#canvas .section-block'); const last = [...s.querySelectorAll('.text-block')].pop(); last.scrollIntoView({ block: 'center' }); return true; });
  expect(s2).toBe(true);
  await page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
  const near = await page.evaluate(() => { const s = document.querySelector('#canvas .section-block'); const r = s.getBoundingClientRect(); const pad = parseFloat(getComputedStyle(s.querySelector('.section-inner')).paddingBottom) || 0; return { x: r.left + r.width / 2, y: r.bottom - 3, reach: [...s.querySelectorAll('.text-block')].pop().getBoundingClientRect().bottom > r.bottom - 10 * (r.width / (s.offsetWidth || 1)), pad }; });
  await page.mouse.move(near.x, near.y - 20); await page.mouse.move(near.x, near.y);
  const out = await page.evaluate(() => document.querySelector('#canvas .section-block > .section-bottom-handle')?.classList.contains('sbh-out'));
  expect(out, `S2 바닥 근처 판정 그대로(글자 닿음=${near.reach} → sbh-out 같은 값)`).toBe(near.reach);
  expect(errs).toEqual([]);
});
