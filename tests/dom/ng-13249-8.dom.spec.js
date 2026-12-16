/* ng-13249-8.dom.spec.js — 13249 ⑧ 새 그리드 여러 칸 고름 = 공통 절 + Mixed(goal 9 · 대성 261210 · NG-13249-REST.md 13행 · _bulkApply frame-grid.js · _onPanelCapture · _layCell c.mixed · colorFieldHTML mixed · 바탕 통합 a7ab82473) · 시험 = 샤샤 · 고침 = 네갭
 *   고름 = 진짜 클릭(97 꼴: 첫 = 그리드 · 둘째 = 칸) + ⇧클릭 둘째 칸(PARITY 22 범위 = 두 칸)
 *   M1 값 다른 칸 둘(padY 8 · 24) = 칸 패널 상하 패딩 숫자 칸(#ss-pady-num) placeholder «Mixed» · 값 비움
 *   M2 같은 값 둘(16 · 16) = 그 값(16) · Mixed 아님
 *   M3 Mixed 칸에 값 넣음(진짜 클릭·⌘A·입력·Enter 30) = 고른 칸 다 30 · 진짜 ⌘Z 한 번 = 둘 다 원래(8 · 24)
 *   M4 칸 배경 색 다름(#ff0000 · #0000ff) = 색 칸(#ss-bg-hex) placeholder «Mixed» · 값 비움 · .prop-color-field[data-mixed="1"](공용 colorFieldHTML mixed 지원 있음 → fixme 아님)
 *   M5 [지킴] 칸 하나 고름 = 그 칸 값(Mixed 0) · 보통 프레임 둘(padY 다름)·옛 그리드 둘 ⇧ 여러 고름 = 패널 «Mixed» 0(관리자 아님 영향 0)
 * ⛔고정 대기 0 · 공유 하네스 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
/* 칸 둘 차림 — pad = [위아래 둘] · bg = [색 둘] 또는 null(칠 없음) */
async function scene(page, { pad = [8, 24], bg = null } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async ({ pad, bg }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const host = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, cellPad: 8 }); const h = document.getElementById(host);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => +a.dataset.gc - +b.dataset.gc);
    cells.forEach((k, i) => { k.dataset.padY = String(pad[i]); k.style.paddingTop = k.style.paddingBottom = pad[i] + 'px';
      if (bg) { k.dataset.bg = bg[i]; k.style.backgroundColor = bg[i]; } });   // 차림(앱 저장 키 꼴 · 재는 축 아님)
    h.dataset.gridRows = JSON.stringify([{ s: '160px' }]); window.applyFrameGrid(h);
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host, cells: cells.map((k) => k.id) };
  }, { pad, bg });
  await settle(page);
  return { errs, ...s };
}
const ctr = (page, id) => waitStableRect(page, `#${id}`).then((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }));
async function pickTwo(page, s, { two = true } = {}) {
  const a = await ctr(page, s.cells[0]); await page.mouse.click(a.x, a.y); await frames2(page);
  expect(await page.evaluate((h) => window._activeFrame?.id === h, s.host), '[전제] 첫 클릭 = 그리드').toBe(true);
  await page.mouse.click(a.x, a.y); await frames2(page);
  expect(await page.evaluate((c) => window._activeFrame?.id === c, s.cells[0]), '[전제] 둘째 클릭 = 칸').toBe(true);
  if (!two) return;
  const b = await ctr(page, s.cells[1]); await page.keyboard.down('Shift'); await page.mouse.click(b.x, b.y); await page.keyboard.up('Shift'); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).querySelectorAll(':scope > .fg-cell-selected').length, s.host), '[전제] ⇧ = 칸 둘').toBe(2);
}
const field = (page, sel) => page.evaluate((sel) => { const e = document.querySelector('#panel-right ' + sel); return e ? { value: e.value, ph: e.getAttribute('placeholder') || '', mixedBox: e.closest('.prop-color-field')?.getAttribute('data-mixed') ?? null } : null; }, sel);
const padOf = (page, s) => page.evaluate((ids) => ids.map((id) => document.getElementById(id).dataset.padY ?? null), s.cells);

