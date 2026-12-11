/* rpqa-shared-s3.dom.spec.js — 0.9.14 우측패널 검수 공용 S3(탑 asks.md · 공용 갈래)
 *   S3 표준 Effects 줄 이름(.ui-fx-row-label) 글자 크기 = 패널 라벨(.prop-label) 크기 — 규칙 없어 상속(큼) · g1 typo#10 · g4#30
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s3.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function open(page, add, cls, openFn) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls, openFn }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('.' + cls)); (0, eval)(add);
    const b = [...sec.querySelectorAll('.' + cls)].find((x) => !before.has(x)); if (!b) throw new Error('새 ' + cls + ' 없음');
    window.__b = b; window[openFn](b);
  }, { add, cls, openFn });
  return errs;
}

/* FIXQ-0914 ⓐ(지디 OK) — a8df679ca(③ f3 켬): mockup .prop-label 이 Component 로 이사 → Design 보기 보이는 라벨 0 ⇒ 기준 = 라벨 크기 토큰 var(--ui-fs-base) 의 패널 안 계산값(.prop-label 규칙 = 같은 토큰 · editor-props.css:154 · 다음 이사에도 안 깨짐) */
const measure = (page) => page.evaluate(() => {
  const fs = (el) => el && getComputedStyle(el).fontSize;
  const pr = document.createElement('span'); pr.style.fontSize = 'var(--ui-fs-base)'; document.getElementById('panel-right').appendChild(pr);
  const base = fs(pr); pr.remove();
  return { fx: [...document.querySelectorAll('#panel-right .ui-fx-row-label')].map(fs), label: base };
});

for (const [name, add, cls, fn] of [
  ['modal', 'window.addModalBlock()', 'modal-block', 'showModalProperties'],
  ['mockup', 'window.addMockupBlock()', 'mockup-block', 'showMockupProperties'],
  ['cert', 'window.addCertBlock()', 'cert-block', 'showCertProperties'],
]) {
  test(`S3 ${name} 효과 줄 이름 글자 크기 = 라벨 크기`, async ({ page }) => {
    const errs = await open(page, add, cls, fn);
    const r = await measure(page);
    console.log('S3', name, JSON.stringify(r));
    expect(r.label, '기준(--ui-fs-base 계산값)이 px 로 풀림 — 토큰이 깨져 상속으로 «같음» 헛초 막음').toMatch(/px$/);
    expect(r.fx.length, '효과 줄 이름 있음').toBeGreaterThan(0);
    for (const f of r.fx) expect(f, '효과 줄 이름 크기 = 라벨 크기(--ui-fs-base)').toBe(r.label);
    expect(errs, errs.join('\n')).toEqual([]);
  });

  /* ★양성대조(지디 리뷰 REVIEW-FIXQ-s0fill-2 ②) — 효과 줄 이름만 +2px 로 틀어 같은 자로 재면 «다름»을 잡아야 한다(못 잡으면 S3 초록은 뜻 없음) */
  test(`S3p ${name} ★양성대조 — 효과 줄 이름 +2px 를 심으면 같은 자가 다름을 잡는다`, async ({ page }) => {
    const errs = await open(page, add, cls, fn);
    await page.addStyleTag({ content: '#panel-right .ui-fx-row-label{font-size:calc(var(--ui-fs-base) + 2px) !important}' });
    const r = await measure(page);
    expect(r.label).toMatch(/px$/);
    expect(r.fx.length, '효과 줄 이름 있음').toBeGreaterThan(0);
    for (const f of r.fx) expect(f, '심은 +2px 를 자가 «다름»으로 잡음').not.toBe(r.label);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
