/* rpqa-shared-s10.dom.spec.js — 0.9.14 우측패널 검수 공용 S10(탑 판정 GO · g4#14)
 *   S10 표준 정렬 부품 — quote 손짠 «정렬»·«세로 정렬» 두 줄 → layoutAlignHTML 한 슬롯(data-part=layout · data-slot=align · FigCraft layout_panel alignment 꼴 = 가로·세로 한 줄)
 *         id(qt-align-group · qt-valign-group)·data-al·data-qv·저장 키 그대로 · 첫 소비자 quote 만
 *   [지킴] 가로 정렬 단추 누름 = 모델 align(배선 그대로)
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s10.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function open(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec); await window.addQuoteBlock();
  });
  await page.waitForFunction(() => !!document.getElementById('qt-align-group'), null, { timeout: 5000 });
  return errs;
}

/* ★기대 바뀜(366 T · 지디 12601 덧 판정 «인용구 정렬 = Typography» · R8 + Q2): 가로(#qt-align-group) = Typography 맨 아래 «Text alignment» 줄 · 세로(#qt-valign-group) = Layout 정렬 슬롯 그대로 → «한 슬롯» 단언을 «세로만 슬롯 · 가로 = Typography» 로 · id·data-al·data-qv 그대로 */
test('S10 quote 정렬 — 세로 = Layout 정렬 슬롯 · 가로 = Typography(366 T)', async ({ page }) => {
  const errs = await open(page);
  const r = await page.evaluate(() => { const h = document.getElementById('qt-align-group'), v = document.getElementById('qt-valign-group');
    const slot = v?.closest('[data-part="layout"][data-slot="align"]');
    return { slot: !!slot, same: !!slot && slot === h.closest('[data-part="layout"][data-slot="align"]'), sec: h.closest('.prop-section[data-sec]')?.dataset.sec || '', vsec: v?.closest('.prop-section[data-sec]')?.dataset.sec || '',
      clip: [h, v].filter((g) => g && g.scrollWidth > g.clientWidth + 1).map((g) => g.id), al: [...h.querySelectorAll('[data-al]')].map((b) => b.dataset.al), qv: [...(v?.querySelectorAll('[data-qv]') || [])].map((b) => b.dataset.qv) }; });
  console.log('S10', JSON.stringify(r));
  expect(r.sec, '★가로 정렬 = Typography(366 T)').toBe('typography');
  expect(r.vsec, '★세로 정렬 = special(Component Marks «꼴» 밑)').toBe('special');   // ★기대 바뀜(C7 ② 13262·13108 · 유닛 S14 25fa0b7cc 짝) · 옛 = layout
  expect(r.slot, '★세로 = 표준 정렬 슬롯(data-slot=align) 꼴 그대로(자리만 Marks)').toBe(true);
  expect(r.same, '★가로는 Layout 슬롯 밖').toBe(false);
  expect(r.clip, '★단추 안 잘림(칸 폭)').toEqual([]);
  expect(r.al).toEqual(['left', 'center', 'right']);
  expect(r.qv).toEqual(['top', 'middle', 'bottom']);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('S10 [지킴] 가로 정렬 누름 = 모델 align', async ({ page }) => {
  const errs = await open(page);
  await page.click('#qt-align-group [data-al="right"]');
  await expect.poll(() => page.evaluate(() => document.querySelector('#qt-align-group [data-al="right"]').classList.contains('active'))).toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});
