/* rpqa-shared2-302.dom.spec.js — 302 COLOR-PICKER-ALPHA-RESET-01 (탑 0914 shared2 ③)
 *   % 10 인 색 칸에서 색 고르개를 열면 고르개 % = 10 이어야 · 색띠를 눌러도 패널 % = 10 그대로(10→100 튐 0).
 *   칸 = 공용 wireColorField(구분선 #dvd) — 같은 함수를 40여 패널이 쓴다(전 색 칸 대표) · 채팅 글자색(S14 Selection Colors)도 하나 더.
 *   두 길: ⓐ 저장된 색(rgba ….1)으로 패널 다시 그림 ⓑ 패널 % 칸에 10 을 친 뒤 바로 엶. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');   // ★④ f4 켬(COMP_TAB_FAMILY.f4 · 현빈 13590): 구분선 색·알파(#dvd-color · #dvd-alpha) = Special «Line» 절 = Component 탭 — 칸마다 탭을 알아서
const RPTF_TAB = { "#chb-color-left-color": 'component', "#dvd-alpha": 'component', "#dvd-color": 'component' };   // ② 변수 셀렉터 기대 탭(규칙 = 절 이름 · 녹음 612edbddf) · 없는 셀렉터 = undefined → 빨강

async function boot(page, add, cls, key, color) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls, key, color }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec); await window[add]();
    const b = sec.querySelector('.' + cls); b.id = 'rB';
    if (color) b.dataset[key] = color;
    window.selectBlock(b.id); document.activeElement?.blur?.();
  }, { add, cls, key, color });
  return errs;
}
const put = async (page, sel, v) => { await rpTabFor(page, sel, RPTF_TAB[sel]); const i = page.locator(sel); await i.click(); await i.press('ControlOrMeta+a'); await page.keyboard.type(v); await page.keyboard.press('Enter'); await page.evaluate(() => document.activeElement?.blur?.()); };
const openCp = async (page, prefix) => {
  await rpTabFor(page, `#${prefix}-color`, RPTF_TAB[`#${prefix}-color`]);   // ★f4 켬 13590 — 구분선 색 스와치 = Component 탭
  const sw = page.locator(`#${prefix}-color`).locator('xpath=ancestor::*[contains(@class,"prop-color-swatch")][1]');
  await sw.scrollIntoViewIfNeeded();   // S14 뒤 채팅 글자색 = Selection Colors 절(패널 아래쪽) — 같은 스와치 · 보이게만
  const r = await sw.boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
  await expect(page.locator('.goya-cp-alpha-input')).toBeVisible();
};
const cpAlpha = (page) => page.locator('.goya-cp-alpha-input').inputValue();
const clickStrip = async (page) => { const r = await waitStableRect(page, '.goya-cp-spectrum'); await page.mouse.click(r.left + r.width * 0.7, r.top + r.height * 0.3); };
const keyAlpha = (page, key) => page.evaluate((k) => { const v = document.getElementById('rB').dataset[k] || ''; const m = v.match(/^rgba\(.*,\s*([\d.]+)\)$/); return m ? Number(m[1]) : 1; }, key);

for (const [name, add, cls, prefix, key] of [['구분선', 'addDividerBlock', 'divider-block', 'dvd', 'lineColor'], ['채팅 좌측 글자', 'addChatBlock', 'chat-block', 'chb-color-left', 'colorLeft']]) {
  test(`302ⓐ ${name} — 저장 % 10 → 고르개 % 10 · 색띠 눌러도 패널 % 10 · 키 알파 0.1`, async ({ page }) => {
    const errs = await boot(page, add, cls, key, 'rgba(204,51,51,0.1)');
    await expect(page.locator(`#${prefix}-alpha`), '[전제] 패널 % = 10').toHaveValue('10');
    await openCp(page, prefix);
    expect(await cpAlpha(page), '고르개 % = 칸 %').toBe('10');
    await clickStrip(page);
    await expect(page.locator(`#${prefix}-alpha`), '색띠 = 색만 · % 그대로').toHaveValue('10');
    expect(await keyAlpha(page, key)).toBe(0.1);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('302ⓑ 구분선 — 패널 % 칸에 10 친 뒤 바로 엶 → 고르개 % 10 · 색띠 뒤 % 10', async ({ page }) => {
  const errs = await boot(page, 'addDividerBlock', 'divider-block');
  await put(page, '#dvd-alpha', '10');
  await expect.poll(() => keyAlpha(page, 'lineColor'), { message: '[전제] 키 알파 0.1' }).toBe(0.1);
  await openCp(page, 'dvd');
  expect(await cpAlpha(page)).toBe('10');
  await clickStrip(page);
  await expect(page.locator('#dvd-alpha')).toHaveValue('10');
  expect(await keyAlpha(page, 'lineColor')).toBe(0.1);
  expect(errs, errs.join(' | ')).toEqual([]);
});
