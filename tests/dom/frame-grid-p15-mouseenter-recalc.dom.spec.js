/* frame-grid-p15-mouseenter-recalc.dom.spec.js — P1.5 ⑶ «지나감 판정이 조상마다 강제 재계산»(관찰: 인텔 95341c4e4 · S8 mouseenter host 1×43.8 + cell 2×41.7ms ·
 *   paint block-drag.js:3434 강제 3회 · 요소 12k). 프레임 mouseenter 는 «읽기(getComputedStyle) → 쓰기(class · 레이어 항목 배경)»를 사건마다 해서
 *   한 작업 안 다음 프레임의 읽기가 스타일을 다시 잰다.
 * 자:
 *   M1 한 작업 안에 호스트·칸 둘에 mouseenter(포인터가 칸으로 들어올 때 브라우저가 하는 꼴) → 그 작업 동안 스타일 재계산 ≤ 1
 *   M2 [음성] 판정 결과는 그대로 — 다음 프레임에 투명 칸 = frame-see-through · 색 칸 = 아님 · 레이어 항목 배경 = 지나감 색
 * 세는 법: CDP Performance.getMetrics RecalcStyleCount 차(그 evaluate 한 번 = 한 작업). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

test('M1·M2 호스트·칸 mouseenter 한 작업 = 재계산 ≤1 · 판정 그대로', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows: 1, colGap: 16, cellPad: 12 });
    const h = document.getElementById(id);
    for (const k of h.children) for (let i = 0; i < 40; i++) k.appendChild(Object.assign(document.createElement('div'), { className: 'gap-block', style: 'height:6px' }));
    h.children[1].style.backgroundColor = 'rgb(255, 0, 0)';   // 색 칸(음성)
    window.buildLayerPanel?.(); window.deselectAll();
    h._layerGroup?.querySelector(':scope > .layer-row-header .layer-chevron')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));   // ⑵-b — 칸 줄은 호스트를 펼쳐야 생긴다
    return id;
  });
  const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable');
  const recalc = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'RecalcStyleCount').value;
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const before = await recalc();
  await page.evaluate((id) => {
    const h = document.getElementById(id); const enter = (el) => el.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
    document.body.offsetWidth;   // 시작 = 깨끗한 스타일
    enter(h); enter(h.children[0]); enter(h.children[1]);
  }, id);
  const during = (await recalc()) - before;
  console.log('[P15-M] recalc during task = ' + during);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const res = await page.evaluate((id) => { const h = document.getElementById(id); return { k0: h.children[0].classList.contains('frame-see-through'), k1: h.children[1].classList.contains('frame-see-through'), li: h.children[0]._layerItem ? h.children[0]._layerItem.style.background : 'none' }; }, id);
  expect(during, 'M1 한 작업 동안 스타일 재계산 ≤ 1').toBeLessThanOrEqual(1);
  expect(res.k0, 'M2 투명 칸 = 지나감 표식').toBe(true);
  expect(res.k1, 'M2 [음성] 빨간 칸 = 표식 없음').toBe(false);
  expect(res.li, 'M2 레이어 항목 = 지나감 배경').toBe('var(--ui-bg-card)');
  expect(errs).toEqual([]);
});
