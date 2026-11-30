/* table-handles-reorder.dom.spec.js — 0.9.14 블럭 통일 T2 H3 «머리띠 끌어 순서»(BRIEF-T2 · 대성).
 * 자: 열 띠를 끌어 놓으면 모든 tr 의 칸 + 열 단위 저장 키(colWidths 비율 · colBgs/colFgs 열 색 · highlightCol 강조 열)가 같이 옮겨진다.
 *   행 띠를 끌면 본문 tr 이 옮겨지고 행별 높이(tr 인라인 height)가 따라간다. 병합 걸침 = 거절+알림 · ⌘Z 한 번.
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js table-handles-reorder --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

async function setup(page, opts) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (o) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec); window.addTableBlock(o);
    window.__id = sec.querySelector('.table-block').id;
    document.getElementById(window.__id).scrollIntoView({ block: 'center' });
    window.selectBlock(window.__id);
  }, opts);
  await page.waitForFunction(() => document.querySelectorAll(`#ss-handles-overlay > .grd-headband[data-tbl-for="${window.__id}"]`).length > 0, null, { timeout: 5000 });
  return errs;
}
const BAND = (axis, i) => `#ss-handles-overlay > .grd-headband[data-axis="${axis}"][data-i="${i}"]`;
const tbl = (page) => page.evaluate(() => { const b = document.getElementById(window.__id); return { head: [...b.querySelectorAll('thead th')].map((c) => c.textContent), body: [...b.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((c) => c.textContent)) }; });
const toast = (page) => page.evaluate(() => { const t = document.getElementById('editor-toast'); return t && t.classList.contains('show') ? t.textContent : null; });
/* 띠 i 를 끌어 대상 칸(axis 의 j 째 칸 상자)의 끝 쪽(after=true) 또는 앞쪽에 놓는다 */
async function dragBand(page, axis, i, j, after) {
  const a = await waitStableRect(page, BAND(axis, i)), b = await waitStableRect(page, BAND(axis, j));
  const tx = axis === 'col' ? (after ? b.left + b.width - 3 : b.left + 3) : a.cx, ty = axis === 'row' ? (after ? b.top + b.height - 3 : b.top + 3) : a.cy;
  await page.mouse.move(a.cx, a.cy); await page.mouse.down();
  await page.mouse.move((a.cx + tx) / 2, (a.cy + ty) / 2, { steps: 4 }); await page.mouse.move(tx, ty, { steps: 4 });
  await page.mouse.up();
}
const DATA = { headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y'], ['C', '3', 'z']] };

test('H3-1 열 A 를 C 뒤로 — 모든 tr 칸 + colWidths · highlightCol · 열 색 같이 · ⌘Z 한 번', async ({ page }) => {
  const errs = await setup(page, { ...DATA, highlightCol: 0 });
  await page.evaluate(() => { const b = document.getElementById(window.__id); window.__applyTableColRatio(b, '1:2:3'); window.pushHistory(); });
  const before = await tbl(page);
  await dragBand(page, 'col', 0, 2, true);
  await expect.poll(() => tbl(page)).toEqual({ head: ['내용', '비고', '항목'], body: [['1', 'x', 'A'], ['2', 'y', 'B'], ['3', 'z', 'C']] });
  const ds = await page.evaluate(() => { const d = document.getElementById(window.__id).dataset; return [d.colWidths, d.highlightCol]; });
  expect(ds).toEqual(['2:3:1', '2']);
  // 강조는 칸 위에서도 따라왔다(새 2번 열 = 옛 «항목»)
  expect(await page.evaluate(() => [...document.querySelectorAll(`#${window.__id} [data-tbl-hl]`)].map((c) => c.textContent))).toEqual(['항목', 'A', 'B', 'C']);
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => tbl(page)).toEqual(before);
  expect(errs).toEqual([]);
});

test('H3-2 열 색(colored) 이 열을 따라간다', async ({ page }) => {
  const errs = await setup(page, DATA);
  await page.evaluate(() => { const b = document.getElementById(window.__id); window.updateTableBlock(b.id, { style: 'colored', colBgs: ['#111111', '#222222', '#333333'] }); });
  await page.waitForFunction(() => document.querySelectorAll(`#ss-handles-overlay > .grd-headband[data-tbl-for="${window.__id}"]`).length > 0);
  await dragBand(page, 'col', 2, 0, false);
  await expect.poll(() => page.evaluate(() => document.getElementById(window.__id).dataset.colBgs)).toBe('#333333,#111111,#222222');
  expect(errs).toEqual([]);
});

test('H3-3 행 1 을 3 뒤로 — tr 과 행별 높이가 같이 · ⌘Z 한 번', async ({ page }) => {
  const errs = await setup(page, DATA);
  await page.evaluate(() => { document.querySelector(`#${window.__id} tbody tr`).style.height = '77px'; window.pushHistory(); });
  await dragBand(page, 'row', 0, 2, true);
  await expect.poll(() => tbl(page)).toEqual({ head: ['항목', '내용', '비고'], body: [['B', '2', 'y'], ['C', '3', 'z'], ['A', '1', 'x']] });
  expect(await page.evaluate(() => [...document.querySelectorAll(`#${window.__id} tbody tr`)].map((t) => t.style.height))).toEqual(['', '', '77px']);
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => tbl(page).then((t) => t.body[0][0])).toBe('A');
  expect(errs).toEqual([]);
});

test('H3-4 병합 걸침 = 거절 + 알림 · 표 무변', async ({ page }) => {
  const errs = await setup(page, DATA);
  await page.evaluate(() => { const tds = document.querySelectorAll(`#${window.__id} tbody tr:nth-child(2) td`); tds[1].colSpan = 2; tds[2].remove(); });
  const before = await tbl(page);
  await dragBand(page, 'col', 0, 2, true);
  await expect.poll(() => toast(page)).toContain('병합');
  expect(await tbl(page)).toEqual(before);
  expect(errs).toEqual([]);
});
