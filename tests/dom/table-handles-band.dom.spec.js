/* table-handles-band.dom.spec.js — 0.9.14 블럭 통일 T2 H2 «표 머리띠»(BRIEF-T2 · 대성).
 * 자: 표가 골라지면 #ss-handles-overlay 에 .grd-headband — 위 = 열(A·B·C…) · 왼 = 본문 행(1·2·3…) · data-tbl-for = 표 id.
 *   띠를 누르면 그 띠가 «골림»(선택색) + 칸 고르기 문(window.tblSelectRect · T1)으로 그 열/행 본문 칸을 고른다.
 *   고른 띠에서 ⌫/Delete = 그 열/행 지움(표 블럭은 남음) · ⌘Z 한 번 · 마지막 1 지킴 · 열의 병합 걸침 = 시트 꼴(합친 칸이 줄어듦 · 193 회송) · 행의 rowspan 걸침 = 거절+알림.
 *   열을 지우면 열 번호로 읽는 저장 키(colWidths · highlightCol)가 같이 당겨진다.
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js table-handles-band --workers=1 */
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
async function tapBand(page, axis, i) {
  const rc = await waitStableRect(page, BAND(axis, i));
  await page.mouse.click(rc.cx, rc.cy);
  await page.waitForFunction((s) => document.querySelector(s)?.classList.contains('is-picked'), BAND(axis, i), { timeout: 3000 });
}
const DATA = { headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y']] };

test('H2-1 띠 수·자리 — 열 A·B·C 는 블럭 위 · 행 1·2 는 블럭 왼쪽 · 저장 HTML 밖', async ({ page }) => {
  const errs = await setup(page, DATA);
  const g = await page.evaluate(() => {
    const b = document.getElementById(window.__id).getBoundingClientRect();
    const bands = [...document.querySelectorAll(`#ss-handles-overlay > .grd-headband[data-tbl-for="${window.__id}"]`)];
    const col = bands.filter((x) => x.dataset.axis === 'col'), row = bands.filter((x) => x.dataset.axis === 'row');
    return { col: col.map((x) => x.textContent), row: row.map((x) => x.textContent),
      above: col.every((x) => x.getBoundingClientRect().bottom <= b.top), left: row.every((x) => x.getBoundingClientRect().right <= b.left),
      leak: !!document.getElementById('canvas').querySelector('.grd-headband') };
  });
  expect(g).toEqual({ col: ['A', 'B', 'C'], row: ['1', '2'], above: true, left: true, leak: false });
  await page.evaluate(() => window.deselectAll());
  await page.waitForFunction(() => !document.querySelector('#ss-handles-overlay > [data-tbl-for]'), null, { timeout: 3000 });
  expect(errs).toEqual([]);
});

test('H2-2 열 띠 누름 → 그 열 본문 칸 고름(T1 문) · ⌫ = 그 열 지움(표는 남음) · ⌘Z 한 번', async ({ page }) => {
  const errs = await setup(page, DATA);
  const before = await tbl(page);
  await tapBand(page, 'col', 1);
  expect(await page.evaluate(() => [...document.querySelectorAll(`#${window.__id} td.cell-selected`)].map((c) => c.textContent))).toEqual(['1', '2']);
  await page.keyboard.press('Backspace');
  await expect.poll(() => tbl(page)).toEqual({ head: ['항목', '비고'], body: [['A', 'x'], ['B', 'y']] });
  expect(await page.evaluate(() => !!document.getElementById(window.__id))).toBe(true);
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => tbl(page)).toEqual(before);
  expect(errs).toEqual([]);
});

test('H2-3 행 띠 누름 → Delete = 그 행 지움 · ⌘Z 한 번', async ({ page }) => {
  const errs = await setup(page, DATA);
  const before = await tbl(page);
  await tapBand(page, 'row', 0);
  await page.keyboard.press('Delete');
  await expect.poll(() => tbl(page)).toEqual({ head: ['항목', '내용', '비고'], body: [['B', '2', 'y']] });
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => tbl(page)).toEqual(before);
  expect(errs).toEqual([]);
});

