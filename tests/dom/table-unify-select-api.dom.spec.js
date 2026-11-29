/* table-unify-select-api.dom.spec.js — 0.9.14 표 통일 1단계 «고르기 문»(BRIEF-T1 · T2 캔버스 손잡이가 부른다).
 * 자: window.tblSelectRect(block, r0, c0, r1, c1) = 본문 논리 좌표 사각 → 병합 칸을 품도록 펼쳐 td.cell-selected 를 단다 · 펼친 사각을 돌려준다.
 *     window.tblClearSelection() = 표식 · window._tblSel 둘 다 걷는다.
 *   고른 뒤 ⌘C(tblCopyRange)·⌘M(mergeSelectedCells) 이 손으로 고른 것과 똑같이 먹는다(같은 _tblSel). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    window.addTableBlock({ headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y'], ['C', '3', 'z'], ['D', '4', 'w']] });
    window.__b = sec.querySelector('.table-block'); window.selectBlock(window.__b.id);
  });
  return errs;
}
const marked = (page) => page.evaluate(() => [...window.__b.querySelectorAll('td.cell-selected')].map((t) => t.textContent));

test('A1 tblSelectRect(0,1,1,2) → 칸 4개 · 돌려준 사각 · ⌘C TSV 가 그 범위', async ({ page }) => {
  const errs = await setup(page);
  const rect = await page.evaluate(() => window.tblSelectRect(window.__b, 0, 1, 1, 2));
  expect(rect).toEqual({ r0: 0, c0: 1, r1: 1, c1: 2 });
  expect(await marked(page)).toEqual(['1', 'x', '2', 'y']);
  await page.evaluate(() => { window._internalClipboardText = null; });
  await page.keyboard.press('ControlOrMeta+c');
  expect(await page.evaluate(() => window._internalClipboardText)).toBe('1\tx\n2\ty');
  expect(errs).toEqual([]);
});

test('A2 병합 칸에 걸치면 펼친다 · 거꾸로 준 좌표도 받는다 · 표 밖 좌표는 자른다', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => { window.tblSelectRect(window.__b, 0, 1, 1, 2); window.mergeSelectedCells(); });
  expect(await page.evaluate(() => window.__b.querySelectorAll('tbody td[rowspan="2"][colspan="2"]').length), '[전제] B1:C2 병합').toBe(1);
  const rect = await page.evaluate(() => window.tblSelectRect(window.__b, 0, 1, 0, 0));
  expect(rect).toEqual({ r0: 0, c0: 0, r1: 1, c1: 2 });
  expect(await marked(page)).toEqual(['A', '1 x 2 y', 'B']);
  const big = await page.evaluate(() => window.tblSelectRect(window.__b, 3, 2, 99, 99));
  expect(big).toEqual({ r0: 3, c0: 2, r1: 3, c1: 2 });
  expect(errs).toEqual([]);
});

test('A3 tblClearSelection → 표식 0 · _tblSel 없음 · 표 아닌 것엔 null', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.tblSelectRect(window.__b, 0, 0, 2, 1));
  expect((await marked(page)).length, '[전제]').toBe(6);
  await page.evaluate(() => window.tblClearSelection());
  expect(await marked(page)).toEqual([]);
  expect(await page.evaluate(() => window._tblSel)).toBeNull();
  expect(await page.evaluate(() => window.tblSelectRect(document.body, 0, 0, 0, 0))).toBeNull();
  expect(errs).toEqual([]);
});
