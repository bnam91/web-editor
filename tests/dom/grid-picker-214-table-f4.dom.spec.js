/* grid-picker-214-table-f4 — #214 T1-15360-7-6 표 Component 그리드 피커 = 새 그리드 표준(공용 부품)(탑 ASSIGN-T-261216 · 고칠 손 f3 · 앱 0 · 바탕 train 9074159cd · 새 그리드·카드 몫 #198 = 따로 파일)
 *   부품 = js/props/_grid-picker.js(data-grid-picker · PART-grid-picker-13671)
 *   T1 [빨] 표 패널 = 그 부품 하나(옛 tbl-grid-picker + «Table (c×r)» 0) · 열·행 칸 = 지금 칸 수 · 그 부품 고르개로 4×2 = 표 4열 2행
 *   TC [대조] 지금 옛 고르개로 4×2 = 표 4열 2행 — 지금 초
 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const TARGET = { c: 4, r: 2 };   // 고를 칸(1부터 · 카드 상한 4×4 안 · 기본 칸 수와 달라야 = [전제])
/* 칸 고르개가 보이는 보기(Design/Component)로 — 둘 다 해 봄 */
async function showPicker(page) {
  const vis = () => page.evaluate(() => [...document.querySelectorAll('#panel-right .grid-picker')].some((e) => e.getClientRects().length));
  for (const k of ['design', 'component']) { if (await vis()) break; await rpTab(page, k); await f2(page); }
  expect(await vis(), '[전제] 우측패널에 칸 고르개(.grid-picker) 보임(보기 탭 둘 다 해 봄)').toBe(true);
}
/* 공용 부품(_grid-picker.js gridPickerHeadHTML · data-grid-picker) 꼴 — PART-grid-picker-13671 */
const part = (page) => page.evaluate(() => { const P = document.getElementById('panel-right'), all = [...P.querySelectorAll('[data-grid-picker]')].filter((e) => e.getClientRects().length), g = all[0];
  const legacy = [...P.querySelectorAll('.grid-picker')].filter((e) => e.getClientRects().length && !e.closest('[data-grid-picker]')).map((e) => e.id || '?');
  if (!g) return { n: 0, legacy };
  const cells = g.querySelectorAll('.ui-s2-main .ui-s2-cell'), fold = g.querySelector('[data-part="end-slot"][aria-expanded]');
  return { n: all.length, legacy, label: cells[0]?.querySelector(':scope > span')?.textContent.trim(), cols: g.querySelector('[data-field="grid-cols"] input')?.value, rows: g.querySelector('[data-field="grid-rows"] input')?.value, fold: !!fold, cells: g.querySelectorAll('.grid-picker .grid-picker-cell').length }; });
const PART_OK = (c, r) => ({ n: 1, legacy: [], label: 'Grid picker', cols: String(c), rows: String(r), fold: true, cells: expect.any(Number) });
async function clickCell(page, inPart) {
  const sel = `#panel-right ${inPart ? '[data-grid-picker] ' : ''}.grid-picker .grid-picker-cell[data-c="${TARGET.c}"][data-r="${TARGET.r}"]`;
  const loc = page.locator(sel).first(); await loc.scrollIntoViewIfNeeded(); await loc.click(); await f2(page);
}
const size = (page) => page.evaluate(() => { const t = document.querySelector('#canvas .table-block'), rows = [...t.querySelectorAll('tbody tr')]; /* 패널 rowCount = tbody 행(머리 행 뺌 · prop-table.js:329) */ return [rows[0] ? [...rows[0].children].reduce((n, c) => n + (parseInt(c.getAttribute('colspan')) || 1), 0) : 0, rows.length]; });
async function scene(page) {
  const errs = await openBlock(page, 'addTableBlock()', 'table-block'); await f2(page);   // openBlock = bootApp + 표 + 진짜 클릭 고름 + Component 탭
  const s = await size(page);
  expect(s[0] > 0 && s[1] > 0 && !(s[0] === TARGET.c && s[1] === TARGET.r), `[전제] 표 칸 수 ${s} 읽힘 · 고를 ${TARGET.c}×${TARGET.r} 과 다름`).toBe(true);
  await showPicker(page);
  return { errs, s };
}
test('T1 [빨] #214 표 패널 = 공용 Grid picker 부품 · 그 고르개로 4×2', async ({ page }) => {
  const { errs, s } = await scene(page);
  const p = await part(page);
  expect(p, `#214 T1 표 칸 수 고르개 = 공용 부품 아님(${JSON.stringify(p)})`).toEqual(PART_OK(s[0], s[1]));
  await clickCell(page, true);
  expect(await size(page), '#214 T1 부품 고르개 4×2 고름 결과').toEqual([TARGET.c, TARGET.r]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('TC [대조] 표 지금 고르개로 4×2 = 표 4열 2행', async ({ page }) => {
  const { errs } = await scene(page);
  await clickCell(page, false);
  expect(await size(page), '[대조] TC 4×2 고름 결과').toEqual([TARGET.c, TARGET.r]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
