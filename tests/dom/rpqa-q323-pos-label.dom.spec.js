/* rpqa-q323-pos-label.dom.spec.js — 0.9.14_t1 323 POSITION-XY-LABEL-RENAME-01 (현빈 11577 · 탑 t1 ①)
 *   Position 절 X/Y 줄 윗라벨 «X / Y» → «Position»(공용 부품 overlay-float floatPositionRowHTML · 흐름 안 _flowXYHTML 둘 다) · 표식 data-pos-xy = 게이트 «라벨=제목» 예외 이 줄 하나.
 *   ★빨강 기대(바탕 f4c02dff5): P1 둘(흐름 텍스트 · 떠 있는 에셋 — 라벨 «X / Y»). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { openPos } = require('./_root-harness.js');   // ★366 P — 접기 단추 누름(사람처럼)

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    try { localStorage.removeItem('goditor.rotSlideMode'); } catch (_) {}
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sec1" style="position:relative;height:420px"><div class="section-hitzone"></div><div class="section-inner" id="inner1"></div></div>');
    window.rebindAll?.();
  });
  return errs;
}
/* ★기대 바뀜(dstd 표준 절 켬 85aabc7a7): X/Y 줄 = 표준 Position 줄(rid position · label top @lbl-position · section-position@main) · 윗라벨 = 그 줄 .toplab · «X / Y» 0 그대로 */
const xy = (page, id) => page.evaluate((id) => {
  const sec = document.querySelector('#panel-right .prop-section[data-sec="position"]');
  const ls = [...(sec?.querySelectorAll('.prop-field-label, .toplab') || [])];
  const row = document.getElementById(id)?.closest('.lrow[data-rid="position"]');
  return { pos: row ? [...row.querySelectorAll(':scope > .look > .toplab')].map((l) => l.textContent.trim()) : [], old: ls.some((l) => l.textContent.trim() === 'X / Y') };
}, id);

test('P1 흐름 텍스트 — X/Y 줄 윗라벨 = «Position»(표식) · «X / Y» 0', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => {
    document.getElementById('sec1').classList.add('selected');
    window.addTextBlock('body'); const tb = [...document.querySelectorAll('.frame-block[data-text-frame] .text-block')].pop();
    window.deselectAll?.(); window.showTextProperties(tb);
  });
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await page.waitForSelector('#txt-x-number');
  expect(await xy(page, 'txt-x-number')).toEqual({ pos: ['Position'], old: false });
  expect(errs).toEqual([]);
});

test('P2 떠 있는 에셋 — X/Y 줄 윗라벨 = «Position»(표식) · «X / Y» 0', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => {
    document.getElementById('sec1').classList.add('selected');
    window.addAssetBlock(); const ab = [...document.querySelectorAll('#sec1 .asset-block')].pop(); ab.id = 'aQ';
    window.selectBlock('aQ'); document.activeElement?.blur?.();
  });
  await page.locator('#asset-float-toggle').click();
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await page.waitForSelector('#asset-x-number:not([disabled])');
  expect(await xy(page, 'asset-x-number')).toEqual({ pos: ['Position'], old: false });
  expect(errs).toEqual([]);
});
