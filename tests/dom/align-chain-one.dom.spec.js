/* align-chain-one.dom.spec.js — 13121 P2 «사슬은 하나» (7b68f115f) · Position 절 [data-align-text-chain] 보이는 수
 *   담는 블럭(프레임 안 블럭 있음 · 그리드) = 흐름이든 떠 있든 1 · 그 하나는 «안의 블럭»(inner) 줄 안 · 글 블럭 흐름 = 1(안 바뀜)
 *   떠 있게 = Position 머리 Ignore Auto Layout 단추(.prop-chain-btn--overlay) 진짜 클릭 · ⛔고정 대기 0 · 판 = 다른 손(srv 브라우저 0) */
const { test, expect } = require('@playwright/test');
const { bootApp, openPos } = require('./_root-harness.js');
const { toChild, childAlign, childLit } = require('./_align-child.js');   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변

async function scene(page, make, cls) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)('window.' + make);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'acone';
    if (cls === 'frame-block') { window.deselectAll(); window.selectSection(sec); window._activeFrame = b; await window.addTextBlock('body'); window._activeFrame = null; }
    window.deselectAll(); window.selectBlock('acone'); if (cls === 'frame-block') window.showFrameProperties?.(b); window.clearHistory?.();
  }, { make, cls });
  await page.locator('#panel-right .prop-section[data-sec="position"]').first().waitFor({ state: 'attached' });
  await openPos(page);
  return errs;
}
const sec = (page) => page.locator('#panel-right .prop-section[data-sec="position"]');
const chains = (page) => sec(page).locator('[data-align-text-chain]:visible');
const ialBtn = (page) => sec(page).locator('.prop-chain-btn--overlay').first();

for (const [name, make, cls] of [['프레임(안에 글)', 'addFrameBlock()', 'frame-block'], ['그리드', 'addGridBlock()', 'grid-block']]) {
  test(`AC1 ${name} 흐름 = 사슬 1 · inner 줄 안`, async ({ page }) => {
    const errs = await scene(page, make, cls);
    await expect(ialBtn(page), '[전제] IAL 꺼짐 = 흐름').toHaveAttribute('aria-pressed', 'false');
    await expect(chains(page)).toHaveCount(1);
    await toChild(page);   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변
    await expect(sec(page).locator('[data-float-align-row="child"] [data-align-text-chain]:visible')).toHaveCount(1);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`AC2 ${name} 떠 있게(IAL 진짜 클릭) = 사슬 1`, async ({ page }) => {
    const errs = await scene(page, make, cls);
    await ialBtn(page).click();
    await expect(ialBtn(page), '[전제] IAL 켜짐 = 떠 있음').toHaveAttribute('aria-pressed', 'true');
    await expect(chains(page)).toHaveCount(1);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('AC3 글 블럭 흐름 = 사슬 1(안 바뀜)', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block');
  await expect(chains(page)).toHaveCount(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});
