/* page-section-gap-335.dom.spec.js — 335 PAGE-LAYOUT-GAP-LABEL-01 + 336 SECTION-GAP-ICON-ROTATE-01(탑 판정 261201)
 *   G1 페이지 Layout 섹션 간격 칸 라벨 = «Section gap» · 라벨 title = «Gap between sections»(FigCraft layout_panel.rs:380·495 문장 꼴)
 *   G2 그 칸 끌기 손잡이 그림 = 세로 간격(LAY_GAPY_ICON = 가로 간격 그림을 90° 돌린 꼴 · 섹션은 위아래로 쌓인다)
 *   G3 이웃 지킴 — 블럭 «Gap»(스텝 stb-gap-number) = 라벨 «Gap» · 가로 간격 그림 그대로(공용 layoutGapSlotHTML 의 다른 칸 손 0)
 *   G4 값·배선 무변 — 칸 id·범위(0~200) 그대로 · 바꾸면 pageSettings.gap 에 씀
 * 빨강 기대: 바닥 c0f50032e = G1·G2 빨강 · G3·G4 초록. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const GAP_X = 'M1.5 2h3v8h-3M10.5 2h-3v8h3';   // _layout-section.js LAY_GAP_ICON
const GAP_Y = 'M2 1.5v3h8v-3M2 10.5v-3h8v3';   // _layout-section.js LAY_GAPY_ICON
const cellOf = (page, id) => page.evaluate((id) => {
  const n = document.getElementById(id); const cell = n && n.closest('.ui-s2-cell'); if (!cell) return null;
  const lab = cell.querySelector(':scope > span');
  return { label: lab.textContent.trim(), title: lab.getAttribute('title'), d: document.getElementById(id + '-scrub')?.querySelector('path')?.getAttribute('d'), min: n.min, max: n.max };
}, id);

async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties(); });
  return errs;
}

test('335·336 G1 G2 — 페이지 섹션 간격 = «Section gap» · 세로 간격 그림', async ({ page }) => {
  const errs = await boot(page);
  const c = await cellOf(page, 'section-gap-number');
  expect(c, '★section-gap-number 칸 있음').not.toBeNull();
  expect(c.label, '★335 라벨').toBe('Section gap');
  expect(c.title, '★335 라벨 title 전문').toBe('Gap between sections');
  expect(c.d, '★336 손잡이 그림 = 세로 간격(90°)').toBe(GAP_Y);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('335·336 G3 — 블럭 «Gap»(스텝) 은 그대로', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(async () => { const sec = document.querySelector('#canvas .section-block') || await window.addSection(); window.selectSection(sec); window.addStepBlock(); const b = [...document.querySelectorAll('#canvas .step-block')].pop(); window.deselectAll(); window.selectBlock(b.id); });
  const c = await cellOf(page, 'stb-gap-number');
  expect(c, '★stb-gap-number 칸 있음').not.toBeNull();
  expect([c.label, c.title, c.d]).toEqual(['Gap', null, GAP_X]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('335·336 G4 — 값·배선 무변(id·범위 · pageSettings.gap)', async ({ page }) => {
  const errs = await boot(page);
  const c = await cellOf(page, 'section-gap-number');
  expect([c.min, c.max]).toEqual(['0', '200']);
  await page.fill('#section-gap-number', '37');
  await page.locator('#section-gap-number').dispatchEvent('change');
  expect(await page.evaluate(() => [window.state?.pageSettings?.gap, document.getElementById('canvas').style.gap])).toEqual([37, '37px']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
