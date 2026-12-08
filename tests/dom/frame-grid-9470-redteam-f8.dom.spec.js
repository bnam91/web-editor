/* frame-grid-9470-redteam-f8.dom.spec.js — 레드팀 F8 NEWGRID-RT-F8-CELL-CMDARROW-01(/tmp/redteam-9470/REDTEAM-FINDINGS.md) · 🟧 · 대성 261208 · 시험 = 샤샤 · 고침 = 블루팀
 *   칸 «자체»를 고르고 ⌘↑/⌘↓ = 칸 DOM 순서만 바뀜(캔버스 무변 · 레이어 B•2 A•2 · 이력 한 칸 먹통 · 저장 굳음) · editor.js:3650 _gcell 칸 자체면 null → :3653 moveTarget = 칸
 *   고침 = 칸 자체면 ⌘↑↓ 무동작 · 이력 0(⌘[ ⌘] frame-grid.js:771 과 같게)
 *   RF11 2×2 · A1 글 진짜 클릭 둘 → Esc(A1 칸 고름) → 진짜 ⌘↓ · ⌘↑ = 칸 DOM 순서 그대로 · 이력 길이 그대로 · 저장 바이트 그대로
 *   RF11b [지킴] 칸 안 블럭 고름 ⌘↓ = 옛 그대로(칸 안 글 둘 차례 바뀜 · L89 꼴)
 *   ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, two = false) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async (two) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const a1 = [...h.children].find((k) => window.isFrameGridCell(k) && k.dataset.gr === '0' && k.dataset.gc === '0');
    ['tA', ...(two ? ['tA2'] : [])].forEach((t, i) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = a1; window.addTextBlock('body', { content: '글 ' + (i + 1) }); [...a1.querySelectorAll('.text-block')].pop().id = t; });
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  }, two);
  await settle(page);
  return { errs, host };
}
const state = (page, host) => page.evaluate((host) => ({ dom: [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).map((k) => k.dataset.gr + k.dataset.gc).join(' '),
  len: window.getHistoryTip?.().len, ser: window.getSerializedCanvas() }), host);

test('RF11 칸 자체 고름(Esc) → 진짜 ⌘↓ · ⌘↑ = 칸 DOM 순서 · 이력 길이 · 저장 바이트 그대로', async ({ page }) => {
  const s = await scene(page);
  const r = await waitStableRect(page, '#tA'); await page.mouse.click(r.cx, r.cy); await frames2(page); await page.mouse.click(r.cx, r.cy); await frames2(page);
  await page.keyboard.press('Escape'); await frames2(page);
  expect(await page.evaluate(() => window._activeFrame?.dataset.gridCell === 'true' && window._activeFrame.dataset.gr === '0' && window._activeFrame.dataset.gc === '0'), '[전제] Esc = A1 칸 고름').toBe(true);
  const s0 = await state(page, s.host);
  for (const k of ['Meta+ArrowDown', 'Meta+ArrowUp']) {
    await page.keyboard.press(k); await frames2(page);
    const s1 = await state(page, s.host);
    expect({ dom: s1.dom, len: s1.len, ser: s1.ser === s0.ser }, `RF11 ${k}`).toEqual({ dom: s0.dom, len: s0.len, ser: true });
  }
  expect(s.errs).toEqual([]);
});
test('RF11b [지킴] 칸 안 글 고름 → 진짜 ⌘↓ = 칸 안 글 차례 바뀜(옛 그대로)', async ({ page }) => {
  const s = await scene(page, true);
  const r = await waitStableRect(page, '#tA'); await page.mouse.click(r.cx, r.cy); await frames2(page); await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate(() => document.getElementById('tA').classList.contains('selected')), '[전제] tA 고름').toBe(true);
  await page.keyboard.press('Meta+ArrowDown'); await frames2(page);
  expect(await page.evaluate(() => [...document.getElementById('tA').parentElement.closest('[data-grid-cell="true"]').querySelectorAll('.text-block')].map((t) => t.id)), 'RF11b 칸 안 차례').toEqual(['tA2', 'tA']);
  expect(s.errs).toEqual([]);
});
