/* frame-grid-9470-colfr.dom.spec.js — 현빈 12895 ③ · 0.9.15 시트 80 · 지디 판정 261207(두 갈래 다)
 *   QA 사본(proj_1796356983227 · ss_y2kfj_rro747o) 저장값: 열 = 357.97fr 334.03fr 1fr ×6 → 새 열 ≈ 너비/698 ≈ 1px(«새 열 너비 0»)
 *   뿌리 둘: ⓐ [+]/피커가 새 열에 «1fr» 를 붙임(frameGridResize) · ⓑ 경계 끌기가 모든 열을 «px 숫자 fr» 로 다시 씀(_onGutterDown)
 *   V1 ⓐ 옛 저장본(357.97fr 334.03fr) [+] 열 = 새 열 너비 ≈ 옛 열 평균(±1px) · 옛 열 글자 그대로
 *   V2 ⓐ [지킴] 옛 저장본 열기 = 바이트 0(읽을 때 다시 쓰기 0 — 넣을 때만)
 *   V3 ⓑ 새 3열(1fr ×3) 경계 0 끌기 +40 = 두 열만 바뀜 · 셋째 열 글자 '1fr' 그대로 · 두 열 fr 합 = 2(px 숫자 아님) · 너비 +40
 *   V4 ⓑ 옛 저장본(357.97fr 334.03fr 1fr) 경계 0 끌기 = 셋째 '1fr' 그대로 · 두 열 합 692 그대로 · 너비 +40
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-colfr.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
/* 사본 rro747o 꼴 그대로(열 글자 · 간격 24 · 너비 860 · 안쪽 20/30) — 칸 = 행 1 */
const QA_COLS = ['357.97fr', '334.03fr'];

async function scene(page, cols) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async (cols) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: cols.length, rows: 1, colGap: 24, rowGap: 24, cellPad: 0 }); const h = document.getElementById(id);
    h.dataset.gridCols = JSON.stringify(cols.map((s) => ({ s }))); window.applyFrameGrid(h);
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window.clearHistory?.();
    return id;
  }, cols);
  await settle(page);
  return { errs, host };
}
async function pickHost(page, host) {
  await page.evaluate((host) => { const h = document.getElementById(host); h.scrollIntoView({ block: 'center' });
    window.deselectAll(); h.closest('.section-block')?.classList.add('selected'); h.classList.add('selected'); window._activeFrame = h; window.showFrameHandles(h); }, host);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-add[data-axis="col"]'));
  await settle(page);
}
const widths = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => k.dataset.gridCell === 'true' && k.dataset.gr === '0')
  .sort((a, b) => a.dataset.gc - b.dataset.gc).map((k) => k.getBoundingClientRect().width), host);
const cols = (page, host) => page.evaluate((host) => window.readFrameGrid(document.getElementById(host)).cols, host);
async function dragGutter(page, i, dx) {
  const r = await waitStableRect(page, `#ss-handles-overlay .fg-gutter[data-axis="col"][data-i="${i}"]`);
  await page.mouse.move(r.cx, r.cy); await page.mouse.down();
  for (let s = 1; s <= 4; s++) await page.mouse.move(r.cx + (dx * s) / 4, r.cy);
  await page.mouse.up(); await frames2(page);
}

test('V1 ⓐ 옛 저장본(357.97fr 334.03fr) [+] 열 = 새 열 ≈ 옛 열 평균 · 옛 열 글자 그대로', async ({ page }) => {
  const s = await scene(page, QA_COLS);
  await pickHost(page, s.host);
  await page.evaluate(() => document.querySelector('#ss-handles-overlay .fg-add[data-axis="col"]').click()); await frames2(page);
  const c = await cols(page, s.host);
  expect(c.length, '[전제] 열 셋').toBe(3);
  expect(c.slice(0, 2), '옛 열 글자 그대로(다시 쓰기 0)').toEqual(QA_COLS);
  const w = await widths(page, s.host);
  expect(Math.abs(w[2] - (w[0] + w[1]) / 2), `★새 열 너비 ${w[2].toFixed(1)} ≈ 옛 평균 ${((w[0] + w[1]) / 2).toFixed(1)}`).toBeLessThanOrEqual(1);
  expect(s.errs).toEqual([]);
});

test('V2 ⓐ [지킴] 옛 저장본 열기 = 바이트 0', async ({ page }) => {
  const s = await scene(page, [...QA_COLS, '1fr']);
  const r = await page.evaluate((host) => {
    const h = document.getElementById(host), sec = h.closest('.section-block'), html = h.outerHTML;
    h.remove(); sec.insertAdjacentHTML('beforeend', html); window.rebindAll({ preserveHistory: true });
    return { same: document.getElementById(host).outerHTML === html, cols: document.getElementById(host).dataset.gridCols };
  }, s.host);
  expect(r.same, '옛 저장본 바이트 그대로').toBe(true);
  expect(JSON.parse(r.cols).map((x) => x.s)).toEqual([...QA_COLS, '1fr']);
  expect(s.errs).toEqual([]);
});

test('V3 ⓑ 새 3열 경계 끌기 = 두 열만 · 셋째 1fr 그대로 · 두 열 fr 합 2(px 숫자 아님) · 너비 +40', async ({ page }) => {
  const s = await scene(page, ['1fr', '1fr', '1fr']);
  await pickHost(page, s.host);
  const w0 = await widths(page, s.host);
  await dragGutter(page, 0, 40);
  const c = await cols(page, s.host), w = await widths(page, s.host);
  expect(c[2], '★셋째 열 글자 그대로').toBe('1fr');
  const f = c.slice(0, 2).map((x) => parseFloat(x));
  expect(Math.abs(f[0] + f[1] - 2), `★두 열 fr 합 = 2(받음 ${c.slice(0, 2).join(' ')})`).toBeLessThanOrEqual(0.011);
  expect(Math.abs(w[0] - w0[0] - 40), `첫 열 +40(${w0[0].toFixed(1)}→${w[0].toFixed(1)})`).toBeLessThanOrEqual(1);
  expect(Math.abs(w[2] - w0[2]), '셋째 열 너비 그대로').toBeLessThanOrEqual(0.5);
  expect(s.errs).toEqual([]);
});

test('V4 ⓑ 옛 저장본 경계 끌기 = 셋째 1fr 그대로 · 두 열 합 692 그대로 · 너비 +40', async ({ page }) => {
  const s = await scene(page, [...QA_COLS, '1fr']);
  await pickHost(page, s.host);
  const w0 = await widths(page, s.host);
  await dragGutter(page, 0, 40);
  const c = await cols(page, s.host), w = await widths(page, s.host);
  expect(c[2], '★셋째 열 글자 그대로').toBe('1fr');
  const f = c.slice(0, 2).map((x) => parseFloat(x));
  expect(Math.abs(f[0] + f[1] - 692), `★두 열 합 692 그대로(받음 ${c.slice(0, 2).join(' ')})`).toBeLessThanOrEqual(0.011);
  expect(Math.abs(w[0] - w0[0] - 40), `첫 열 +40(${w0[0].toFixed(1)}→${w[0].toFixed(1)})`).toBeLessThanOrEqual(1);
  expect(s.errs).toEqual([]);
});
