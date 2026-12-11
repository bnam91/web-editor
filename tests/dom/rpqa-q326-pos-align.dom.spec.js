/* rpqa-q326-pos-align.dom.spec.js — 0.9.14_t1 326 POSITION-ALIGN-6-CONSISTENT-01 (현빈 11577 · 탑 t1 ③)
 *   Position 절 정렬 단추 — 흐름 안 = 가로 셋(에셋처럼 3 · 공통 부품 flowAlignDisabledHTML · disabled + 까닭) → IAL 켜면 여섯(부모 기준 · 씀).
 *   텍스트는 흐름 정렬 키가 없어 셋은 disabled(새 저장 키 0) · 에셋 = 제 흐름 3칸(살아 있음) 그대로.
 *   ★빨강 기대(바탕 f4c02dff5): A1(흐름 텍스트 = 여섯 disabled). A2 = 지킴(에셋 3 → 6 · 바탕도 초록). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sec1" style="position:relative;height:420px"><div class="section-hitzone"></div><div class="section-inner" id="inner1"></div></div>');
    window.rebindAll?.();
  });
  return errs;
}
/* ★지디 V 리뷰 덧(REVIEW-FIXQ-V-f4 · 셈만으로는 축 뒤집힘이 초록) — 어느 셋: 가로(l·c·r) = 씀 · 세로(t·m·b) = 흐림(QA-REQ-34b:36 세로 쌓기 부모) */
const axisOf = (page) => page.evaluate(() => { const b = [...document.querySelectorAll('#panel-right [data-float-align]')]; const k = (f) => b.filter(f).map((x) => x.dataset.floatAlign).sort(); return { live: k((x) => !x.disabled), dim: k((x) => x.disabled) }; });
const AX_H = { live: ['c', 'l', 'r'], dim: ['b', 'm', 't'] };
const align = (page) => page.evaluate(() => {
  const sec = document.querySelector('#panel-right .prop-section[data-sec="position"]');
  const fl = [...(sec?.querySelectorAll('[data-float-align]') || [])];
  return { n: fl.length, dis: fl.filter((b) => b.disabled).length, own: sec?.querySelectorAll('#asset-align-group [data-align]').length || 0 };   // own = 옛 에셋 제 단추(data-align) 수
});

test('A1 흐름 텍스트 = 정렬 가로 셋(326 덧: 씀) → IAL 켜면 여섯(씀)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => {
    document.getElementById('sec1').classList.add('selected');
    window.addTextBlock('body'); const tb = [...document.querySelectorAll('.frame-block[data-text-frame] .text-block')].pop();
    window.deselectAll?.(); window.selectBlock?.(tb.id || tb.closest('.frame-block').id); window.showTextProperties(tb);
  });
  await page.waitForSelector('#txt-overlay-toggle');
  expect(await align(page), '흐름 = 가로 셋 · 꽉 참이어도 씀').toEqual({ n: 3, dis: 0, own: 0 });   /* ★기대 바뀜(C7 ③ · 탑 줄 거리 ①②③ · 현빈 13121·13264·13320 · pos db2e0a850) «흐름 안 정렬 가로 3 · disabled 0» · pos 꽉 참 = 산 단추 */   // ★기대 바뀜(326-r4 ② A6-1 — 새 글 프레임 width:100% = 잰 폭 꽉 참 → 막힘 + 까닭 · 폭 줄인 글 = 산 단추는 q326b·q326f W1) · ★기대 바뀜(326 덧 — 옛 disabled)
  await page.locator('#txt-overlay-toggle').click();
  await expect.poll(() => align(page), 'IAL 켬 = 여섯 · 씀').toEqual({ n: 6, dis: 0, own: 0 });
  expect(errs).toEqual([]);
});

test('A2 [지킴] 에셋 — 흐름 = 제 3칸(살아 있음 · 공통 셋 없음) → IAL 켜면 여섯', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => {
    document.getElementById('sec1').classList.add('selected');
    window.addAssetBlock(); const ab = [...document.querySelectorAll('#sec1 .asset-block')].pop(); ab.id = 'aQ';
    window.selectBlock('aQ'); document.activeElement?.blur?.();
  });
  await page.waitForSelector('#asset-float-toggle');
  expect(await align(page), '★에셋 흐름 = 공용 여섯(가로 셋 씀 · 세로 셋 흐림) · 제 단추 0').toEqual({ n: 6, dis: 3, own: 0 });   /* ★기대 바뀜(FIX-QUEUE ⓐ·V · ③ b8d87dd3c S0-5 에셋) — 현빈 13121 P2 «정렬 6 기본 활성»(STD-VS-APP-13684.md:44 · 상태 14~62) · QA-REQ-34b §A(13547·13121 P2·S0-5) «세로 쌓기 부모 = 가로 셋 산 · 세로 셋 흐림+까닭» */   /* ★기대 바뀜(C7 ③ · 13320 · pos): 에셋 제 3칸 → 공용 flow-live(#asset-align-group) */
  expect(await axisOf(page), '★에셋 어느 셋 — 가로 씀 · 세로 흐림').toEqual(AX_H);
  await page.locator('#asset-float-toggle').click();
  await expect.poll(() => align(page)).toEqual({ n: 6, dis: 0, own: 0 });
  expect(errs).toEqual([]);
});
