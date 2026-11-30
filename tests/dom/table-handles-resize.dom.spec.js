/* table-handles-resize.dom.spec.js — 0.9.14 블럭 통일 T2 H5 «모서리·변 손잡이»(BRIEF-T2 · 대성).
 * 자: 표가 골라지면 #ss-handles-overlay 에 .grd-overlay-handle 일곱(nw ne sw se e w s · data-tbl-resize-dir).
 *   좌우 = 블럭 폭 — 새 키 data-table-w(모델 px) 하나 · 키 없으면 100% = 옛 그대로 · ⌘Z 한 번.
 *   아래 = 본문 행 높이를 고르게(행마다 같은 만큼).
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js table-handles-resize --workers=1 */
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
  await page.waitForFunction(() => document.querySelectorAll(`#ss-handles-overlay > .grd-overlay-handle[data-tbl-for="${window.__id}"]`).length === 7, null, { timeout: 5000 });
  return errs;
}
const H = (d) => `#ss-handles-overlay > .grd-overlay-handle[data-tbl-resize-dir="${d}"]`;
async function dragBy(page, sel, dx, dy, measure) {
  const r = await waitStableRect(page, sel);
  const m = measure ? await measure() : null;   // 기준값은 누르기 바로 앞에서 잰다(배치가 늦게 자리 잡는다)
  await page.mouse.move(r.cx, r.cy); await page.mouse.down();
  await page.mouse.move(r.cx + dx / 2, r.cy + dy / 2, { steps: 3 }); await page.mouse.move(r.cx + dx, r.cy + dy, { steps: 3 });
  await page.mouse.up();
  return m;
}
const box = (page) => page.evaluate(() => { const b = document.getElementById(window.__id); return { w: Math.round(b.getBoundingClientRect().width), key: b.dataset.tableW ?? null, style: b.style.width }; });
const DATA = { headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y']] };

test('H5-1 손잡이 일곱이 블럭 모서리·변에 · 옛 표 = 키 없음 · 폭 100%', async ({ page }) => {
  const errs = await setup(page, DATA);
  const g = await page.evaluate(() => {
    const b = document.getElementById(window.__id).getBoundingClientRect();
    const c = (d) => { const r = document.querySelector(`#ss-handles-overlay > .grd-overlay-handle[data-tbl-resize-dir="${d}"]`).getBoundingClientRect(); return [Math.round((r.left + r.right) / 2 - b.left) + 0, Math.round((r.top + r.bottom) / 2 - b.top) + 0]; };   // + 0 = -0 걷기
    return { se: c('se'), nw: c('nw'), w: Math.round(b.width), h: Math.round(b.height) };
  });
  expect(g.nw).toEqual([0, 0]);
  expect(g.se).toEqual([g.w, g.h]);
  expect((await box(page)).key).toBe(null);
  expect(errs).toEqual([]);
});

test('H5-2 오른쪽 변을 왼쪽 100px — 폭이 줄고 data-table-w 에 씀 · ⌘Z 한 번에 키 없음', async ({ page }) => {
  const errs = await setup(page, DATA);
  const z = await page.evaluate(() => (window.currentZoom || 40) / 100);
  const b0 = await dragBy(page, H('e'), -100, 0, () => box(page));
  await expect.poll(() => box(page).then((b) => Math.abs(b.w - (b0.w - 100)) <= 2)).toBe(true);
  const b1 = await box(page);
  expect(Math.abs(Number(b1.key) - (b0.w - 100) / z) <= 2).toBe(true);
  expect(b1.style).toBe(b1.key + 'px');
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => box(page)).toEqual(b0);
  expect(errs).toEqual([]);
});

test('H5-3 아래 변을 아래로 40px — 본문 행 둘이 20px 씩', async ({ page }) => {
  const errs = await setup(page, DATA);
  const h = () => page.evaluate(() => [...document.querySelectorAll(`#${window.__id} tbody tr`)].map((t) => Math.round(t.getBoundingClientRect().height)));
  const h0 = await dragBy(page, H('s'), 0, 40, h);
  await expect.poll(() => h().then((x) => x.map((v, k) => Math.abs(v - h0[k] - 20) <= 2))).toEqual([true, true]);
  expect(errs).toEqual([]);
});

/* 0.9.14 304 TABLE-ROW-MIN-HEIGHT-VALUE-MISMATCH-01(대성 297③ 곁) — 행 최소 높이(글+안쪽 여백)보다 줄이면 tr 인라인은 작은 값, 화면은 최소 그대로였다(값 ≠ 화면 · 저장·Figma 가 거짓 값을 든다).
   기대: 놓은 뒤 tr 인라인 height = 그려진 높이(±1). 위 = 아래 변 손잡이(고르게) · 아래 = 행 사이 거터(그 행 하나). */
const rowsInlineVsDrawn = (page) => page.evaluate(() => [...document.querySelectorAll(`#${window.__id} tbody tr`)].map((t) => ({ inl: t.style.height ? parseFloat(t.style.height) : null, drawn: Math.round(t.getBoundingClientRect().height) })));
test('H5-4 [304] 아래 변을 위로 80px(최소보다 작게) — 놓은 뒤 행 인라인 높이 = 그려진 높이', async ({ page }) => {
  const errs = await setup(page, DATA);
  const r0 = await dragBy(page, H('s'), 0, -80, () => rowsInlineVsDrawn(page));
  await expect.poll(async () => (await rowsInlineVsDrawn(page)).every((x) => x.inl !== null), { message: '[전제] 손잡이가 행 높이를 썼다' }).toBe(true);
  const r1 = await rowsInlineVsDrawn(page);
  expect(r1.map((x) => x.drawn), '[전제] 최소에 막혀 화면은 안 줄었다(이 장면이 그 판)').toEqual(r0.map((x) => x.drawn));
  expect(r1.map((x) => Math.abs(x.inl - x.drawn) <= 1), `값 = 화면 ${JSON.stringify(r1)}`).toEqual(r1.map(() => true));
  expect(errs).toEqual([]);
});
test('H4-r [304] 행 사이 거터를 위로 80px(최소보다 작게) — 그 행 인라인 = 그려진 높이', async ({ page }) => {
  const errs = await setup(page, DATA);
  const G = '#ss-handles-overlay > .tbl-gutter[data-axis="row"][data-i="0"]';
  await dragBy(page, G, 0, -80);
  await expect.poll(async () => (await rowsInlineVsDrawn(page))[0].inl !== null, { message: '[전제] 거터가 첫 행 높이를 썼다' }).toBe(true);
  const r = (await rowsInlineVsDrawn(page))[0];
  expect(Math.abs(r.inl - r.drawn) <= 1, `값 = 화면 ${JSON.stringify(r)}`).toBe(true);
  expect(errs).toEqual([]);
});
