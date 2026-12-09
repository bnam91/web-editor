/* grid-cell-linebar-undo.dom.spec.js — GRID-CELL-LINEBAR-UNDO-01(미카사 113 D9 · 지디 · 탑-fill)
 *   그리드 칸 줄 진짜 클릭 → 줄바 «줄 복사»(2줄 · 활성 li1) → 줄바 − 로 지움(1줄) → ⌘Z
 *   기대: 줄 2 로 돌아옴 + 지우기 전 활성 줄(li1)이 다시 활성 + 줄바(#grd-line-del-btn) 보임 · 고른 블럭 유지
 *   옛(바탕 9c17a2c68 = 열차 739444fa7 · 대성 지혜맥 가름): ⌘Z 뒤 {bar false · active null · lines 2}
 *     까닭 = history.js _captureSelection 이 { blockIds } 만 찍음 → ⌘Z 가 캔버스를 갈아 끼워 새 블럭 노드 · 활성 줄 WeakMap(prop-grid.js _grdActiveLine) 은 옛 노드 몫
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/grid-cell-linebar-undo.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { showAny } = require('./_grid-comp.js');   // ② f2 켬: 그 칸이 보이는 탭을 DOM 탐침으로 가려 보이게(Component·Grid 절로 옮긴 칸 · 기대만 바꿈)
const f2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));

test('U1 칸 줄 지움 → ⌘Z = 줄 2 · 활성 줄 li1 · 줄바 보임 · 블럭 고름 유지', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    window.addGridBlock(); window.applyZoom?.(100); window.deselectAll(); window.clearHistory?.();
  });
  await f2(page);
  const G = await page.evaluate(() => '#' + document.querySelector('#canvas .grid-block').id);
  const line = `${G} .grd-cell[data-r="0"][data-c="0"] [data-npath], ${G} .grd-cell[data-r="0"][data-c="0"] .grd-line`;
  const r = await waitStableRect(page, line); await page.mouse.click(r.cx, r.cy); await f2(page); await page.mouse.click(r.cx, r.cy); await f2(page);   // 사람 길 = 블럭 → 줄
  await showAny(page, '#grd-line-del-btn');
  await page.click('#panel-right #grd-line-dup-btn'); await f2(page);
  const st = () => page.evaluate((G) => { const b = document.querySelector(G), m = window.getGridModel(b), a = window.grdGetActiveLine(b);
    return { bar: !!document.querySelector('#panel-right #grd-line-del-btn'), active: a ? { r: a.r, c: a.c, li: a.li } : null, lines: (m.cells?.[0]?.[0]?.lines || m.cols[0].lines).length, sel: b.classList.contains('selected') }; }, G);
  const s0 = await st();
  expect(s0, '[전제] 줄 복사 뒤 = 2줄 · 활성 li1 · 줄바').toEqual({ bar: true, active: { r: 0, c: 0, li: 1 }, lines: 2, sel: true });
  await page.click('#panel-right #grd-line-del-btn'); await f2(page);
  expect((await st()).lines, '[전제] − 로 1줄').toBe(1);
  await page.keyboard.press('Meta+z');
  await expect.poll(st, { timeout: 5000, message: 'U1 ⌘Z 뒤 = 지우기 전 활성 줄 · 줄바 · 블럭 고름' }).toEqual({ bar: true, active: { r: 0, c: 0, li: 1 }, lines: 2, sel: true });
  expect(errs).toEqual([]);
});

/* ── GRID-CELL-LINEBAR-UNDO-01 덧(미카사 115 ◑ L1·L4 · 지디 · 탑-fill) — 고름 꼴을 바꾼(블럭↔줄) 뒤 «첫» 편집 ⌘Z
 *   기대(Figma): ⌘Z 뒤 고름 = 그 편집 «직전» 고름. 옛(3e0cb1c0f · 미카사 GRADE-0914a-115): L1 = 줄바 사라짐 · L4 = 줄바 뜸 · 두 번째 편집부터는 맞음
 *   까닭 = 되돌아갈 칸(꼭대기)의 selection 이 그 칸을 «찍을 때» 고름(그리드 넣을 때 = 블럭 · 줄 고른 때 = 줄)이라 */
async function lbScene(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    window.addGridBlock(); window.applyZoom?.(100); window.clearHistory?.(); window.deselectAll();   // ★첫 칸 = 그리드 넣은 때(블럭 고름) — 사람 길과 같은 «앞 칸 고름»(⛔고름 없는 첫 칸이면 ⌘Z 가 누른 순간 고름으로 폴백해 이 꼴을 못 밟는다 · 첫 판 trace)
  });
  await f2(page);
  const G = await page.evaluate(() => '#' + document.querySelector('#canvas .grid-block').id);
  const line = `${G} .grd-cell[data-r="0"][data-c="0"] [data-npath], ${G} .grd-cell[data-r="0"][data-c="0"] .grd-line`;
  const st = () => page.evaluate((G) => { const b = document.querySelector(G), a = window.grdGetActiveLine(b);
    return { bar: !!document.querySelector('#panel-right #grd-line-del-btn'), active: a ? { r: a.r, c: a.c, li: a.li } : null, sel: b.classList.contains('selected') }; }, G);
  return { errs, G, line, st };
}

