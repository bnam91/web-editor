/* fold-expand-366.dom.spec.js — 366 ⑯ 공용 접기 몫(탑 · 지디 판 · 태양 A 리뷰): 옛 «절을 연다» 문 expandSection / window.expandPanelSection 이 빈 함수(_panel-frame.js)
 *   → 접기가 생긴 뒤 접힌 절에 더한 것(＋ 효과 카드 · 새 줄)이 안 보임 · 이제 «그 절(또는 그 절이 든 Layout 묶음)이 접혀 있으면 편다»
 *   E1 글 블럭 Position(처음 접힘) · expandPanelSection('position') = 펼침 · 몸 보임 · 다시 그려도 펼침(블럭 기억 = 사람이 연 것과 같음)
 *   E2 Layout 묶음 접은 뒤 expandPanelSection('padding') = 묶음 펼침(묶음 안 절 키로 찾음)
 *   E3 [지킴] 펼친 절에 또 부름 = 그대로 펼침(접히지 않음) · 범위 밖(모달) · 없는 키 = 아무 일 없음 · 오류 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/fold-expand-366.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); window.selectSection(s); window.addTextBlock('body'); window.deselectAll(); });
  await show(page);
  return errs;
}
const show = async (page) => { await page.evaluate(() => { const tb = [...document.querySelectorAll('#canvas .text-block')].pop(); window.deselectAll(); window.selectBlock?.(tb.id || tb.closest('.frame-block').id); window.showTextProperties(tb); }); await raf(page); };
const fold = (page, sel) => page.evaluate((sel) => { const box = document.querySelector(`#panel-right ${sel}`); const f = box?.querySelector(':scope > .prop-sec-head > .ui-fold');
  return f ? [f.getAttribute('aria-expanded'), [...box.children].filter((c) => !c.classList.contains('prop-sec-head')).some((b) => b.getClientRects().length > 0)] : null; }, sel);
const POS = '.prop-section[data-sec="position"]', LAY = '.prop-sec-group';

test('E1 접힌 Position · expandPanelSection = 펼침 · 다시 그려도 펼침', async ({ page }) => {
  const errs = await scene(page);
  /* ★기대 바뀜(C7 ③ · 탑 줄 거리 ①②③ · 현빈 13121·13264·13320 · pos db2e0a850) — Position 처음 펼침(옛 접힘) → 접어 둔 뒤 부른다(expandPanelSection 뜻 그대로) */
  expect(await fold(page, POS), '[전제] Position 처음 펼침').toEqual(['true', true]);
  await page.locator(`#panel-right ${POS} > .prop-sec-head > .ui-fold`).click(); await raf(page);
  expect(await fold(page, POS), '[전제] 접음').toEqual(['false', false]);
  await page.evaluate(() => window.expandPanelSection('position')); await raf(page);
  expect(await fold(page, POS), '★부르면 펼침 · 몸 보임').toEqual(['true', true]);
  await show(page);
  expect(await fold(page, POS), '★다시 그려도 펼침(블럭 기억)').toEqual(['true', true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E2 접은 Layout 묶음 · expandPanelSection(padding) = 묶음 펼침', async ({ page }) => {
  const errs = await scene(page);
  await page.locator(`#panel-right ${LAY} > .prop-sec-head > .ui-fold`).click(); await raf(page);
  expect(await fold(page, LAY), '[전제] 묶음 접힘').toEqual(['false', false]);
  await page.evaluate(() => window.expandPanelSection('padding')); await raf(page);
  expect(await fold(page, LAY), '★묶음 안 절 키로 부르면 묶음 펼침').toEqual(['true', true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E3 [지킴] 펼친 절 또 부름 = 그대로 · 범위 밖 · 없는 키 = 아무 일 없음', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.expandPanelSection('layout'); window.expandPanelSection('layout'); window.expandPanelSection('nope'); }); await raf(page);
  expect(await fold(page, LAY), '[지킴] 펼친 묶음 두 번 불러도 펼침').toEqual(['true', true]);
  expect(await fold(page, POS), '[지킴] 다른 절(Position) 그대로(처음 펼침)').toEqual(['true', true]);   // ★기대 바뀜(C7 ③ · 탑 줄 거리 ①②③ · 현빈 13121·13264·13320 · pos db2e0a850)
  await page.evaluate(() => { window.addModalBlock(); const b = [...document.querySelectorAll('#canvas .modal-block')].pop(); window.deselectAll(); window.selectBlock?.(b.id); window.showModalProperties(b); window.__f0 = document.querySelectorAll('#panel-right .ui-fold').length; window.expandPanelSection('content'); }); await raf(page);
  /* ★기대 바뀜(FIXQ-0914 ⓐ·V · 지디 판정 · 깃발 f4 261209·f6 261210 = 모든 패밀리 켬 · 탐침 15 블럭 = 범위 밖(접기 0) 표본 없음): 모달 = 범위 안 · Content 절 = 접기 없음 → 또 부름 = 아무 일 없음(접기 수·상태 그대로) */
  expect(await page.evaluate(() => [window.__f0 > 0, document.querySelectorAll('#panel-right .ui-fold').length === window.__f0]), '[지킴] 모달(f6 범위 안) Content 부름 = 접기 그대로').toEqual([true, true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
