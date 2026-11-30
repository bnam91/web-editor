/* multisel-layer-shape-rows.dom.spec.js — 175행 LAYER-MULTISELECT-COUNT-WRONG-01(지디 261128 · 76 ✅ 미카사 22판 곁 «그룹 자식 셋 고름에 2개 선택됨»)
 * 레이어 패널 도형 줄의 ⌘/⇧ 클릭 = «도형»(shape-block)을 넣고 뺀다 — 맨클릭(selectShapeBlock)·캔버스 ⇧/⌘(bindBlock)과 같은 단위.
 * 옛(탐침 88fabf442): 보조키가 래퍼(frame-block)만 켜서 도형 다중 패널(_getSelectedFrameWrappers = .shape-block.selected)이 맨클릭한 하나만 셌다
 *   → 셋 골라도 패널 «Rectangle rA»(단일) · 미카사 판에선 «2개 선택됨»(하나 빠짐) 꼴.
 * 장면 = 섹션 › 프레임 R › 그룹 G(떠 있는 도형 셋) — 76 장면과 같은 꼴 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sG'; window.applyZoom?.(50);
    const OF = window.OverlayFloat;
    const ids = ['rA', 'rB', 'rC'];
    const shapes = ids.map((id) => { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle'); const b = [...sec.querySelectorAll('.shape-block')].find((x) => !before.has(x)); b.id = id; return b; });
    shapes.forEach((x, i) => { const p = OF.posElOf(x); OF.enterFloat(p); p.id = 'w' + ids[i]; p.style.left = (40 + i * 130) + 'px'; p.style.top = '40px'; p.dataset.offsetX = 40 + i * 130; p.dataset.offsetY = 40; });
    window.deselectAll(); shapes.forEach((x) => x.classList.add('selected')); window.groupSelectedBlocks();
    shapes[0].closest('[data-group="true"]').id = 'gG';
    window.deselectAll(); window.clearHistory?.();
  });
  await waitZoomSettled(page, 50);
  await page.evaluate(() => { window.buildLayerPanel(); document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed')); });
  await page.evaluate(() => {
    const all = [...document.querySelectorAll('#layer-panel-body *')];
    for (const id of ['wrA', 'wrB', 'wrC']) all.find((el) => el._dragTarget?.id === id && el.getAttribute('draggable') === 'true')?.setAttribute('data-lt', id);
  });
  return errs;
}
const state = (page) => page.evaluate(() => ({
  shapes: [...document.querySelectorAll('#sG .shape-block.selected')].map((x) => x.id).sort(),
  head: (document.querySelector('#panel-right .panel-body')?.innerText || '').split('\n').filter(Boolean)[0],
}));

for (const mod of ['Meta', 'Shift']) {
  test(`M1 레이어 도형 줄 맨클릭 + ${mod === 'Meta' ? '⌘' : '⇧'} 둘 = 도형 셋 골라짐 · 패널 «3개 선택됨» · 다시 누르면 빠짐(2개)`, async ({ page }) => {
    const errs = await scene(page);
    expect(await page.locator('#layer-panel-body [data-lt]').count(), '[전제] 도형 줄 셋').toBe(3);
    await page.locator('#layer-panel-body [data-lt="wrA"]').click({ position: { x: 30, y: 6 } }); await raf(page);
    expect((await state(page)).shapes, '[전제] 맨클릭 = 그 도형').toEqual(['rA']);
    for (const id of ['wrB', 'wrC']) { await page.locator(`#layer-panel-body [data-lt="${id}"]`).click({ modifiers: [mod], position: { x: 30, y: 6 } }); await raf(page); }
    await expect.poll(async () => (await state(page)).head, '★패널 = 셋을 센다').toBe('3개 선택됨');
    expect((await state(page)).shapes, '★도형 셋 다 골라짐').toEqual(['rA', 'rB', 'rC']);
    await page.locator('#layer-panel-body [data-lt="wrB"]').click({ modifiers: [mod], position: { x: 30, y: 6 } }); await raf(page);
    await expect.poll(async () => (await state(page)).head, '★다시 누르면 빠짐(⌘) · 기준 A 부터 줄이기(⇧)').toBe('2개 선택됨');
    // ★기대 바뀜(295 · 현빈 11505 레이어 = Figma 레이어 꼴): 레이어 ⇧ = 기준(맨클릭 A)부터 범위 → 다시 ⇧B = A~B 로 줄임 · ⌘ 는 옛 그대로 넣고 빼기
    expect((await state(page)).shapes).toEqual(mod === 'Meta' ? ['rA', 'rC'] : ['rA', 'rB']);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
