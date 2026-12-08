/* rpqa-q334-asset-pos-spacing.dom.spec.js — 0.9.14_t2 334 POSITION-ASSET-LABEL-SPACING-01 (현빈 11585 · 탑 t2 · 326 가지)
 *   에셋 Position 절(흐름 안) 정렬 줄 = 다른 블럭(공통 부품 floatAlignRowHTML) 꼴 — 줄 높이·줄 아래 틈(다음 «Position» 라벨까지)·단추 폭이 텍스트와 같다.
 *   ★빨강 기대(바탕 b3f54fe40 = c0f50032e 받은 판): B1(틈·폭 다름 — 에셋 무리가 .prop-row 밖). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { openPos } = require('./_root-harness.js');   // ★366 P — 접기 단추 누름(사람처럼)

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sec1" style="position:relative;height:420px"><div class="section-hitzone"></div><div class="section-inner" id="inner1"></div></div>');
    window.rebindAll?.(); document.getElementById('sec1').classList.add('selected');
  });
  return errs;
}
const geo = (page, btnSel) => page.evaluate((btnSel) => {
  const sec = document.querySelector('#panel-right .prop-section[data-sec="position"]');
  const btns = [...sec.querySelectorAll(btnSel)];
  const row = btns[0].closest('.prop-row');
  const next = [...sec.querySelectorAll('.prop-field-label')].find((l) => l.compareDocumentPosition(btns[0]) & Node.DOCUMENT_POSITION_PRECEDING);
  const r = (row || btns[0]).getBoundingClientRect(), n = next.getBoundingClientRect(), b = btns[0].getBoundingClientRect();
  return { inRow: !!row, gap: Math.round(n.top - r.bottom), h: Math.round(r.height), w: Math.round(b.width) };
}, btnSel);

test('B1 에셋 흐름 정렬 줄 = 텍스트 흐름 정렬 줄과 같은 꼴(줄 안 · 틈 · 높이 · 단추 폭)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.addTextBlock('body'); const tb = [...document.querySelectorAll('.frame-block[data-text-frame] .text-block')].pop(); window.deselectAll?.(); window.showTextProperties(tb); });
  await page.waitForSelector('#txt-overlay-toggle');
  await openPos(page);   // ★기대 바뀜(366 P) — 텍스트 쪽 잣대도 연 Position 으로 잼(51d1f1179 는 에셋 쪽만 폈음 → 텍스트 gap·h 0) · 단언 그대로
  const t = await geo(page, '[data-float-align]');
  await page.evaluate(() => { window.deselectAll?.(); document.getElementById('sec1').classList.add('selected'); window.addAssetBlock(); const ab = [...document.querySelectorAll('#sec1 .asset-block')].pop(); ab.id = 'aQ'; window.selectBlock('aQ'); });
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await page.waitForSelector('#asset-align-group');
  const a = await geo(page, '#asset-align-group [data-float-align]');   // ★기대 바뀜(C7 ③ · 13320 · pos): 에셋 정렬 = 공용 Position 정렬(data-float-align) · #asset-align-group id 그대로
  expect(t.inRow, '[전제] 텍스트 = 공통 줄').toBe(true);
  expect(a).toEqual(t);
  expect(errs).toEqual([]);
});
