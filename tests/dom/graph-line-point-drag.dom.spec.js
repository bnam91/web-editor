/* graph-line-point-drag.dom.spec.js — 78 GRAPH-LINE-POINT-DRAG-01(현빈 261124 · 11747 «추천대로» GO · 쟝 추천 ~/JJ-78-REC.md ⓐ)
 *   꺾은선 그래프: 블럭 고름 → 점 한 번 눌러 고름(런타임 표식 grb-point-cell-selected · 저장 0) → 고른 점 위아래 끌기 = items[i].value(새 저장 키 0)
 *   정수 맞춤 · ⇧ = 자유(정수 아님) · 끄는 동안 축 눈금 고정(다른 점 자리 무변) · 놓으면 다시 맞춤 · 0 밑 막음 · 놓을 때 한 번 씀 = ⌘Z 한 칸 · 꺾은선만.
 *   몸 = 값 라벨 개별 드래그(1017t1f5 · graph-line-vlabel-drag-1017t1f5 spec)와 같은 꼴 · 그 spec 이 [음성] 지킴.
 *   P1 점 고름(블럭 그대로 · 그 점만)  P2 고른 점 위로 Δ → value = 끌기 전 + Δ/1값px 반올림 · 다른 항목 무변 · 패널 그 줄 값 같음
 *   P3 ⌘Z 한 칸(expectOneUndoStep) · ⇧⌘Z 다시  P4 아래로 끝까지 = 0 · 위로 최대 넘김 = 놓은 뒤 축 새로(점 판 안)
 *   P5 ⇧ 끌기 = 정수 아님  P6 끄는 동안 다른 점 화면 자리 무변(축 고정)  P7 [음성] 안 고른 점 끌기 = 값 무변
 *   P8 [음성] 막대 그래프 = 점 끌기 0(표식 0 · 값 무변)  P9 저장 HTML(serializeSectionClone)에 표식 0 · 새 키 0
 * ⛔고정 대기 0 · ⛔아이맥에서 돌리지 않음(대성 srv·인텔). 실행: npx playwright test --config=tests/dom/playwright.dom.config.js graph-line-point-drag --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { expectOneUndoStep } = require('./_history-step.js');

const ITEMS = [{ label: '1월', value: 10 }, { label: '2월', value: 20 }, { label: '3월', value: 40 }, { label: '4월', value: 30 }];
async function setup(page, chartType = 'line') {
  await page.setViewportSize({ width: 1400, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(({ items, chartType }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="lnS" data-section="1" style="background:#fff"><div class="section-hitzone"></div><div class="section-inner" style="padding-left:32px;padding-right:32px;"></div></div>');
    const { row, block } = window.makeGraphBlock();
    block.id = 'lnG'; block.dataset.chartType = chartType; block.dataset.items = JSON.stringify(items);
    document.querySelector('#lnS .section-inner').appendChild(row);
    window.renderGraph(block); window.rebindAll?.(); window.deselectAll?.();
    block.scrollIntoView({ block: 'center' });
  }, { items: ITEMS, chartType });
  await page.waitForFunction(() => document.querySelector('#lnG')?.offsetHeight > 0);
  await waitStableRect(page, '#lnG');
  return errs;
}
const dots = (page) => page.evaluate(() => [...document.querySelectorAll('#lnG .grb-line-point-dot')].map((d) => { const r = d.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }));
const vals = (page) => page.evaluate(() => JSON.parse(document.getElementById('lnG').dataset.items).map((i) => i.value));
const picked = (page) => page.evaluate(() => [...document.querySelectorAll('#lnG .grb-line-point-dot')].map((d) => d.classList.contains('grb-point-cell-selected')));
async function selectBlock(page) {   // 블럭 고르기 = 점·라벨 없는 자리(블럭 왼위 안쪽)
  const r = await page.evaluate(() => { const b = document.getElementById('lnG').getBoundingClientRect(); return { x: b.left + 6, y: b.top + 6 }; });
  await page.mouse.click(r.x, r.y);
  await page.waitForFunction(() => document.getElementById('lnG').classList.contains('selected'), null, { timeout: 3000 });
}
async function pick(page, i) { const d = (await dots(page))[i]; await page.mouse.click(d.x, d.y); await expect.poll(() => picked(page)).toEqual(ITEMS.map((_, k) => k === i)); }
async function drag(page, i, dy, { shift = false, hold } = {}) {
  const d = (await dots(page))[i];
  if (shift) await page.keyboard.down('Shift');
  await page.mouse.move(d.x, d.y); await page.mouse.down();
  for (let k = 1; k <= 6; k++) await page.mouse.move(d.x, d.y + (dy * k) / 6);
  if (hold) await hold();
  await page.mouse.up();
  if (shift) await page.keyboard.up('Shift');
}
/* 1값 = 몇 px(화면) — 값 10 점과 40 점의 세로 차 / 30 (끌기 전 축) */
const pxPerUnit = async (page) => { const d = await dots(page); return (d[0].y - d[2].y) / 30; };

test('P1 블럭 고른 뒤 점 누름 = 그 점만 고름(블럭 그대로)', async ({ page }) => {
  const errs = await setup(page);
  await selectBlock(page);
  expect(await picked(page), '블럭만 고름 = 점 표식 0').toEqual([false, false, false, false]);
  await pick(page, 1);
  expect(await page.evaluate(() => document.getElementById('lnG').classList.contains('selected'))).toBe(true);
  expect(errs).toEqual([]);
});

