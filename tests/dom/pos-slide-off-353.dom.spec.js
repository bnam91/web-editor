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

for (const [name, make, sel] of [['comparison', 'window.addComparisonBlock()', '.comparison-block'], ['grid', 'window.addGridBlock()', '.grid-block']]) {
  test(`353 S1 ${name} — 막힌 슬라이드 단추 = 공용 막힘 꼴(흐림 · cursor default)`, async ({ page }) => {
    const errs = await scene(page, make, sel);
    const r = await look(page);
    expect(r, '[전제] Position 머리 슬라이드 단추').not.toBeNull();
    expect(r.disabled, `[전제] 막힘 ${r.id}`).toBe(true);
    expect(r.tok, '[전제] 토큰 있음').not.toBe('');
    expect(Number(r.opacity), '★흐림 = 토큰 값').toBeCloseTo(Number(r.tok), 3);
    expect(r.cursor, '★cursor default').toBe('default');
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('353 S2 도형 사각형 — 켜진 슬라이드 단추 = 그대로(opacity 1)', async ({ page }) => {
  const errs = await scene(page, "window.addShapeBlock('rectangle')", '.shape-block');
  const r = await look(page);
  expect(r?.disabled, '[전제] 켜짐').toBe(false);
  expect(r.opacity).toBe('1');
  expect(errs, errs.join(' | ')).toEqual([]);
});
