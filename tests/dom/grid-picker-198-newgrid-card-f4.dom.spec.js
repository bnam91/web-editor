/* grid-picker-198-newgrid-card-f4 — #198 T1-15360-5-1 공용 그리드 피커(탑 ASSIGN-T-261216 · 고칠 손 f3 · 앱 0 · 바탕 train 9074159cd · 표 몫 #214 = 따로 파일)
 *   부품 = js/props/_grid-picker.js gridPickerHeadHTML/wireGridPicker(data-grid-picker · PART-grid-picker-13671: 머리 «Grid picker» 열·행 숫자 + 끝 슬롯 접기 + 8열 고르개) · 지금 부르는 곳 0
 *   N1 [빨] 새 그리드 패널 = 그 부품 하나(옛 손 꼴 ss-grid-picker 0) · 열·행 칸 = 지금 칸 수 · 그 부품 고르개로 4×2 고르면 그리드 4열 2행
 *   C1 [빨] 심플 카드 패널 = 같음(옛 cvb-grid-picker 0) · 4×2 고르면 카드 4열 2행
 *   NC·CC [대조] 지금 패널의 옛 고르개(어느 .grid-picker)로 4×2 고름 = 칸 수 4×2(칸 수 읽는 자·장면 맞음) — 지금 초
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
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
const KINDS = {
  grid: { name: '새 그리드', make: async () => { const c = document.getElementById('canvas'); const b0 = new Set(c.querySelectorAll('.frame-block')); window.addFrameGrid(); const f = [...c.querySelectorAll('.frame-block')].find((e) => !b0.has(e) && e.dataset.layout === 'grid'); f.id = 'tB'; window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); },
    size: () => { const g = window.readFrameGrid(document.getElementById('tB')); return [g.cols.length, g.rows.length]; } },
  card: { name: '심플 카드', make: async () => { const sec = document.querySelector('#canvas .section-block'); window.addCanvasBlock({ cardMode: 'simple' }); const b = [...sec.querySelectorAll('.canvas-block')].pop(); b.id = 'tB'; window.selectBlock?.(b.id); window.showSimpleCardProperties(b); const body = document.getElementById('cvb-grid-body'); if (body && body.style.display === 'none') document.getElementById('cvb-grid-toggle')?.click(); },   // Card Grid 절 = 접이식(접혀 있으면 펼침 · 첫 판: 접혀 고르개 안 보임)
    size: () => { const b = document.getElementById('tB'); return [parseInt(b.dataset.gridCols) || 0, parseInt(b.dataset.gridRows) || 0]; } },
};
async function scene(page, k) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (k) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null; }, k);
  await page.evaluate(`(${KINDS[k].make.toString()})()`); await f2(page);
  const size = await page.evaluate(`(${KINDS[k].size.toString()})()`);
  expect(size[0] > 0 && size[1] > 0 && !(size[0] === TARGET.c && size[1] === TARGET.r), `[전제] ${KINDS[k].name} 칸 수 ${size} 읽힘 · 고를 ${TARGET.c}×${TARGET.r} 과 다름`).toBe(true);
  await showPicker(page);
  return { errs, size };
}
for (const [id, k] of [['N1', 'grid'], ['C1', 'card']]) test(`${id} [빨] #198 ${KINDS[k].name} 패널 = 공용 Grid picker 부품 · 그 고르개로 4×2`, async ({ page }) => {
  const { errs, size } = await scene(page, k);
  const p = await part(page);
  expect(p, `#198 ${id} ${KINDS[k].name} 칸 수 고르개 = 공용 부품 아님(${JSON.stringify(p)})`).toEqual(PART_OK(size[0], size[1]));
  await clickCell(page, true);
  expect(await page.evaluate(`(${KINDS[k].size.toString()})()`), `#198 ${id} 부품 고르개 4×2 고름 결과`).toEqual([TARGET.c, TARGET.r]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
for (const [id, k] of [['NC', 'grid'], ['CC', 'card']]) test(`${id} [대조] ${KINDS[k].name} 지금 고르개로 4×2 = 칸 수 4×2`, async ({ page }) => {
  const { errs } = await scene(page, k);
  await clickCell(page, false);
  expect(await page.evaluate(`(${KINDS[k].size.toString()})()`), `[대조] ${id} 4×2 고름 결과`).toEqual([TARGET.c, TARGET.r]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
