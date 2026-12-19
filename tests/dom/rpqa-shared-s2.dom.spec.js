/* rpqa-shared-s2.dom.spec.js — 0.9.14 우측패널 검수 공용 S2(탑 asks.md · 공용 갈래)
 *   S2 g3#3 grid «위아래 여백» 손짠 숫자 줄(data-part 없음) → 표준 패딩 슬롯 상하만 꼴(layoutPadSlotHTML { yId }) · ↕ 끌기 손잡이 · id·배선(grd-cellpady-number) 그대로
 *   [지킴] 칸에 값 치고 Enter = cellPadY 저장(배선 그대로)
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s2.dom.spec.js */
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

test('S2 grid 위아래 여백 = 표준 패딩 슬롯(상하만)', async ({ page }) => {
  const errs = await insert(page, 'addGridBlock');
  await page.selectOption('#grd-target', 'all');   // ② U5(345 · 현빈 OK 13678) — 위아래 여백 = 칸 몫(A·R·C·K) · «그리드 블럭» 대상에선 흐림
  const r = await page.evaluate(() => { const n = document.getElementById('grd-cellpady-number'); if (!n) return null;
    const slot = n.closest('.ui-lay-slot'); return { slot: slot?.dataset.slot || '', part: n.closest('[data-part]')?.dataset.part || '', grip: !!document.getElementById('grd-cellpady-number-scrub'),
      sec: n.closest('.prop-section')?.dataset.sec || '', title: n.closest('[title]')?.title || '' }; });
  console.log('S2', JSON.stringify(r));
  expect(r, '[전제] 위아래 여백 칸').not.toBeNull();
  expect(r.sec).toBe('padding');
  expect(r.slot, '표준 패딩 슬롯').toBe('pad');
  expect(r.grip, '↕ 끌기 손잡이').toBe(true);
  expect(r.title, '긴 뜻 title').toMatch(/^Vertical padding — /);   // ★기대 바뀜(aaf5e5601 P13 공용 낱말 영어 · 뜻 같음 = 위·아래 여백)
  expect(errs, errs.join('\n')).toEqual([]);
});

test('S2 [지킴] 위아래 여백 Enter = cellPadY', async ({ page }) => {
  const errs = await insert(page, 'addGridBlock');
  await page.selectOption('#grd-target', 'all');   // ② U5(345 · 현빈 OK 13678) — 위아래 여백 = 칸 몫(A·R·C·K) · «그리드 블럭» 대상에선 흐림
  await page.fill('#grd-cellpady-number', '12'); await page.press('#grd-cellpady-number', 'Enter');
  await expect.poll(() => page.evaluate(() => document.querySelector('.grid-block')?.dataset.cellPadY)).toBe('12');
  expect(errs, errs.join('\n')).toEqual([]);
});
