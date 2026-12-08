/* table-handles-gutter.dom.spec.js — 0.9.14 블럭 통일 T2 H4 «칸 경계 끌기»(BRIEF-T2 · 대성).
 * 자: 열 사이 경계(.tbl-gutter[data-axis=col]) 끌기 = 이웃 두 열 폭 — 지금 «비율» 키(colWidths)에 쓴다(다른 열 무변).
 *   행 아래 경계(.tbl-gutter[data-axis=row]) 끌기 = 그 행 높이 — 지금 «행별 높이»(tr 인라인 height)에 쓴다. ⌘Z 한 번.
 *   500행이면 보이는 행만 손잡이(행 띠·행 경계가 500개 서지 않는다).
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js table-handles-gutter --workers=1 */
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
    document.getElementById(window.__id).scrollIntoView({ block: 'start' });
    window.selectBlock(window.__id);
  }, opts);
  await page.waitForFunction(() => document.querySelectorAll(`#ss-handles-overlay > [data-tbl-for="${window.__id}"]`).length > 0, null, { timeout: 5000 });
  return errs;
}
const GUT = (axis, i) => `#ss-handles-overlay > .tbl-gutter[data-axis="${axis}"][data-i="${i}"]`;
async function dragBy(page, sel, dx, dy, atTop, measure) {
  const r0 = await waitStableRect(page, sel);
  const m = measure ? await measure() : null;   // 기준값은 누르기 바로 앞에서 잰다(배치가 늦게 자리 잡는다)
  // 열 거터 한가운데는 행 경계와 겹칠 수 있다(뒤에 선 행 거터가 위) — 열은 위 끝(헤더 칸 높이)에서 잡는다
  const r = atTop ? { ...r0, cy: r0.top + 10 } : r0;
  await page.mouse.move(r.cx, r.cy); await page.mouse.down();
  await page.mouse.move(r.cx + dx / 2, r.cy + dy / 2, { steps: 3 }); await page.mouse.move(r.cx + dx, r.cy + dy, { steps: 3 });
  await page.mouse.up();
  return m;
}
const widths = (page) => page.evaluate(() => [...document.querySelectorAll(`#${window.__id} thead th`)].map((c) => Math.round(c.getBoundingClientRect().width)));
const DATA = { headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y'], ['C', '3', 'z']] };

test('H4-1 열 경계 0 을 오른쪽 40px — A 넓어지고 B 좁아짐 · C 무변 · colWidths 에 씀 · ⌘Z 한 번', async ({ page }) => {
  const errs = await setup(page, DATA);
  const z = await page.evaluate(() => (window.currentZoom || 40) / 100);
  const w0 = await dragBy(page, GUT('col', 0), 40, 0, true, () => widths(page));
  await expect.poll(() => widths(page).then((w) => [Math.abs(w[0] - w0[0] - 40) <= 2, Math.abs(w0[1] - w[1] - 40) <= 2, Math.abs(w[2] - w0[2]) <= 1])).toEqual([true, true, true]);
  const cw = await page.evaluate(() => document.getElementById(window.__id).dataset.colWidths);
  expect(cw.split(':').length).toBe(3);
  expect(z).toBeGreaterThan(0);
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => widths(page).then((w) => w.map((x, k) => Math.abs(x - w0[k]) <= 1))).toEqual([true, true, true]);
  expect(errs).toEqual([]);
});

test('H4-2 행 경계 0 을 아래로 30px — 그 행만 높아짐(tr 인라인 height) · ⌘Z 한 번', async ({ page }) => {
  const errs = await setup(page, DATA);
  const h = () => page.evaluate(() => [...document.querySelectorAll(`#${window.__id} tbody tr`)].map((t) => Math.round(t.getBoundingClientRect().height)));
  const z = await page.evaluate(() => (window.currentZoom || 40) / 100);
  const h0 = await dragBy(page, GUT('row', 0), 0, 30, false, h);
  await expect.poll(() => h().then((x) => [Math.abs(x[0] - h0[0] - 30) <= 2, x[1] === h0[1], x[2] === h0[2]])).toEqual([true, true, true]);
  expect(await page.evaluate(() => document.querySelector(`#${window.__id} tbody tr`).style.height)).toBe(Math.round((h0[0] + 30) / z) + 'px');
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => h()).toEqual(h0);
  expect(errs).toEqual([]);
});

test('H4-3 500행 — 행 띠·행 경계는 보이는 행만', async ({ page }) => {
  const errs = await setup(page, { cols: 3, rowCount: 500 });
  // 보이는 만큼만 — 띠 수 = 화면(#canvas-area)과 겹치는 본문 행 수(500 이 아니다) · 한 번에 재고 rAF 가 따라올 때까지 기다린다
  const snap = () => page.evaluate(() => {
    const a = document.getElementById('canvas-area').getBoundingClientRect();
    const vis = [...document.querySelectorAll(`#${window.__id} tbody tr`)].filter((t) => { const r = t.getBoundingClientRect(); return r.bottom >= a.top && r.top <= a.bottom; }).length;
    const band = document.querySelectorAll(`#ss-handles-overlay > .grd-headband[data-axis="row"][data-tbl-for="${window.__id}"]`).length;
    const gut = document.querySelectorAll(`#ss-handles-overlay > .tbl-gutter[data-axis="row"][data-tbl-for="${window.__id}"]`).length;
    return { ok: band > 0 && band < 500 && Math.abs(band - vis) <= 1 && gut <= band, band, vis, gut };
  });
  await expect.poll(() => snap().then((x) => x.ok), { message: 'band = 보이는 행 수' }).toBe(true);
  expect(errs).toEqual([]);
});
