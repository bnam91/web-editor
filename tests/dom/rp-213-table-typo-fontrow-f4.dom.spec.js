/* rp-213-table-typo-fontrow-f4 — #213 T1-15360-7-5 표 Typography 공용 «폰트 줄»(0.9.15 몫 = 폰트 줄만 · 나머지 0.9.16)(탑 ASSIGN-T-261216 · 고칠 손 f3 · 앱 0 · 바탕 train 9074159cd)
 *   공용 폰트 줄 = _typo-section.js buildTypographySectionHtml 의 Font 피커(${p}-font-picker · ${p}-font-trigger · 라벨 «Font» · 배선 wireFontPicker)
 *   F1 [빨] 표 Typography 절 = 공용 폰트 줄(#tbl-font-picker · #tbl-font-trigger · «Font») · 표 전용 select(#tbl-font-family) 0
 *        · 트리거 진짜 클릭 → 검색 «Inter» → 그 줄 고름 = 표 dataset.fontFamily · --tbl-font-family 에 Inter(저장 키 fontFamily 그대로)
 *   FC [대조] 지금 표 전용 select 로 Inter = dataset.fontFamily · --tbl-font-family 에 Inter(값 읽는 자 맞음) — 지금 초
 *   보기 탭 둘 다 봄 · 안 잰 것: 크기·굵기 등 나머지 줄(0.9.16)
 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  const errs = await openBlock(page, 'addTableBlock()', 'table-block'); await f2(page);
  const vis = () => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec="typography"]')].some((e) => e.getClientRects().length));
  for (const k of ['design', 'component']) { if (await vis()) break; await rpTab(page, k); await f2(page); }
  expect(await vis(), '[전제] 표 Typography 절 보임(보기 탭 둘 다 해 봄)').toBe(true);
  return errs;
}
const font = (page) => page.evaluate(() => { const t = window.__gT || document.querySelector('#canvas .table-block'); return { data: t.dataset.fontFamily || '', css: t.style.getPropertyValue('--tbl-font-family') || '' }; });
test('F1 [빨] #213 표 Typography = 공용 폰트 줄(Font 피커) · 고르면 표 글꼴 Inter', async ({ page }) => {
  const errs = await scene(page);
  const row = await page.evaluate(() => { const S = [...document.querySelectorAll('#panel-right .prop-section[data-sec="typography"]')].find((e) => e.getClientRects().length), vis = (e) => !!e && e.getClientRects().length > 0;
    return { picker: vis(S.querySelector('#tbl-font-picker')), trigger: vis(S.querySelector('#tbl-font-trigger')), label: [...S.querySelectorAll('.prop-field-label')].some((e) => vis(e) && e.textContent.trim() === 'Font'), oldSelect: vis(S.querySelector('#tbl-font-family')) }; });
  expect(row, `#213 F1 표 Typography 폰트 줄 = 공용 아님(${JSON.stringify(row)})`).toEqual({ picker: true, trigger: true, label: true, oldSelect: false });
  await page.locator('#panel-right #tbl-font-trigger').click(); await f2(page);
  await page.locator('#panel-right #tbl-font-search').fill('Inter'); await f2(page);
  await page.locator('#panel-right #tbl-font-list .font-item', { hasText: /^\s*Inter\s*$/ }).first().click(); await f2(page);
  const f = await font(page);
  expect({ data: /Inter/.test(f.data), css: /Inter/.test(f.css) }, `#213 F1 Font 피커로 Inter 고름 결과(${JSON.stringify(f)})`).toEqual({ data: true, css: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('FC [대조] 지금 표 전용 select 로 Inter = 표 글꼴 Inter', async ({ page }) => {
  const errs = await scene(page);
  await page.locator('#panel-right #tbl-font-family').selectOption({ label: 'Inter' }); await f2(page);
  const f = await font(page);
  expect({ data: /Inter/.test(f.data), css: /Inter/.test(f.css) }, `[대조] FC select Inter(${JSON.stringify(f)})`).toEqual({ data: true, css: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
