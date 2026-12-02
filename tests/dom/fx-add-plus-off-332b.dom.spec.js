/* fx-add-plus-off-332b.dom.spec.js — 332 덧(미카사 58판 🟥 · 탑 261202): 막힌 ＋(붙일 효과 없음 · fxAddOffHTML)이 켜진 ＋ 와 똑같이 보였다(opacity 1 · cursor pointer)
 *   기대 = 공용 막힘 꼴 그대로(editor-props.css «.prop-chain-btn[aria-disabled="true"]» 줄 — opacity var(--ui-disabled-opacity) · cursor default) · 켜진 ＋ 는 그대로(1 · pointer)
 *   잣대 = 같은 패널 안 토큰 값(--ui-disabled-opacity 실제 값)과 견줌(숫자 박지 않음)
 * 빨강 기대: 바닥 02a14a467 = O1(줌·그래프·cert) 빨강 · O2 초록(켜진 ＋ 지킴). */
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
    const b = [...sec.querySelectorAll(sel)].pop(); b.id = 'fx332O';
    window.deselectAll(); window.selectBlock(b.id);
  }, { make, sel });
  return errs;
}
const look = (page) => page.evaluate(() => {
  const b = document.querySelector('#panel-right .prop-section[data-sec="effects"] .prop-sec-head button.prop-fx-add-btn');
  if (!b) return null;
  const cs = getComputedStyle(b), tok = getComputedStyle(b).getPropertyValue('--ui-disabled-opacity').trim();
  return { disabled: b.disabled, opacity: cs.opacity, cursor: cs.cursor, tok };
});

for (const [name, make, sel] of [['zoom', 'window.addZoomBlock()', '.zoom-block'], ['graph', 'window.addGraphBlock()', '.graph-block'], ['cert', 'window.addCertBlock()', '.cert-block']]) {
  test(`332b O1 ${name} — 막힌 ＋ = 공용 막힘 꼴(흐림 · cursor default)`, async ({ page }) => {
    const errs = await scene(page, make, sel);
    const r = await look(page);
    expect(r, '[전제] 머리 ＋').not.toBeNull();
    expect(r.disabled, '[전제] 막힘').toBe(true);
    expect(r.tok, '[전제] 토큰 --ui-disabled-opacity 있음').not.toBe('');
    expect(Number(r.opacity), '★흐림 = 토큰 값').toBeCloseTo(Number(r.tok), 3);
    expect(r.cursor, '★cursor default').toBe('default');
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('332b O2 에셋 — 켜진 ＋ 는 그대로(opacity 1 · pointer)', async ({ page }) => {
  const errs = await scene(page, "window.addAssetBlock('standard')", '.asset-block');
  const r = await look(page);
  expect(r?.disabled).toBe(false);
  expect([r.opacity, r.cursor]).toEqual(['1', 'pointer']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
