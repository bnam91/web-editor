/* frame-grid-p15-mouseenter-recalc.dom.spec.js — P1.5 ⑶ «지나감 판정이 조상마다 강제 재계산»(관찰: 인텔 95341c4e4 · S8 mouseenter host 1×43.8 + cell 2×41.7ms ·
 *   paint block-drag.js:3434 강제 3회 · 요소 12k). 프레임 mouseenter 는 «읽기(getComputedStyle) → 쓰기(class · 레이어 항목 배경)»를 사건마다 해서
 *   한 작업 안 다음 프레임의 읽기가 스타일을 다시 잰다.
 * 자:
 *   M1 한 작업 안에 호스트·칸 둘에 mouseenter(포인터가 칸으로 들어올 때 브라우저가 하는 꼴) → 그 작업 동안 스타일 재계산 ≤ 1
 *   M2 [음성] 판정 결과는 그대로 — 다음 프레임에 투명 칸 = frame-see-through · 색 칸 = 아님 · 레이어 항목 배경 = 지나감 색
 * 세는 법: CDP Performance.getMetrics RecalcStyleCount 차(그 evaluate 한 번 = 한 작업). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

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
  /* 차림 고침(수지 판20 · 대성): 혼자 ×20 = 20/20(머리·판14 둘 다) · 한 판 안 앞 spec 뒤에서만 빨강 = 앞 자국(글꼴·애니메이션·늦은 레이아웃) 샘 → 재기 전 가라앉힘
     = rAF 둘 + document.fonts.ready + 문서 애니메이션 다 끝남 + rAF 둘 · 그 뒤 버림 측정 한 번(빈 작업의 재계산 수 = 버림) · 판정 ≤1 그대로 · 고정 시간 기다림 0 */
  await page.evaluate(async () => {
    const raf2 = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await raf2(); await document.fonts.ready;
    await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null)));
    await raf2();
  });
  { const t0 = await recalc(); await page.evaluate(() => { document.body.offsetWidth; }); const t1 = await recalc(); console.log('[P15-M] 버림 측정(빈 작업) = ' + (t1 - t0)); }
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
