/* table-unify-tsv.dom.spec.js — 0.9.14 테이블 리팩터 S2 «칸 범위 → TSV 복사»(PLAN-0914-table-unify-261124 · 대성).
 * 자: 본문 칸 범위(⇧클릭 사각)가 있으면 ⌘C 의 OS 글자 = 그 범위의 TSV — 그리드 _grdRangeClipText(prop-grid.js)와 같은 자:
 *   칸 글 innerText · 칸 안 탭/줄바꿈 → 공백 · 병합은 앵커에만(가려진 칸 = 빈 글) · placeholder · 그림 행 = 빈 글 · 모두 비면 «고디터 표 칸 w×h».
 *   OS 글자 = window._internalClipboardText(claimInternalClipboard 가 OS 에 쓰는 바로 그 값 · 헤드리스엔 electronAPI 가 없다).
 * [음성] 범위 없이 블럭만 고른 ⌘C = 옛 블럭 복사 그대로 · 복사는 표 DOM 을 안 바꾼다. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function setup(page, opts) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (o) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec); window.addTableBlock(o);
    window.__id = sec.querySelector('.table-block').id; window.selectBlock(window.__id);
    window.__html0 = () => document.getElementById(window.__id).outerHTML.replace(/ class="[^"]*"/g, '');
  }, opts);
  return errs;
}
const td = (page, r, c) => page.locator(`.table-block tbody tr:nth-child(${r}) td:nth-child(${c})`);
const range = async (page, a, b) => { await td(page, ...a).click({ modifiers: ['Shift'] }); await td(page, ...b).click({ modifiers: ['Shift'] }); };
const copy = async (page) => { await page.evaluate(() => { window._internalClipboardText = null; }); await page.keyboard.press('ControlOrMeta+c'); return page.evaluate(() => window._internalClipboardText); };
const DATA = { headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y'], ['C', '3', 'z'], ['D', '4', 'w']] };

test('T1 본문 범위 B1:C2 ⌘C → OS 글자 = 그 범위 TSV · 표 DOM 무변', async ({ page }) => {
  const errs = await setup(page, DATA);
  await range(page, [1, 2], [2, 3]);
  expect(await page.locator('td.cell-selected').count(), '[전제] 칸 4개 골라짐').toBe(4);
  const before = await page.evaluate(() => window.__html0());
  expect(await copy(page)).toBe('1\tx\n2\ty');
  expect(await page.evaluate(() => window.__html0())).toBe(before);
  expect(errs).toEqual([]);
});

test('T2 병합 칸 — 앵커에만 글 · 가려진 자리 빈 글 · 칸 안 줄바꿈은 공백', async ({ page }) => {
  const errs = await setup(page, DATA);
  await range(page, [1, 2], [2, 3]);
  await page.evaluate(() => window.mergeSelectedCells());
  await page.evaluate(() => { const m = document.querySelector('.table-block tbody td[rowspan="2"]'); m.innerHTML = '가<br>나'; });
  await page.evaluate(() => window.tableClearCellSelection());   // 병합 뒤 앵커 = 병합 칸 → 새 사각의 앵커를 A1 로
  await range(page, [1, 1], [3, 2]);   // A1:B3 — 병합 칸(B1:C2)을 품어 C 열까지 넓어진다
  expect(await copy(page)).toBe('A\t가 나\t\nB\t\t\nC\t3\tz');
  expect(errs).toEqual([]);
});

test('T3 모두 빈 범위(placeholder·빈 칸) → «고디터 표 칸 w×h»', async ({ page }) => {
  const errs = await setup(page, {});   // 기본 표: 첫 열 placeholder «항목 n» · 둘째 열 빈 칸
  await range(page, [1, 1], [2, 2]);
  expect(await copy(page)).toBe('고디터 표 칸 2×2');
  expect(errs).toEqual([]);
});

test('[음성] T4 범위 없이 블럭만 골라 ⌘C → 옛 블럭 복사(머리 «항목» 포함 · TSV 아님)', async ({ page }) => {
  const errs = await setup(page, DATA);
  const t = await copy(page);
  expect(t).toContain('항목');
  expect(t).not.toBe('1\tx\n2\ty');
  expect(errs).toEqual([]);
});
