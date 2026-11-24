/* table-unify-cell-pick.dom.spec.js — 0.9.14 표 통일 3단계 «칸 고르기 손짓 = 시안 v3»(BRIEF-T1 · mock table.tpl.html).
 * 자: 표가 골라진 뒤 — 칸 클릭 = 그 칸 하나 · ⇧클릭 = 마지막 칸부터 사각 · ⌘클릭 = 한 칸 더하기/빼기. 표식 = td.cell-selected 그대로.
 * [음성] 안 골라진 표의 첫 클릭 = 표만 고름(칸 0) · 더블클릭 = 칸 글 편집 그대로. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function setup(page, select = true) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (sel) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    window.addTableBlock({ headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y'], ['C', '3', 'z'], ['D', '4', 'w']] });
    window.__b = sec.querySelector('.table-block');
    if (sel) window.selectBlock(window.__b.id); else window.deselectAll();
  }, select);
  return errs;
}
const td = (page, r, c) => page.locator(`.table-block tbody tr:nth-child(${r}) td:nth-child(${c})`);
const marked = (page) => page.evaluate(() => [...window.__b.querySelectorAll('td.cell-selected')].map((t) => t.textContent));

test('G1 칸 클릭 = 그 칸 하나 · 다른 칸 클릭 = 그 칸으로 옮김 · 표는 골라진 채', async ({ page }) => {
  const errs = await setup(page);
  await td(page, 2, 2).click();
  expect(await marked(page)).toEqual(['2']);
  await td(page, 3, 3).click();
  expect(await marked(page)).toEqual(['z']);
  expect(await page.evaluate(() => window.__b.classList.contains('selected'))).toBe(true);
  expect(errs).toEqual([]);
});

test('G2 ⌘클릭 = 한 칸 더하기 · 같은 칸 ⌘클릭 = 빼기', async ({ page }) => {
  const errs = await setup(page);
  await td(page, 1, 1).click();
  await td(page, 3, 3).click({ modifiers: ['ControlOrMeta'] });
  await td(page, 4, 2).click({ modifiers: ['ControlOrMeta'] });
  expect(await marked(page)).toEqual(['A', 'z', '4']);
  await td(page, 3, 3).click({ modifiers: ['ControlOrMeta'] });
  expect(await marked(page)).toEqual(['A', '4']);
  expect(errs).toEqual([]);
});

test('G3 칸 클릭 뒤 ⇧클릭 = 그 칸부터 사각', async ({ page }) => {
  const errs = await setup(page);
  await td(page, 2, 2).click();
  await td(page, 3, 3).click({ modifiers: ['Shift'] });
  expect(await marked(page)).toEqual(['2', 'y', '3', 'z']);
  expect(errs).toEqual([]);
});

test('[음성] G4 안 골라진 표 첫 클릭 = 표만(칸 0) · 더블클릭 = 칸 편집', async ({ page }) => {
  const errs = await setup(page, false);
  await td(page, 2, 2).click();
  expect(await page.evaluate(() => window.__b.classList.contains('selected'))).toBe(true);
  expect(await marked(page)).toEqual([]);
  await td(page, 2, 2).dblclick();
  await expect(td(page, 2, 2)).toHaveAttribute('contenteditable', 'true');
  expect(errs).toEqual([]);
});
