/* table-unify-header-merge.dom.spec.js — 0.9.14 표 통일 6단계 «헤더 칸 고르기 → ⌘M/우클릭 합치기·풀기»(BRIEF-T1 · 시안 v2/v3 headerMergeToggle).
 * 자: 표가 골라진 뒤 헤더 칸 클릭 = 그 칸 · ⇧클릭 = 가로 범위 → ⌘M = 합침 · 합친 칸 하나 ⌘M = 풀기.
 *   저장 = 옛 키 mergedHeaderCols 그대로(updateTableBlock 한 문 · 새 키 0) · 우클릭 «셀 병합/병합 해제»도 같은 문.
 *   ⌘클릭(띄엄띄엄) = 거절(바뀌는 것 0). 헤더를 고르면 본문 칸 고르기는 걷힌다(한 번에 한 쪽). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    window.addTableBlock({ headers: ['가', '나', '다', '라'], rows: [['1', '2', '3', '4'], ['5', '6', '7', '8']] });
    window.__b = sec.querySelector('.table-block'); window.selectBlock(window.__b.id);
  });
  return errs;
}
const th = (page, c) => page.locator(`.table-block thead th:nth-child(${c})`);
const merges = (page) => page.evaluate(() => document.querySelector('.table-block').dataset.mergedHeaderCols || '[]');
const hmarked = (page) => page.evaluate(() => document.querySelectorAll('.table-block thead th.cell-selected').length);

test('H1 헤더 클릭 → ⇧클릭 가로 범위 → ⌘M = 합침(mergedHeaderCols [[1,2]])', async ({ page }) => {
  const errs = await setup(page);
  await th(page, 2).click();
  expect(await hmarked(page)).toBe(1);
  await th(page, 3).click({ modifiers: ['Shift'] });
  expect(await hmarked(page)).toBe(2);
  await page.keyboard.press('ControlOrMeta+m');
  expect(await merges(page)).toBe('[[1,2]]');
  await expect(page.locator('.table-block thead th[colspan="2"]')).toHaveCount(1);
  expect(await page.evaluate(() => [...document.querySelectorAll('.table-block thead th')].map((t) => t.textContent)), '헤더 글 무손실 — 합친 칸 = 글 이어붙임 · 뒤 칸 글 제자리').toEqual(['가', '나 다', '라']);
  expect(errs).toEqual([]);
});

test('H2 합친 헤더 하나 ⌘M = 풀기 · ⌘Z 한 번 = 다시 합친 꼴', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.updateTableBlock(window.__b.id, { mergedHeaderCols: [[1, 2]] }));
  await page.locator('.table-block thead th[colspan="2"]').click();
  await page.keyboard.press('ControlOrMeta+m');
  expect(JSON.parse(await merges(page))).toEqual([]);
  await expect(page.locator('.table-block thead th')).toHaveCount(4);
  await page.keyboard.press('ControlOrMeta+z');
  await expect(page.locator('.table-block thead th[colspan="2"]')).toHaveCount(1);
  expect(errs).toEqual([]);
});

test('H3 우클릭 «셀 병합» = 같은 문', async ({ page }) => {
  const errs = await setup(page);
  await th(page, 1).click();
  await th(page, 3).click({ modifiers: ['Shift'] });
  await th(page, 2).click({ button: 'right' });
  await expect(page.locator('#bcm-cell-merge')).toBeVisible();
  await page.locator('#bcm-cell-merge').click();
  expect(await merges(page)).toBe('[[0,3]]');
  expect(errs).toEqual([]);
});

test('[음성] H4 ⌘클릭 띄엄띄엄 = 거절(바뀌는 것 0) · 헤더 고르면 본문 칸 걷힘', async ({ page }) => {
  const errs = await setup(page);
  await page.locator('.table-block tbody tr:nth-child(1) td:nth-child(1)').click();
  expect(await page.evaluate(() => document.querySelectorAll('.table-block tbody td.cell-selected').length), '[전제]').toBe(1);
  await th(page, 1).click();
  expect(await page.evaluate(() => document.querySelectorAll('.table-block tbody td.cell-selected').length)).toBe(0);
  await th(page, 3).click({ modifiers: ['ControlOrMeta'] });
  expect(await hmarked(page)).toBe(1);
  await page.keyboard.press('ControlOrMeta+m');
  expect(await merges(page)).toBe('[]');
  expect(errs).toEqual([]);
});
