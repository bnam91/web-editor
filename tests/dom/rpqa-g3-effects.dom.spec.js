/* rpqa-g3-effects.dom.spec.js — RPQA-G3-EFFECTS-01(시트 0.9.14 245 · 우측패널 검수 g3 · 현빈 11386·11388 · 탑 넘김 · 지디 배정 261202)
 *   #6  grid·duo·infographic — 머리 «효과 추가»(막힌 ＋ · 까닭 title)가 표준 꼴(graph·cert·zoom 과 같음 · fxAddOffHTML) → [지킴] 그대로
 *   #17 modal·mockup(device-mockup 같은 패널) — 몸은 효과 줄(224)인데 머리 «효과 추가» 없음 → 머리 막힌 ＋(까닭 title)
 *   #31 innercard — 손짠 «그림자 [없음|소프트|강하게]»(prop-type-group · 단추 틈 0) → 효과 줄(effectRowHTML) 안 단추 묶음(mockup 꼴) + 머리 막힌 ＋
 *   잼 = 패널 DOM: .prop-section[data-sec="effects"] 머리 `${p}-fx-add-btn`(disabled·title) · 절 안 단추가 전부 [data-part="effect-row"] 안 · 단추 사이 틈 > 0
 *   저장 키 무변(innercard dataset.shadow · data-sh 배선 그대로).
 * ⛔아이맥 DOM 0 — 대성 인텔. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/rpqa-g3-effects.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const CASES = [
  ['#6 grid', 'window.addGridBlock()', "[...document.querySelectorAll('#canvas .grid-block')].pop()", 'showGridProperties', 'grd'],
  ['#17 modal', 'window.addModalBlock({})', "[...document.querySelectorAll('#canvas .modal-block')].pop()", 'showModalProperties', 'mdl'],
  ['#17 mockup', 'window.addMockupBlock()', "[...document.querySelectorAll('#canvas .mockup-block')].pop()", 'showMockupProperties', 'mkp'],
  ['#31 innercard', 'window.addInnerCardBlock()', "[...document.querySelectorAll('#canvas .innercard-block')].pop()", 'showInnerCardProperties', 'icd'],
];

async function open(page, add, pick, show) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ([add, pick, show]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    (0, eval)(add);
    document.activeElement?.blur?.();
    const b = (0, eval)(pick);
    window.deselectAll?.(); b.classList.add('selected'); window[show](b);
  }, [add, pick, show]);
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-section[data-sec="effects"]'), null, { timeout: 5000 });
  return errs;
}

for (const [name, add, pick, show, p] of CASES) {
  test(`${name} — Effects 머리 = 막힌 «효과 추가»(까닭 title) · 절 안 단추 = 효과 줄 안`, async ({ page }) => {
    const errs = await open(page, add, pick, show);
    const r = await page.evaluate((p) => {
      const s = document.querySelector('#panel-right .prop-section[data-sec="effects"]');
      const add = document.getElementById(`${p}-fx-add-btn`);
      /* FIXQ-0914 ⓐ·S(지디 OK) — 표준 절 머리 class = .prop-sec-head(_panel-frame 틀 · 접기 «Effects 접기» 단추가 머리에 섬) → 머리 거름에 덧(옛 .prop-section-head 그대로) · 단언 값 무변 */
      const btns = [...s.querySelectorAll('button')].filter((b) => !b.closest('.prop-section-head, .prop-sec-head, .prop-section-header, [data-part="section-head"]') && b !== add && b.dataset.part !== 'fx-open');
      return { addInSec: !!add && s.contains(add), disabled: !!add?.disabled, why: (add?.title || '').length > 0,
        loose: btns.filter((b) => !b.closest('[data-part="effect-row"]')).map((b) => b.textContent.trim()) };
    }, p);
    expect(r, `${name} Effects 꼴`).toEqual({ addInSec: true, disabled: true, why: true, loose: [] });
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('#31 innercard — 그림자 단추 셋 사이 틈 > 0 · 누르면 dataset.shadow(저장 키 그대로)', async ({ page }) => {
  const errs = await open(page, CASES[3][1], CASES[3][2], CASES[3][3]);
  const gaps = await page.evaluate(() => {
    const bs = [...document.querySelectorAll('#panel-right .prop-section[data-sec="effects"] [data-sh]')].map((b) => b.getBoundingClientRect());
    return bs.slice(1).map((r, i) => Math.round(r.left - bs[i].right));
  });
  expect(gaps.length, '[전제] 단추 셋').toBe(2);
  expect(gaps.every((g) => g > 0), `단추 틈 ${JSON.stringify(gaps)}`).toBe(true);
  await page.click('#panel-right [data-sh="soft"]');
  expect(await page.evaluate(() => [...document.querySelectorAll('#canvas .innercard-block')].pop().dataset.shadow)).toBe('soft');
  expect(errs, errs.join('\n')).toEqual([]);
});
