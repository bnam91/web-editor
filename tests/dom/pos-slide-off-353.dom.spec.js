/* pos-slide-off-353.dom.spec.js — 353 POSITION-HEAD-SLIDE-BTN-DISABLED-DIM-01(탑 261202): Position 머리 막힌 슬라이드 단추(rotCan false · positionHeadToolsHTML)가 켜진 단추와 똑같이 보였다
 *   기대 = 332 와 같은 공용 막힘 꼴(editor-props.css «.prop-chain-btn[aria-disabled="true"]» 줄 — opacity var(--ui-disabled-opacity) · cursor default) · 켜진 슬라이드 단추는 그대로
 *   잣대 = 그 단추의 토큰 실제 값과 견줌(숫자 박지 않음)
 * 빨강 기대: 바닥 8cfe79c9c = S1(비교·그리드) 빨강 · S2 초록(켜진 단추 지킴). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, make, sel) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, sel }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)(make);
    const b = [...sec.querySelectorAll(sel)].pop(); b.id = 'ps353';
    window.deselectAll(); window.selectBlock(b.id);
  }, { make, sel });
  return errs;
}
const look = (page) => page.evaluate(() => {
  const b = document.querySelector('#panel-right .prop-section[data-sec="position"] .prop-sec-head button.ui-pos-slide');
  if (!b) return null;
  const cs = getComputedStyle(b);
  return { id: b.id, disabled: b.disabled, opacity: cs.opacity, cursor: cs.cursor, tok: cs.getPropertyValue('--ui-disabled-opacity').trim() };
});

/* ★기대 바뀜(C7 ③ · 탑 줄 거리 ① 슬라이드 단추·슬라이더 줄 0(전 블럭) · ③ 흐름 X/Y 활성 · 값 = 흐름 자리(글 = 0) · 현빈 13121·13264·13320 · pos db2e0a850) — 슬라이드 단추 자체 걷힘 → 옛 «막힘 꼴(흐림·cursor)»·«켜짐 opacity 1» 단언 뜻 걷힘 → 머리에 슬라이드 단추 0 단언으로 */
for (const [name, make, sel] of [['comparison', 'window.addComparisonBlock()', '.comparison-block'], ['grid', 'window.addGridBlock()', '.grid-block'], ['도형 사각형', "window.addShapeBlock('rectangle')", '.shape-block']]) {
  test(`353 S1 ${name} — Position 머리 슬라이드 단추 0`, async ({ page }) => {
    const errs = await scene(page, make, sel);
    await page.locator('#panel-right .prop-section[data-sec="position"]').first().waitFor({ state: 'attached' });
    expect(await look(page), '★슬라이드 단추 0(①)').toBeNull();
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