test('P2 고른 점 위로 Δ = value 정수로 늘어남 · 다른 항목 무변 · 패널 그 줄 값 같음', async ({ page }) => {
  const errs = await setup(page);
  await selectBlock(page); await pick(page, 1);
  const ppu = await pxPerUnit(page);
  await drag(page, 1, -Math.round(ppu * 7.4));
  await expect.poll(() => vals(page)).toEqual([10, 27, 40, 30]);
  const panelV = await page.evaluate(() => [...document.querySelectorAll('#grb-data-list .grb-data-item:not(.grb-seg-item) .grb-data-val-input:not(.grb-data-val2-input)')].map((x) => Number(x.value)));
  if (panelV.length) expect(panelV, '패널 값 칸').toEqual([10, 27, 40, 30]);
  expect(errs).toEqual([]);
});

test('P3 끌기 한 번 = ⌘Z 한 칸 · ⇧⌘Z 다시', async ({ page }) => {
  const errs = await setup(page);
  await selectBlock(page); await pick(page, 1);
  const ppu = await pxPerUnit(page);
  await expectOneUndoStep(page, async () => { await drag(page, 1, -Math.round(ppu * 5)); }, '꺾은선 점 끌기');
  expect(await vals(page)).toEqual([10, 20, 40, 30]);
  await page.keyboard.press('ControlOrMeta+Shift+z');
  await expect.poll(() => vals(page)).toEqual([10, 25, 40, 30]);
  expect(errs).toEqual([]);
});

test('P4 아래로 끝까지 = 0(0 밑 막음) · 위로 최대 넘김 = 놓은 뒤 축 새로(점 판 안)', async ({ page }) => {
  const errs = await setup(page);
  await selectBlock(page); await pick(page, 1);
  await drag(page, 1, 600);
  await expect.poll(() => vals(page)).toEqual([10, 0, 40, 30]);
  await selectBlock(page); await pick(page, 2);
  const ppu = await pxPerUnit(page);
  await drag(page, 2, -Math.round(ppu * 20));
  const v = await vals(page);
  expect(v[2], '최대(40) 넘김').toBeGreaterThan(40);
  const inPlot = await page.evaluate(() => { const b = document.getElementById('lnG').getBoundingClientRect(); return [...document.querySelectorAll('#lnG .grb-line-point-dot')].every((d) => { const r = d.getBoundingClientRect(); return r.top >= b.top - 1 && r.bottom <= b.bottom + 1; }); });
  expect(inPlot, '놓은 뒤 축이 새 최대로 — 점이 블럭 안').toBe(true);
  expect(errs).toEqual([]);
});

test('P5 ⇧ 끌기 = 정수 아님(자유)', async ({ page }) => {
  const errs = await setup(page);
  await selectBlock(page); await pick(page, 1);
  const ppu = await pxPerUnit(page);
  await drag(page, 1, -Math.round(ppu * 3.5), { shift: true });
  const v = (await vals(page))[1];
  expect(v).toBeGreaterThan(20);
  expect(Number.isInteger(v), `⇧ = 자유 → ${v}`).toBe(false);
  expect(errs).toEqual([]);
});

test('P6 끄는 동안 축 고정 — 최대를 넘겨 끌어도 다른 점 화면 자리 무변', async ({ page }) => {
  const errs = await setup(page);
  await selectBlock(page); await pick(page, 2);
  const before = await dots(page);
  const ppu = await pxPerUnit(page);
  let mid = null;
  await drag(page, 2, -Math.round(ppu * 15), { hold: async () => { mid = await dots(page); } });
  for (const k of [0, 1, 3]) expect(Math.abs(mid[k].y - before[k].y), `점 ${k} 끄는 중 자리`).toBeLessThan(1.5);
  expect(errs).toEqual([]);
});

test('P7 [음성] 안 고른 점 끌기 = 값 무변', async ({ page }) => {
  const errs = await setup(page);
  await selectBlock(page);
  await drag(page, 3, -80);
  expect(await vals(page)).toEqual([10, 20, 40, 30]);
  expect(errs).toEqual([]);
});

test('P8 [음성] 막대 그래프 = 점 끌기 0', async ({ page }) => {
  const errs = await setup(page, 'bar-v');
  await selectBlock(page);
  const b = await page.evaluate(() => { const r = document.querySelector('#lnG').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.click(b.x, b.y);
  await page.mouse.move(b.x, b.y); await page.mouse.down(); await page.mouse.move(b.x, b.y - 60); await page.mouse.up();
  expect(await vals(page)).toEqual([10, 20, 40, 30]);
  expect(await page.evaluate(() => document.querySelectorAll('#lnG .grb-point-cell-selected').length)).toBe(0);
  expect(errs).toEqual([]);
});

test('P9 저장 HTML 에 고른 표식 0 · 새 키 0(블럭 dataset · 항목 키)', async ({ page }) => {
  const errs = await setup(page);
  const keys = () => page.evaluate(() => { const b = document.getElementById('lnG');
    return { ds: Object.keys(b.dataset).sort(), it: JSON.parse(b.dataset.items).map((x) => Object.keys(x).sort()) }; });
  const k0 = await keys();
  await selectBlock(page); await pick(page, 1);
  const ppu = await pxPerUnit(page);
  await drag(page, 1, -Math.round(ppu * 4));
  await expect.poll(() => vals(page)).toEqual([10, 24, 40, 30]);
  expect(await page.evaluate(() => window.serializeSectionClone(document.getElementById('lnS')).includes('grb-point-cell-selected')), '저장 HTML 에 표식').toBe(false);
  expect(await keys(), '키 무변').toEqual(k0);
  expect(errs).toEqual([]);
});
