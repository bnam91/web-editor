/* table-handles-plus.dom.spec.js — 0.9.14 블럭 통일 T2 H1 «표 캔버스 ＋»(BRIEF-T2 · 대성).
 * 자: 표 블럭이 골라지면 #grd-plus-layer 에 .ln-add-btn 둘(data-tbl-add="col|row") — 오른쪽 = 열 끝 추가 · 아래 = 행 끝 추가.
 *   누르면 패널 ±(#tbl-col-plus · #tbl-row-plus)와 «같은 함수» · ⌘Z 한 번에 원래대로 · 상한 열 32 / 행 500 = 흐림(disabled).
 *   ⛔.grd-add-btn 을 쓰지 않는다(문서 전체 개수를 세는 시험) · #canvas 밖 층이라 저장에 안 샌다 · 풀리면 걷힌다.
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js table-handles-plus --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

async function setup(page, opts) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (o) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec); window.addTableBlock(o);
    window.__id = sec.querySelector('.table-block').id; window.selectBlock(window.__id);
    document.getElementById(window.__id).scrollIntoView({ block: 'center' });
  }, opts);
  await page.waitForFunction(() => document.querySelectorAll(`#grd-plus-layer > .ln-add-btn[data-tbl-for="${window.__id}"]`).length === 2, null, { timeout: 5000 });
  return errs;
}
const PLUS = (axis) => `#grd-plus-layer > .ln-add-btn[data-tbl-add="${axis}"]`;
const size = (page) => page.evaluate(() => { const b = document.getElementById(window.__id); return { cols: b.querySelectorAll('thead th').length, rows: b.querySelectorAll('tbody tr').length, bodyCols: b.querySelector('tbody tr').children.length }; });
async function clickPlus(page, axis) {
  const rc = await waitStableRect(page, PLUS(axis));
  const hit = await page.evaluate(([x, y, s]) => { const e = document.elementFromPoint(x, y); return e === document.querySelector(s) ? true : `${e?.tagName}.${e?.className}#${e?.id}`; }, [rc.cx, rc.cy, PLUS(axis)]);
  expect(hit, `전제 — ${axis} ＋ 가운데가 ＋ 자신`).toBe(true);
  await page.mouse.click(rc.cx, rc.cy);
}
const DATA = { headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y']] };

test('H1-1 오른쪽 ＋ = 열 끝 추가(헤더·본문 같이) · 블럭 오른쪽 바깥 · ⌘Z 한 번', async ({ page }) => {
  const errs = await setup(page, DATA);
  await waitStableRect(page, PLUS('col'));   // 배율 맞추기·패널 그리기가 끝난 뒤에 잰다
  const geo = await page.evaluate(() => { const b = document.getElementById(window.__id).getBoundingClientRect(), p = document.querySelector('#grd-plus-layer > .ln-add-btn[data-tbl-add="col"]').getBoundingClientRect(); return { right: p.left >= b.right, midY: Math.abs((p.top + p.bottom) / 2 - (b.top + b.bottom) / 2) < 3 }; });
  expect(geo).toEqual({ right: true, midY: true });
  await clickPlus(page, 'col');
  await expect.poll(() => size(page)).toEqual({ cols: 4, rows: 2, bodyCols: 4 });
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => size(page)).toEqual({ cols: 3, rows: 2, bodyCols: 3 });
  expect(errs).toEqual([]);
});

test('H1-2 아래 ＋ = 행 끝 추가 · ⌘Z 한 번', async ({ page }) => {
  const errs = await setup(page, DATA);
  await clickPlus(page, 'row');
  await expect.poll(() => size(page)).toEqual({ cols: 3, rows: 3, bodyCols: 3 });
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => size(page)).toEqual({ cols: 3, rows: 2, bodyCols: 3 });
  expect(errs).toEqual([]);
});

test('H1-3 상한 — 열 32 면 오른쪽 ＋ 흐림 · 행 500 이면 아래 ＋ 흐림', async ({ page }) => {
  const errs = await setup(page, { cols: 32, rowCount: 500 });
  await expect.poll(() => page.evaluate(([c, r]) => [document.querySelector(c).disabled, document.querySelector(r).disabled], [PLUS('col'), PLUS('row')])).toEqual([true, true]);
  expect(errs).toEqual([]);
});

test('H1-4 풀리면 걷힘 · .grd-add-btn 0 · 저장 HTML 에 안 샘', async ({ page }) => {
  const errs = await setup(page, DATA);
  expect(await page.evaluate(() => document.querySelectorAll('.grd-add-btn').length)).toBe(0);
  expect(await page.evaluate(() => document.getElementById('canvas').querySelector('[data-tbl-add]'))).toBe(null);
  await page.evaluate(() => window.deselectAll());
  await page.waitForFunction(() => !document.querySelector('#grd-plus-layer > [data-tbl-add]'), null, { timeout: 3000 });
  expect(errs).toEqual([]);
});