test('H2-4 병합 걸침 — 열 = 시트 꼴(합친 칸이 한 열 줄고 글 남음 · 193 회송) · rowspan 걸친 행 = 거절 · 표 무변', async ({ page }) => {
  const errs = await setup(page, DATA);
  await page.evaluate(() => { const tds = document.querySelectorAll(`#${window.__id} tbody tr:first-child td`); tds[1].colSpan = 2; tds[2].remove(); });
  let before;
  await tapBand(page, 'col', 2);
  await page.keyboard.press('Backspace');
  /* 193 회송(미카사 36판 B ✘5 · 지디 261201) — 옛: 거절 · 표 무변 → 새: 본문 colspan 2(1~2열)가 한 열 줄어 풀림 · 글 «1» 남음 · C 열만 사라짐 */
  await expect.poll(() => tbl(page).then((t) => [t.head, t.body])).toEqual([['항목', '내용'], [['A', '1'], ['B', '2']]]);
  expect(await page.evaluate(() => document.querySelector(`#${window.__id} tbody tr:first-child td:nth-child(2)`).colSpan)).toBe(1);
  await page.evaluate(() => { const r = document.querySelectorAll(`#${window.__id} tbody tr`); const a = r[0].children[0]; a.rowSpan = 2; r[1].children[0].remove(); });
  before = await tbl(page);
  await page.evaluate(() => window.selectBlock(window.__id));   // ★기대 바뀜(0.9.15 표 ⌫ 범위 · 지디 261202 Figma 기준) — 띠 ⌫ 로 열을 지우면 표 고름도 풀린다 → 다음 띠를 누르려면 표를 다시 고름
  await page.waitForFunction(() => document.querySelectorAll(`#ss-handles-overlay > .grd-headband[data-tbl-for="${window.__id}"]`).length > 0, null, { timeout: 5000 });
  await tapBand(page, 'row', 1);
  await page.keyboard.press('Backspace');
  await expect.poll(() => tbl(page)).toEqual(before);
  await page.evaluate(() => { const ths = document.querySelectorAll(`#${window.__id} thead th`); ths[0].colSpan = 2; ths[1].remove(); window.showToast?.(''); });
  await tapBand(page, 'col', 0);
  await page.keyboard.press('Backspace');
  /* 헤더 합친 칸(0~1열) 안 열 0 ⌫ = 풀림 · 글 «항목» 남음 · 피커와 같은 알림 낱말 */
  await expect.poll(() => toast(page)).toContain('헤더 병합');
  expect(await page.evaluate(() => [...document.querySelectorAll(`#${window.__id} thead th`)].map((th) => [th.textContent, th.colSpan]))).toEqual([['항목', 1]]);
  expect(errs).toEqual([]);
});

test('H2-5 마지막 열/행 지킴', async ({ page }) => {
  const errs = await setup(page, { headers: ['하나'], rows: [['a']] });
  await tapBand(page, 'col', 0);
  await page.keyboard.press('Backspace');
  await expect.poll(() => toast(page)).toContain('마지막');
  await tapBand(page, 'row', 0);
  await page.keyboard.press('Backspace');
  expect(await tbl(page)).toEqual({ head: ['하나'], body: [['a']] });
  expect(errs).toEqual([]);
});

test('H2-6 열 지우면 열 번호 키가 당겨진다 — colWidths 1:2:3 → 2:3 · highlightCol 2 → 1', async ({ page }) => {
  const errs = await setup(page, { ...DATA, highlightCol: 2 });
  await page.evaluate(() => window.__applyTableColRatio(document.getElementById(window.__id), '1:2:3'));
  await tapBand(page, 'col', 0);
  await page.keyboard.press('Backspace');
  await expect.poll(() => page.evaluate(() => { const d = document.getElementById(window.__id).dataset; return [d.colWidths, d.highlightCol]; })).toEqual(['2:3', '1']);
  expect(errs).toEqual([]);
});
