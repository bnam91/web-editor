/* ng-254b-pin-follows-grown-row-red-b.dom.spec.js — #369 NEWGRID-PIN-CELL-NOT-FOLLOW-GROWN-ROW-01(대성 번호 · #254 곁 새 줄 · 지디) 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 ng de1b66df8 · 근거 인텔 hub-in/mikasa3/254-325-281(p3 · 실앱 ng de1b66df8)
 *   원문(미카사3 곁): 같은 행 B1 글을 넘치게 키우면 행 0 이 921 로 커지는데(B1·C1) 📌 A1 은 322(트랙 값)에 머묾 → 같은 행에서 📌 칸만 짧음
 *   지디 판 = Sheets 꼴: 📌 칸 높이 = 덮는 행의 «그려진» 높이 합(트랙 값 아님)
 *   장면 = ng-254-325-281-dims-pin-red-b 꼴(새 그리드 2×2 · 행 80 · 칸 간격 16) · 📌 = 앱 문 frameGridPinToggle(칸) · 글 넘침 = 칸 안 글 블럭에 24줄(growText 꼴)
 *   R1 📌 A1 · 같은 행 B1 글 넘침(행이 내용으로 커짐 · B1 그려진 높이 > 트랙 80) → A1 그려진 높이 = B1(그 행) 그려진 높이 ±1
 *   R2 📌 A1(A1+A2 합침 = 행 둘 덮음) · B1·B2 둘 다 글 넘침 → A1 그려진 위·아래 = B1 위 ~ B2 아래 ±1(두 행 그려진 높이 + 간격)
 *   K1 [대조] 📌 A1 · 넘침 없음 → A1 높이 = B1 높이(옛 그대로)
 *   고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
async function scene(page, { merge = false, grow = [] } = {}) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async ({ merge, grow }) => {
    window.applyZoom?.(100); document.querySelectorAll('#canvas .section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '80px' }, { s: '80px' }]); window.applyFrameGrid(h);
    if (merge) window.frameGridMerge(h, 0, 0, 1, 0);
    const cell = (r, c) => [...h.children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c);
    const A = cell(0, 0); window.frameGridPinToggle(A);
    for (const [r, c] of grow) { const k = cell(r, c); window.deselectAll(); window.selectSection(sec); window._activeFrame = k; window.addTextBlock('body', { content: '글' });
      const tb = [...k.querySelectorAll('.text-block')].pop(), ce = tb.querySelector('[contenteditable], [class^="tb-"]'); ce.style.whiteSpace = 'pre-wrap'; delete ce.dataset.isPlaceholder;
      ce.textContent = Array.from({ length: 24 }, (_, i) => '넘치는 글 줄 ' + (i + 1)).join('\n'); ce.dispatchEvent(new Event('input', { bubbles: true })); }
    window.applyFrameGrid(h); window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null;
    h.scrollIntoView({ block: 'start', behavior: 'instant' });
    return { host: id, a: A.id, b1: cell(0, 1).id, b2: cell(1, 1).id, pin: A.dataset.heightPin === 'true', aRS: +(A.dataset.grs || 1) };
  }, { merge, grow });
  await frames2(page); await frames2(page);
  return { errs, ...s };
}
const box = (page, id) => page.evaluate((id) => { const e = document.getElementById(id), r = e.getBoundingClientRect(), sc = document.getElementById('canvas-scaler'), z = sc.getBoundingClientRect().width / sc.offsetWidth;
  return { top: Math.round(r.top / z), bottom: Math.round(r.bottom / z), h: Math.round(r.height / z) }; }, id);

test('R1 ★📌 A1 · 같은 행 B1 글 넘침 → A1 그려진 높이 = 그 행 그려진 높이', async ({ page }) => {
  const s = await scene(page, { grow: [[0, 1]] });
  const a = await box(page, s.a), b = await box(page, s.b1);
  console.log('#254b R1', JSON.stringify({ a, b }));
  expect({ pin: s.pin, grown: b.h > 120 }, `[전제] 📌 A1 · B1 커짐(${b.h} > 트랙 80)`).toEqual({ pin: true, grown: true });
  expect(Math.abs(a.h - b.h) <= 1, `★R1 📌 A1 ${a.h} = 행 그려진 높이 ${b.h}`).toBe(true);
  expect(s.errs).toEqual([]);
});
test('R2 ★📌 A1(행 둘 합침) · B1·B2 글 넘침 → A1 = B1 위 ~ B2 아래', async ({ page }) => {
  const s = await scene(page, { merge: true, grow: [[0, 1], [1, 1]] });
  const a = await box(page, s.a), b1 = await box(page, s.b1), b2 = await box(page, s.b2);
  console.log('#254b R2', JSON.stringify({ a, b1, b2, aRS: s.aRS }));
  expect({ pin: s.pin, rs: s.aRS, g1: b1.h > 120, g2: b2.h > 120 }, '[전제] 📌 A1 행 둘 덮음 · B1·B2 커짐').toEqual({ pin: true, rs: 2, g1: true, g2: true });
  expect({ top: Math.abs(a.top - b1.top) <= 1, bottom: Math.abs(a.bottom - b2.bottom) <= 1 }, `★R2 A1 ${a.top}~${a.bottom} = ${b1.top}~${b2.bottom}`).toEqual({ top: true, bottom: true });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 📌 A1 · 넘침 없음 → A1 높이 = B1 높이', async ({ page }) => {
  const s = await scene(page);
  const a = await box(page, s.a), b = await box(page, s.b1);
  console.log('#254b K1', JSON.stringify({ a, b }));
  expect(s.pin, '[전제] 📌').toBe(true);
  expect(Math.abs(a.h - b.h) <= 1, `K1 ${a.h} = ${b.h}`).toBe(true);
  expect(s.errs).toEqual([]);
});
