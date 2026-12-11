/* rpqa-shared-s8.dom.spec.js — 0.9.14 우측패널 검수 공용 S8(탑 asks.md · 공용 갈래)
 *   S8 Fill 부품 «칠 없음» 문장 — 같은 절에 부위 색 칸(칸 채움·가운데·라벨 색…)이 살아 있으면 «배경 칠 없음» · 부위 색 없는 절(도형)은 «칠 없음» 그대로 · g4#28 radial
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s8.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function insert(page, entry, arg) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ entry, arg }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    await (arg === undefined ? window[entry]() : window[entry](arg));
  }, { entry, arg });
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-block-name'), null, { timeout: 5000 });
  return errs;
}

const noneText = (page) => page.evaluate(() => {
  const s = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
  return { none: s?.querySelector('.ui-fill-none')?.textContent.trim() || '', colors: s ? s.querySelectorAll('.prop-color-field').length : -1 };
});

/* ★기대 바뀜(331 FILL-STD-NO-DIVIDER-NO-HINT-01 · 현빈 11585): «칠 없음» 문장 자체를 걷음(칠 0개 = 머리 ＋ 만) ⇒ S8 «배경 칠 없음» 좁힘도 뜻 없음 — 문장 0 을 잰다 */
test('S8 radial 칠 없음 = 문장 0(부위 색 줄 그대로)', async ({ page }) => {
  const errs = await insert(page, 'addRadialBlock');
  if (await page.$('#rdl-fill-remove')) await page.click('#rdl-fill-remove');   // 새 radial = bg '' = 이미 칠 없음(radial-block.js:57)
  await page.waitForSelector('#rdl-fill-add');
  const r = await noneText(page);
  expect(r.colors, '[전제] 부위 색 칸 살아 있음').toBeGreaterThan(0);
  expect(r.none).toBe('');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('S8 도형 칠 없음 = 문장 0 · 머리 ＋', async ({ page }) => {   // ★기대 바뀜(331 — 위와 같음)
  const errs = await insert(page, 'addShapeBlock', 'rect');
  /* FIXQ-0914 ⓐ·S — 표준 Fill(409 ④) 칠 줄 «−» = 숨김(css .ui-fill[data-std-form] · 현빈 12383②·12384② · id·동작 남김) · 머리 토글 = 접기만(현빈 13540 ①) ⇒ 칠 없음으로 가는 손 = 숨은 − 의 배선(wireFillSection rm → adapter.none) 그대로 누름 */
  await page.$eval('#shape-fill-remove', (b) => b.click());
  await page.waitForSelector('#shape-fill-add');
  const r = await noneText(page);
  expect(r.colors).toBe(0);
  expect(r.none).toBe('');
  expect(errs, errs.join('\n')).toEqual([]);
});