test('L1 줄 고름 → «첫» 글 편집 → ⌘Z = 글 돌아옴 · 줄바·활성 li0 그대로', async ({ page }) => {
  const { errs, G, line, st } = await lbScene(page);
  const r = await waitStableRect(page, line); await page.mouse.click(r.cx, r.cy); await f2(page); await page.mouse.click(r.cx, r.cy); await f2(page);   // 블럭 → 줄
  await showAny(page, '#grd-line-del-btn');
  expect(await st(), '[전제] 줄 고름 = 줄바 · 활성 li0').toEqual({ bar: true, active: { r: 0, c: 0, li: 0 }, sel: true });
  const txt = () => page.evaluate((G) => document.querySelector(`${G} .grd-cell[data-r="0"][data-c="0"]`).textContent.trim(), G);
  const t0 = await txt();
  const r2 = await waitStableRect(page, line); await page.mouse.dblclick(r2.cx, r2.cy); await f2(page);   // 사람 길 = 줄 더블클릭 → 글 편집
  await page.keyboard.press('End'); await page.keyboard.type('L1 changed'); await page.keyboard.press('Escape'); await f2(page);
  expect(await txt(), '[전제] 글 바뀜').toContain('L1 changed');
  expect(await st(), '[전제] 편집 뒤 줄바 · 활성 li0 그대로').toEqual({ bar: true, active: { r: 0, c: 0, li: 0 }, sel: true });
  await page.keyboard.press('Meta+z');
  await expect.poll(txt, { timeout: 5000, message: 'L1 ⌘Z = 글 돌아옴' }).toBe(t0);
  await expect.poll(st, { timeout: 5000, message: 'L1 ⌘Z 뒤 고름 = 편집 직전(줄 · 줄바 · 활성 li0)' }).toEqual({ bar: true, active: { r: 0, c: 0, li: 0 }, sel: true });
  expect(errs).toEqual([]);
});

test('L4 줄 고름·글 편집 뒤 블럭 고름 → «첫» 편집(열 간격) → ⌘Z = 간격 돌아옴 · 블럭 고름(줄바 안 뜸)', async ({ page }) => {
  const { errs, G, line, st } = await lbScene(page);
  const r = await waitStableRect(page, line); await page.mouse.click(r.cx, r.cy); await f2(page); await page.mouse.click(r.cx, r.cy); await f2(page);   // 블럭 → 줄
  await showAny(page, '#grd-line-del-btn');
  const r2 = await waitStableRect(page, line); await page.mouse.dblclick(r2.cx, r2.cy); await f2(page);   // 줄 고름에서 글 편집 한 번 = 꼭대기 칸이 «줄 고름»으로 찍힘(미카사 GRADE L4 는 L1~L3 뒤라 그 꼴)
  await page.keyboard.press('End'); await page.keyboard.type('L4'); await page.keyboard.press('Escape'); await f2(page);
  await page.keyboard.press('Escape'); await f2(page); await page.keyboard.press('Escape'); await f2(page);   // 사람 길 = Esc 둘 → 고름 풀림
  await page.evaluate((G) => document.querySelector(G).scrollIntoView({ block: "center" }), G); await f2(page);   // 글 편집 뒤 캔버스가 굴러 블럭이 창 밖(탐침 261207: top −987 · 클릭 = 빈 곳 → 고름 0) — 사람은 굴려 되돌린 뒤 누름
  const rb = await waitStableRect(page, G); await page.mouse.click(rb.left + 4, rb.top + 4); await f2(page);   // 블럭 진짜 클릭 1 = 블럭 고름 — 칸 밖 안쪽 귀퉁이(grid-col-gap-negative-t602 openPanel 과 같은 점 · 가운데는 칸이라 줄/칸 고름 → 간격 칸 안 뜸 · 탐침 둘)
  await page.waitForSelector('#panel-right #grd-col-gap-number', { timeout: 10000 });
  expect(await st(), '[전제] 블럭 고름 = 줄바 없음 · 활성 null').toEqual({ bar: false, active: null, sel: true });
  const gap = () => page.evaluate((G) => document.querySelector(G).dataset.colGap ?? null, G);
  const g0 = await gap();
  await page.fill('#panel-right #grd-col-gap-number', '40'); await page.keyboard.press('Enter'); await f2(page);
  expect(await gap(), '[전제] 열 간격 40').toBe('40');
  expect(await st(), '[전제] 편집 뒤 블럭 고름 그대로').toEqual({ bar: false, active: null, sel: true });
  await page.keyboard.press('Meta+z');
  await expect.poll(gap, { timeout: 5000, message: 'L4 ⌘Z = 간격 돌아옴' }).toBe(g0);
  await expect.poll(st, { timeout: 5000, message: 'L4 ⌘Z 뒤 고름 = 편집 직전(블럭 · 줄바 없음)' }).toEqual({ bar: false, active: null, sel: true });
  expect(errs).toEqual([]);
});
