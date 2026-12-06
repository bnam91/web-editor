/* grid-cell-linebar-undo.dom.spec.js — GRID-CELL-LINEBAR-UNDO-01(미카사 113 D9 · 지디 · 탑-fill)
 *   그리드 칸 줄 진짜 클릭 → 줄바 «줄 복사»(2줄 · 활성 li1) → 줄바 − 로 지움(1줄) → ⌘Z
 *   기대: 줄 2 로 돌아옴 + 지우기 전 활성 줄(li1)이 다시 활성 + 줄바(#grd-line-del-btn) 보임 · 고른 블럭 유지
 *   옛(바탕 9c17a2c68 = 열차 739444fa7 · 대성 지혜맥 가름): ⌘Z 뒤 {bar false · active null · lines 2}
 *     까닭 = history.js _captureSelection 이 { blockIds } 만 찍음 → ⌘Z 가 캔버스를 갈아 끼워 새 블럭 노드 · 활성 줄 WeakMap(prop-grid.js _grdActiveLine) 은 옛 노드 몫
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/grid-cell-linebar-undo.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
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
  await page.waitForSelector('#panel-right #grd-line-del-btn', { timeout: 10000 });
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
