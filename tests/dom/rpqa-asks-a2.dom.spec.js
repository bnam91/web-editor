/* rpqa-asks-a2 — 0.9.14 우측패널 검수 판정 A2(지디 261128 · g3#11 frame · g2#30 buzz · g4#4 banner) «배경 투명도»
 *   셋 다 prop-frame.js 한 줄(#ss-bgopa-*) — 늘 보이는 슬라이더 걷고 표준 숫자 슬롯(layoutSlotNumberHTML) 하나
 *   B1 슬라이더 0 · 숫자 칸 = 슬롯(data-slot="number") 안 · id ss-bgopa-num 그대로
 *   B2 숫자 40 → dataset.bgOpacity '0.4'(키 그대로 · 0~1) · ⌘Z 한 번 = 옛 값
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function insert(page, entry) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (entry) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    await window[entry]();
  }, entry);
  await page.waitForSelector('#panel-right #ss-bgopa-num', { state: 'attached', timeout: 5000 });
  await page.evaluate(() => window.clearHistory?.());
  return errs;
}

for (const entry of ['addFrameBlock', 'addBannerBlock', 'addBuzzBlock']) {
  test(`A2 B1 ${entry} — 배경 투명도 = 숫자 슬롯 · 슬라이더 0`, async ({ page }) => {
    const errs = await insert(page, entry);
    const r = await page.evaluate(() => ({ slider: !!document.getElementById('ss-bgopa-slider'), slot: !!document.querySelector('#panel-right [data-slot="number"] #ss-bgopa-num') }));
    expect(r).toEqual({ slider: false, slot: true });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('A2 B2 숫자 40 → bgOpacity 0.4 · ⌘Z 한 칸', async ({ page }) => {
  const errs = await insert(page, 'addFrameBlock');
  await page.locator('#ss-bgopa-num').evaluate((e) => { e.value = '40'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
  expect(await page.evaluate(() => document.querySelectorAll('#canvas [data-bg-opacity="0.4"]').length)).toBe(1);
  await page.evaluate(() => window.undo?.());
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#canvas [data-bg-opacity="0.4"]').length), '⌘Z 한 번에 옛 값').toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