test('M1 값 다른 칸 둘 ⇧ 고름 = 상하 패딩 칸 placeholder «Mixed» · 값 비움', async ({ page }) => {
  const s = await scene(page, { pad: [8, 24] });
  await pickTwo(page, s);
  const f = await field(page, '#ss-pady-num');
  expect(f, '[전제] 칸 패널 상하 패딩 칸 있음').toBeTruthy();
  expect({ value: f.value, ph: f.ph }, `M1 ${JSON.stringify(f)}`).toEqual({ value: '', ph: 'Mixed' });
  expect(s.errs).toEqual([]);
});
test('M2 같은 값 둘 ⇧ 고름 = 그 값 · Mixed 아님', async ({ page }) => {
  const s = await scene(page, { pad: [16, 16] });
  await pickTwo(page, s);
  const f = await field(page, '#ss-pady-num');
  expect({ value: f.value, mixed: f.ph === 'Mixed' }, `M2 ${JSON.stringify(f)}`).toEqual({ value: '16', mixed: false });
  expect(s.errs).toEqual([]);
});
test('M3 Mixed 칸에 30 넣음 = 고른 칸 다 30 · ⌘Z 한 번 = 둘 다 원래', async ({ page }) => {
  const s = await scene(page, { pad: [8, 24] });
  await pickTwo(page, s);
  const l = page.locator('#panel-right #ss-pady-num').first(); await l.scrollIntoViewIfNeeded(); const r = await waitStableRect(page, '#panel-right #ss-pady-num').then((r) => ({ x: r.left, y: r.top, width: r.width, height: r.height }));
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await page.keyboard.press('Meta+a'); await page.keyboard.type('30'); await page.keyboard.press('Enter'); await frames2(page);
  const after = await padOf(page, s);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await settle(page);
  expect({ after, undo: await padOf(page, s) }, 'M3 다 30 · ⌘Z 한 번 = 8·24').toEqual({ after: ['30', '30'], undo: ['8', '24'] });
  expect(s.errs).toEqual([]);
});
test('M4 칸 배경 색 다름 ⇧ 고름 = 색 칸 «Mixed» · 값 비움 · data-mixed', async ({ page }) => {
  const s = await scene(page, { pad: [16, 16], bg: ['#ff0000', '#0000ff'] });
  await pickTwo(page, s);
  const f = await field(page, '#ss-bg-hex');
  expect(f, '[전제] 칸 패널 색 칸(칠 있음)').toBeTruthy();
  expect({ value: f.value, ph: f.ph, box: f.mixedBox }, `M4 ${JSON.stringify(f)}`).toEqual({ value: '', ph: 'Mixed', box: '1' });
  expect(s.errs).toEqual([]);
});
test('M5 [지킴] 칸 하나 = 그 칸 값 · 보통 프레임 둘·옛 그리드 둘 ⇧ 여러 고름 = 패널 «Mixed» 0(관리자 아님 영향 0)', async ({ page }) => {
  const s = await scene(page, { pad: [8, 24] });
  await pickTwo(page, s, { two: false });
  const one = await field(page, '#ss-pady-num');
  const multi = {};
  for (const [k, add, sel] of [['frame', 'addFrameBlock', '.frame-block'], ['oldGrid', 'addGridBlock', '.grid-block']]) {
    const ids = await page.evaluate(async ({ add, sel }) => { const c = document.getElementById('canvas'), sec = c.querySelector('.section-block'); const out = [];
      for (const p of [8, 24]) { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const b = new Set(c.querySelectorAll(sel)); await window[add]();
        const e = [...c.querySelectorAll(sel)].find((x) => !b.has(x) && !x.closest('[data-layout="grid"]')); if (!e) return null; e.dataset.padY = String(p); out.push(e.id); }
      window.rebindAll({ preserveHistory: true }); window.deselectAll(); document.getElementById(out[0]).scrollIntoView({ block: 'center', behavior: 'instant' }); return out; }, { add, sel });
    expect(ids, `[전제] ${k} 둘 만듦`).toBeTruthy();
    await settle(page);
    const a = await ctr(page, ids[0]); await page.mouse.click(a.x, a.y); await frames2(page);
    const b = await ctr(page, ids[1]); await page.keyboard.down('Shift'); await page.mouse.click(b.x, b.y); await page.keyboard.up('Shift'); await frames2(page);
    multi[k] = await page.evaluate(() => document.querySelectorAll('#panel-right [placeholder="Mixed"], #panel-right [data-mixed="1"]').length);
  }
  expect({ one: { value: one?.value, mixed: one?.ph === 'Mixed' }, multi }, 'M5 칸 하나 = 8 · 보통 프레임·옛 그리드 여러 고름 Mixed 0').toEqual({ one: { value: '8', mixed: false }, multi: { frame: 0, oldGrid: 0 } });
  expect(s.errs).toEqual([]);
});
