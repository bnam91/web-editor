/* rpqa-q320-annot-select-single.dom.spec.js — 0.9.14 320 ANNOT-SELECT-KEEPS-PREV-SELECTED-01 (탑 queue13 4b · 사람 QA B3-annot-0)
 *   주석 라벨을 «진짜 클릭»(page.mouse)해 고르면 앞 블럭(그래프)의 .selected·레이어 줄 강조가 풀려야 한다 — 다른 블럭처럼 하나만(⇧ 없을 때).
 *   ★빨강 기대(바탕 70a80d379): S1(그래프 .selected·레이어 active 남음). S2 = 지킴(⇧ 면 앞 선택 둠 — 바탕도 초록). */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    window.addGraphBlock();
    const g = sec.querySelector('.graph-block'); g.id = 'rG';
    const a = window.makeAnnotationBlock({ points: [[20, 20], [160, 90]], text: 'M' }); a.id = 'rN'; sec.appendChild(a);
    window.bindAnnotationSelect?.(a);
    window.buildLayerPanel?.();
    window.selectBlock('rG'); document.activeElement?.blur?.();
  });
  await expect.poll(() => page.evaluate(() => document.getElementById('rG').classList.contains('selected')), '[전제] 그래프 고름').toBe(true);
  return errs;
}
const st = (page) => page.evaluate(() => ({
  graph: document.getElementById('rG').classList.contains('selected'),
  graphRow: !!document.getElementById('rG')._layerItem?.classList.contains('active'),
  annot: document.getElementById('rN').classList.contains('selected'),
  panel: !!document.getElementById('annot-fill-remove'),
}));
async function clickLabel(page, mods = []) {
  const l = page.locator('#rN .annot-label'); await l.scrollIntoViewIfNeeded();
  const b = await waitStableRect(page, '#rN .annot-label');
  for (const m of mods) await page.keyboard.down(m);
  await page.mouse.click(b.cx, b.cy);
  for (const m of mods) await page.keyboard.up(m);
}

test('S1 주석 라벨 진짜 클릭 = 주석 하나만 고름 · 그래프 .selected·레이어 강조 풀림', async ({ page }) => {
  const errs = await scene(page);
  await clickLabel(page);
  await expect.poll(() => st(page)).toEqual({ graph: false, graphRow: false, annot: true, panel: true });
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .selected:not(.section-block)').length), '캔버스 고름 = 하나').toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S2 [지킴] ⇧ 클릭 = 앞 선택 둠', async ({ page }) => {
  const errs = await scene(page);
  await clickLabel(page, ['Shift']);
  await expect.poll(() => page.evaluate(() => [document.getElementById('rG').classList.contains('selected'), document.getElementById('rN').classList.contains('selected')])).toEqual([true, true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
