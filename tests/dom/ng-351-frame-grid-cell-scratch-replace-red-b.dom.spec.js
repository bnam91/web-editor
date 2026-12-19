/* ng-351-frame-grid-cell-scratch-replace-red-b.dom.spec.js — B#351(#143c) 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 ng de1b66df8 · 근거 hub-0915/mikasa/QA-ng351-미카사.md(실앱 ng 005ec0cfd ✘ 2/2)
 *   원문: 보통 프레임 안 그리드(그리드 ⊂ frame) 칸 에셋 위 스크래치 놓기 = 교체 0 · 섹션 몸에 새 에셋(점 아래 맨 위 = 부모 프레임으로 셈) · 섹션 직속 그리드 ✅
 *   같은 뿌리 짐작 = ng-143-bbg-cell-scratch-drop-red-b(블럭 배경 틀 안 칸 놓기 = 섹션으로) · 한 고침
 *   부르는 길 = frame-grid-143-scratch-drop-red 꼴(previewScratchDropAt → commitScratchDropAt → pushHistory 한 칸)
 *   차림: 섹션 직속 그리드 2×1 칸 A 에 스크래치 놓기(초 길)로 그림 에셋 → (프레임 판만) 그리드를 보통 프레임 안으로(_acceptIntoFrame · C7c 66 레이어 놓기 문)
 *   R1 frame 안 그리드 칸 A 에셋 위 놓기 = 교체(에셋 수 그대로 · 그 에셋 그림 바뀜)
 *   R2 frame 안 그리드 빈 칸 B 놓기 = 칸 B 안 새 에셋
 *   K1 [대조] 섹션 직속 그리드 칸 A 에셋 위 놓기 = 교체
 *   고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const PNG1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const PNG2 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const dropAt = (page, sel, png) => page.evaluate(({ sel, png }) => { const el = (0, eval)(sel); el.scrollIntoView({ block: 'center', behavior: 'instant' });
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const top = document.elementFromPoint(x, y); const kind = window.previewScratchDropAt(x, y); const ok = window.commitScratchDropAt(x, y, png);
  if (ok) window.pushHistory?.('스크래치→섹션 변환');
  return { kind, ok, top: top ? (top.id || String(top.className).split(' ')[0]) : null }; }, { sel, png });
async function scene(page, inFrame) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    return { host: id, a: cells[0].id, b: cells[1].id, sec: sec.id };
  });
  await settle(page);
  const d0 = await dropAt(page, `document.getElementById('${ids.a}')`, PNG1); await settle(page);
  const a0 = await page.evaluate((a) => document.getElementById(a).querySelectorAll('.asset-block').length, ids.a);
  expect({ ok: d0.ok, inA: a0 }, '[전제] 차림 = 섹션 직속 그리드 칸 A 스크래치 놓기 = 칸 A 안 그림 에셋 하나').toEqual({ ok: true, inA: 1 });
  if (inFrame) {
    const fr = await page.evaluate(({ host, sec }) => { const S = document.getElementById(sec); window.deselectAll(); window.selectSection(S); window._activeFrame = null;
      window.addFrameBlock({ fullWidth: true }); const f = [...S.querySelectorAll('.frame-block:not([data-grid-cell])')].filter((k) => k.id !== host && !k.closest(`#${host}`)).pop();
      const h = document.getElementById(host); if (typeof f._acceptIntoFrame === 'function') f._acceptIntoFrame(h); else f.appendChild(h);
      window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null;
      return { fid: f.id, inFrame: h.parentElement === f, stack: f.dataset.freeLayout !== 'true' && !f.dataset.gridBbg }; }, ids);
    expect({ inFrame: fr.inFrame, stack: fr.stack }, '[전제] 그리드 = 보통(stack) 프레임 직속').toEqual({ inFrame: true, stack: true });
  }
  await page.evaluate(() => { window.clearHistory?.(); window.pushHistory?.(); }); await settle(page);
  return { errs, ...ids };
}
const state = (page, s) => page.evaluate(({ a, b }) => { const as = [...document.querySelectorAll('#canvas .asset-block')], A = document.getElementById(a).querySelector('.asset-block');
  const src = (e) => e ? (e.querySelector('img')?.getAttribute('src') || getComputedStyle(e).backgroundImage + '|' + [...e.querySelectorAll('*')].map((k) => getComputedStyle(k).backgroundImage).filter((v) => v !== 'none').join('|')) : null;
  return { count: as.length, aId: A?.id || null, aSrc: src(A), inB: document.getElementById(b).querySelectorAll('.asset-block').length }; }, s);

for (const [title, inFrame] of [['R1 ★frame 안 그리드 칸 A 에셋 위 스크래치 놓기 = 교체(새 에셋 0)', true], ['K1 [대조] 섹션 직속 그리드 칸 A 에셋 위 놓기 = 교체', false]]) {
  test(title, async ({ page }) => {
    const s = await scene(page, inFrame);
    const b0 = await state(page, s);
    const d = await dropAt(page, `document.getElementById('${s.a}').querySelector('.asset-block')`, PNG2); await settle(page);
    const b1 = await state(page, s);
    console.log('#351', title.slice(0, 2), JSON.stringify({ d, b0: { ...b0, aSrc: b0.aSrc?.slice(-40) }, b1: { ...b1, aSrc: b1.aSrc?.slice(-40) } }));
    expect(d.ok, `[전제] 놓기 됨(kind ${d.kind} · 점 아래 ${d.top})`).toBe(true);
    expect({ count: b1.count, aId: b1.aId, changed: b1.aSrc !== b0.aSrc }, `${title.slice(0, 2)} 에셋 수 그대로 · 같은 에셋 그림 바뀜`).toEqual({ count: b0.count, aId: b0.aId, changed: true });
    expect(s.errs).toEqual([]);
  });
}
test('R2 ★frame 안 그리드 빈 칸 B 스크래치 놓기 = 칸 B 안 새 에셋', async ({ page }) => {
  const s = await scene(page, true);
  const b0 = await state(page, s);
  const d = await dropAt(page, `document.getElementById('${s.b}')`, PNG2); await settle(page);
  const b1 = await state(page, s);
  console.log('#351 R2', JSON.stringify({ d, count0: b0.count, count1: b1.count, inB: b1.inB }));
  expect(d.ok, `[전제] 놓기 됨(kind ${d.kind} · 점 아래 ${d.top})`).toBe(true);
  expect({ count: b1.count, inB: b1.inB }, 'R2 새 에셋 하나 · 칸 B 안').toEqual({ count: b0.count + 1, inB: 1 });
  expect(s.errs).toEqual([]);
});
