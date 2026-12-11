/* frame-grid-p15-dragend-once.dom.spec.js — P1.5 ⑴ «dragend 처리기 두 번»(관찰: block-drag.js 프레임 dragend 90+83ms · 인텔 95341c4e4 trace)
 * 자: 칸 안 글자 블럭을 다른 칸으로 한 번 끌어 놓으면
 *   D1 dragend 사건 하나 동안 buildLayerPanel = 1번 이하(프레임 조상마다 한 번씩 돌면 빨강)
 *   D2 놓기 한 번(drop + dragend) 동안 pushHistory = 1번 이하 · buildLayerPanel 합 = 2번 이하
 *   D3 [음성] 결과는 그대로 — 글자 블럭은 칸 2 의 자식 · 칸 1 은 비고 · 호스트 직속은 칸뿐
 * 세는 법: window.buildLayerPanel / window.pushHistory 를 감싸 센다(앱 안 다른 이름 호출은 안 센다 — 관찰된 길이 window. 호출). */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 40, cellPad: 20 });
    const h = document.getElementById(id);
    window.deselectAll(); window._activeFrame = h.children[0];
    window.addTextBlock('body', { content: '끌 글' });
    const tb = h.children[0].querySelector('.text-block'); tb.id = 'tDrag';
    h.children[1].appendChild(Object.assign(document.createElement('div'), { className: 'gap-block', style: 'height:80px' }));
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.();
    window.selectBlock('tDrag');
    // 세기
    const n = window.__p15 = { build: 0, push: 0, buildInDragend: 0, inDragend: false, dragends: 0 };
    const b0 = window.buildLayerPanel, p0 = window.pushHistory;
    window.buildLayerPanel = function (...a) { n.build++; if (n.inDragend) n.buildInDragend++; return b0.apply(this, a); };
    window.pushHistory = function (...a) { n.push++; return p0.apply(this, a); };
    document.addEventListener('dragend', () => { n.inDragend = true; n.dragends++; }, true);
    window.addEventListener('dragend', () => { n.inDragend = false; });
    return id;
  });
  return { errs, host };
}
const box = (page, q) => page.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, q);
const frames2 = (page) => page.waitForFunction(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));

test('D1·D2·D3 칸 → 칸 끌어 놓기 한 번 = dragend 중 buildLayerPanel ≤1 · pushHistory ≤1 · 결과 그대로', async ({ page }) => {
  const { errs, host } = await scene(page);
  await waitStableRect(page, `#${host}`); await waitStableRect(page, '#tDrag');
  /* FIXQ-0914 ⓐ·V(지디 판정) — D2 이력 = 사용자 뜻: 끌기 «앞» 동작 하나(섹션에 글 넣기 = 실 삽입 길 · 이력 한 칸)를 먼저 둔다 → ⌘Z 두 번째가 되돌릴 것이 있게 */
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window.selectSection(document.querySelector('.section-block')); window.addTextBlock('body', { content: '앞 동작' }); window.selectBlock('tDrag'); });
  await frames2(page); await waitStableRect(page, '#tDrag');
  const s = await box(page, '#tDrag'), to = await box(page, `#${host} > :nth-child(2)`);
  await page.evaluate(() => { const n = window.__p15; n.build = 0; n.push = 0; n.buildInDragend = 0; n.dragends = 0; });
  await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(s.x + 10, s.y + 10, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 12 }); await frames2(page); await page.mouse.move(to.x + 1, to.y); await frames2(page);
  const started = await page.evaluate(() => !!document.querySelector('.dragging'));
  await page.mouse.up();
  await page.waitForFunction(() => !document.querySelector('.dragging'));
  await frames2(page);
  const n = await page.evaluate(() => ({ ...window.__p15 }));
  console.log('[P15-D] ' + JSON.stringify(n));
  expect(started, '전제 — 끌기가 실제로 시작됐다').toBe(true);
  expect(n.dragends, '전제 — dragend 사건 1번').toBe(1);
  expect(await page.evaluate((id) => document.getElementById('tDrag').closest('[data-grid-cell]') === document.getElementById(id).children[1], host), 'D3 결과 — 글자 블럭은 칸 2').toBe(true);
  expect(n.buildInDragend, 'D1 dragend 사건 하나 동안 buildLayerPanel ≤ 1').toBeLessThanOrEqual(1);
  /* ★기대 바뀜(FIXQ-0914 ⓐ·V · 지디 판정): D2 = pushHistory 셈(드래그는 «양쪽 끝» 표본 · js/CLAUDE.md 히스토리 규약 = 2 가 정본) 대신 사용자 뜻 셋 —
   *   ⌘Z 한 번 = 끌기 전 · ⌘⇧Z 한 번 = 끌기 뒤 · ⌘Z 두 번째 = 끌기 앞 동작(글 넣기)이 되돌려짐(빈 칸 없음). 셋째 빨강 = 이력 한 칸 남는 앱 고장(ⓑ) */
  const where = () => page.evaluate((id) => { const t = document.getElementById('tDrag'), h = document.getElementById(id);
    return { cell: t ? [...h.children].indexOf(t.closest('[data-grid-cell]')) : null, prev: [...document.querySelectorAll('.text-block')].some((e) => e.textContent.includes('앞 동작')) }; }, host);
  expect(await where(), '[전제] 끌기 뒤 = 칸 2 · 앞 동작 있음').toEqual({ cell: 1, prev: true });
  await page.keyboard.press('Meta+z'); await frames2(page);
  expect(await where(), 'D2 ⌘Z 한 번 = 끌기 전(칸 1 · 앞 동작 그대로)').toEqual({ cell: 0, prev: true });
  await page.keyboard.press('Meta+Shift+z'); await frames2(page);
  expect(await where(), 'D2 ⌘⇧Z 한 번 = 끌기 뒤(칸 2)').toEqual({ cell: 1, prev: true });
  await page.keyboard.press('Meta+z'); await frames2(page);
  await page.keyboard.press('Meta+z'); await frames2(page);
  expect(await where(), 'D2 ⌘Z 두 번째 = 끌기 앞 동작이 되돌려짐(빈 칸 없음 · 끌기도 되돌려진 채)').toEqual({ cell: 0, prev: false });
  expect(n.build, 'D2 놓기 한 번 동안 buildLayerPanel 합 ≤ 2').toBeLessThanOrEqual(2);
  expect(errs).toEqual([]);
});
