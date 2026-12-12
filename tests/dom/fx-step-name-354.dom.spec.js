/* fx-step-name-354.dom.spec.js — 354 FX-STEP-NAME-SOFT-CONSISTENT-01(탑 261202): 그림자 단계 «soft» 보이는 이름이 이너카드만 «소프트» · 목업·모달·줌·그래프·cert = «부드럽게»
 *   판정: FigCraft 에 이 낱말 없음(~/ref/figcraft grep 0) · 시트 기준 없음 ⇒ 많은 쪽 «부드럽게»(5 : 1) · 보이는 글만(data-sh="soft" 값·저장 키 무변)
 * 빨강 기대: 바닥 8cfe79c9c = N1 빨강(이너카드 «소프트») · N2 초록(목업 지킴). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function steps(page, make, sel, attr) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async ({ make, sel, attr }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)(make);
    const b = [...sec.querySelectorAll(sel)].pop(); window.deselectAll(); window.selectBlock(b.id);
    const g = [...document.querySelectorAll(`#panel-right button[${attr}="soft"]`)].pop()?.parentElement;
    return g ? [...g.querySelectorAll(`button[${attr}]`)].map((x) => `${x.getAttribute(attr)}=${x.textContent.trim()}`) : null;
  }, { make, sel, attr });
  return { errs, r };
}

test('354 N1 이너카드 그림자 단계 = 없음 · 부드럽게 · 강하게(값 none/soft/strong 그대로)', async ({ page }) => {
  const { errs, r } = await steps(page, 'window.addInnerCardBlock()', '.innercard-block', 'data-sh');
  expect(r, '[전제] 이너카드 그림자 단추 묶음').not.toBeNull();
  expect(r).toEqual(['none=None', 'soft=Soft', 'strong=Strong']);   /* ★기대 바뀜(S1 덧 · 지디 261212): 그림자 세기 값 영어 None · Soft · Strong(cert SHADOW_LABEL 과 같은 낱말 · 값 none/soft/strong 무변) */
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('354 N2 목업 = 같은 이름(지킴)', async ({ page }) => {
  const { errs, r } = await steps(page, 'window.addMockupBlock()', '.mockup-block', 'data-val');
  expect(r, '[전제] 목업 그림자 단추 묶음').not.toBeNull();
  expect(r).toContain('soft=Soft');   /* ★기대 바뀜(S1 덧 · 지디 261212): 그림자 세기 값 영어 None · Soft · Strong(cert SHADOW_LABEL 과 같은 낱말 · 값 none/soft/strong 무변) */
  expect(errs, errs.join(' | ')).toEqual([]);
});
