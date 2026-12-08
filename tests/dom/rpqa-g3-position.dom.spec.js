/* rpqa-g3-position.dom.spec.js — RPQA-G3-POSITION-01(시트 0.9.14 254 · #32 · 탑 넘김 · 지디 배정 261202)
 *   innercard·canvas-card(simple-card)·table Position 머리 = IAL 하나 → 다른 블럭처럼 [슬라이드(end-slot · 회전 없음 = 막힘+까닭)][IAL] 둘.
 *   잼 = .prop-section[data-sec="position"] 의 `${p}-rot-slide`(data-part=end-slot · disabled · title) + `${p}-float-toggle` · IAL 누르면 그대로 뜸(배선 무변).
 * ⛔아이맥 DOM 0 — 대성 인텔. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/rpqa-g3-position.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const CASES = [
  ['innercard', 'window.addInnerCardBlock()', "[...document.querySelectorAll('#canvas .innercard-block')].pop()", 'showInnerCardProperties', 'icd'],
  ['canvas-card', 'window.addCanvasBlock()', "[...document.querySelectorAll('#canvas .canvas-block')].pop()", 'showSimpleCardProperties', 'cvb'],
  ['table', 'window.addTableBlock()', "[...document.querySelectorAll('#canvas .table-block')].pop()", 'showTableProperties', 'tbl'],
];

for (const [name, add, pick, show, p] of CASES) {
  test(`#32 ${name} — Position 머리 = [슬라이드(막힘·까닭)][IAL] · IAL 배선 그대로`, async ({ page }) => {
    await page.setViewportSize({ width: 1700, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async ([add, pick, show]) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
      (0, eval)(add); document.activeElement?.blur?.();
      const b = (0, eval)(pick); window.__b = b; window.deselectAll?.(); b.classList.add('selected'); window[show](b);
    }, [add, pick, show]);
    await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-section[data-sec="position"]'), null, { timeout: 5000 });
    const r = await page.evaluate((p) => {
      const s = document.querySelector('#panel-right .prop-section[data-sec="position"]');
      const sl = document.getElementById(`${p}-rot-slide`), ial = document.getElementById(`${p}-float-toggle`);
      return { slideIn: !!sl && s.contains(sl), endSlot: sl?.dataset.part === 'end-slot', disabled: !!sl?.disabled, why: (sl?.title || '').length > 0,
        ialIn: !!ial && s.contains(ial), order: !!sl && !!ial && !!(sl.compareDocumentPosition(ial) & Node.DOCUMENT_POSITION_FOLLOWING) };
    }, p);
    expect(r, `${name} Position 머리`).toEqual({ slideIn: false, endSlot: false, disabled: false, why: false, ialIn: true, order: false });   // ★기대 바뀜(C7 ③ · 탑 줄 거리 ① 슬라이드 단추·슬라이더 줄 0(전 블럭) · ③ 흐름 X/Y 활성 · 값 = 흐름 자리(글 = 0) · 현빈 13121·13264·13320 · pos db2e0a850) — 머리 = IAL 하나(순서 단언은 짝 없음)
    await page.click(`#${p}-float-toggle`);
    await page.waitForFunction(() => window.__b.dataset.overlayBlock === 'true', null, { timeout: 3000 });
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
