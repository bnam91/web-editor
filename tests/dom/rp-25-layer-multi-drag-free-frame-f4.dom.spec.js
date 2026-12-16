/* rp-25-layer-multi-drag-free-frame-f4 — 갈래 F #25 LAYER-MULTI-DRAG-INTO-FREE-FRAME-01 빨(탑 261217 · 원문 대성 list --full «레이어 패널에서 여럿(⌘·⇧ 고름)을 끌어 «자유 프레임» 줄 사이에 놓으면 프레임 안 사이 선 대신 프레임 아래…» · 앱 0 · 바탕 train aece5f46a)
 *   점(LANE-GH-PREP): js/panels/layer-panel-items.js:899 _layerIntoSrc — layerMultiDragTargets > 1 이면 null(받기 거절) → 바깥 처리기로 빠짐
 *   장면 = free-frame-ordered-drop(300) 그대로 + 밖 흐름 글 둘 TF·TG · 손 = locator.dragTo(300 spec 실측: 잡고 끄는 손은 drop 안 쏨)
 *   R1 [빨] 레이어 줄 TF 누름 + TG ⌘누름(둘 고름) → TF 줄을 자유 프레임 P 의 B 줄 위 띠로 끌어 놓기 = TF·TG 둘 다 P 자식
 *   RC [대조] TF 하나만 고른 채 같은 놓기 = TF 가 P 자식(300 O4 꼴 · 지금 초) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function setup(page) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const kid = (id, x, y, bg) => `<div class="frame-block" id="${id}" data-offset-x="${x}" data-offset-y="${y}" style="position:absolute;left:${x}px;top:${y}px;width:200px;height:150px;background:${bg}"></div>`;
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sA" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="inA">
      <div class="gap-block" id="g0" data-type="gap" style="height:40px"></div>
      <div class="frame-block" id="P" data-free-layout="true" style="width:860px;height:320px;position:relative;background:#eee">${kid('A', 20, 20, '#0a0')}${kid('B', 120, 80, '#c00')}${kid('C', 220, 40, '#00c')}</div>
      <div class="gap-block" id="gEnd" data-type="gap" style="height:40px"></div></div></div>`);
    const sec = document.getElementById('sA');
    for (const [id, txt] of [['TF', '옮길 글 하나'], ['TG', '옮길 글 둘']]) { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.addTextBlock('body', { content: txt }); const tb = [...sec.querySelectorAll('.text-block')].pop(); tb.closest('.frame-block[data-text-frame]').id = id; }
    window.applyPageSettings(); window.rebindAll(); window.deselectAll(); window.buildLayerPanel(); window.clearHistory?.();
    document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed'));
  });
  await mark(page);
  return errs;
}
const mark = (page) => page.evaluate(() => {
  const all = [...document.querySelectorAll('#layer-panel-body *')];
  const rowOf = (id) => all.find((el) => el._dragTarget?.id === id && el.getAttribute('draggable') === 'true') || all.find((el) => el._dragTarget?.id === id);
  document.querySelectorAll('[data-lt]').forEach((e) => e.removeAttribute('data-lt'));
  for (const id of ['A', 'B', 'C', 'TF', 'TG']) rowOf(id)?.setAttribute('data-lt', 'row-' + id);
});
const L = (k) => `#layer-panel-body [data-lt="${k}"]`;
const parents = (page) => page.evaluate(() => ({ TF: document.getElementById('TF')?.parentElement?.id || document.getElementById('TF')?.parentElement?.className?.split(' ')[0], TG: document.getElementById('TG')?.parentElement?.id || document.getElementById('TG')?.parentElement?.className?.split(' ')[0] }));
test('R1 [빨] #25 레이어 여럿(TF·TG) 고름 → 자유 프레임 P 의 B 줄 위 띠로 끌어 놓기 = 둘 다 P 자식', async ({ page }) => {
  const errs = await setup(page);
  await page.locator(L('row-TF')).click(); await raf(page);
  await page.keyboard.down('Meta'); await page.locator(L('row-TG')).click(); await page.keyboard.up('Meta'); await raf(page); await mark(page);
  const sel = await page.evaluate(() => ['TF', 'TG'].filter((i) => document.getElementById(i).classList.contains('selected') || document.getElementById(i).querySelector('.selected')));
  expect(sel, '[전제] 레이어 ⌘누름으로 TF·TG 둘 고름').toEqual(['TF', 'TG']);
  expect(await parents(page), '[전제] 처음 TF·TG = P 밖').not.toEqual({ TF: 'P', TG: 'P' });
  await page.locator(L('row-TF')).dragTo(page.locator(L('row-B')), { targetPosition: { x: 30, y: 2 } }); await raf(page);
  expect(await parents(page), '#25 여럿 끌어 자유 프레임 줄 사이 = 둘 다 P 안').toEqual({ TF: 'P', TG: 'P' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('RC [대조] TF 하나만 같은 놓기 = TF 가 P 자식(300 O4 꼴)', async ({ page }) => {
  const errs = await setup(page);
  await page.locator(L('row-TF')).dragTo(page.locator(L('row-B')), { targetPosition: { x: 30, y: 2 } }); await raf(page);
  expect((await parents(page)).TF, '[대조] 하나 끌기 = P 안').toBe('P');
  expect(errs, errs.join(' | ')).toEqual([]);
});
