/* ng-guard4-85-asset-drag-out-size.dom.spec.js — 가름 ⓐ «이미 고쳐짐 후보» 지킴 · #85 NEWGRID-ASSET-DRAG-OUT-KEEPS-SIZE-01(intel-탑-b-245 · 탑-b 261217 · 바탕 ng 1e3b314eb · 앱 0)
 *   원문(시트 0.9.15_새그리드 85): 현빈 13038 ④ «새 그리드 칸에서 에셋을 끌어 밖으로 빼면 너비가 확 넓어짐 → 크기·높이 그대로 유지»
 *     고친 커밋 c48b8183b·7db68dc4c(block-drag.js dragend — 칸 밖에 놓이면 그 순간 그려진 너비를 px 로 굳힘) · ⚠ 옛 V85 = 고침 전에도 초록(약함)
 *   G85b 칸 에셋을 진짜 끌어 그리드 «아래» 글 뒤(아래 반)에 놓기 = 너비·높이 그대로(±1) · 저장 너비 = px(고침 전 = 빈 폭/% → 섹션 폭으로 펴짐 = 이 단언이 가름)
 *   이웃 = newgrid-open-guard-i G85(그리드 «위» 글 앞 · 다시 열기) — 이 줄은 아래 쪽 길
 *   ★고름·끌기 = page.mouse 진짜 길 · 차림만 evaluate · 고정 대기 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/ng-guard4-85-asset-drag-out-size.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 만들기 = 관리자 입구(13579 ④)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

test('G85b 칸 에셋을 끌어 그리드 «아래» 글 뒤에 놓기 = 너비·높이 그대로 · 저장 너비 px', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100); window.state.pageSettings.padXExcludesAsset = true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const reset = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; };
    reset(); const g = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 16 }); const h = document.getElementById(g);
    reset(); { const b = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '그리드 아래 글' }); [...sec.querySelectorAll('.text-block')].find((e) => !b.has(e)).id = 'tSec'; }
    const k = [...h.children].filter((x) => window.isFrameGridCell(x)).sort((a, b) => a.dataset.gc - b.dataset.gc)[0];
    window.deselectAll(); window._activeFrame = k;
    const before = new Set(c.querySelectorAll('.asset-block')); window.addAssetBlock(null);
    const n = [...c.querySelectorAll('.asset-block')].find((e) => !before.has(e)); n.id = 'A_g85b';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: g };
  });
  await settle(page);
  const box = () => page.evaluate(() => { const n = document.getElementById('A_g85b'); return { w: n.offsetWidth, h: n.offsetHeight, sw: n.style.width, inCell: !!n.closest('[data-grid-cell="true"]') }; });
  const b0 = await box();
  expect(b0.inCell, '[전제] 칸 안').toBe(true);
  const r = await waitStableRect(page, '#A_g85b');
  await page.mouse.click(r.cx, r.cy); await frames2(page); await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate(() => document.getElementById('A_g85b').classList.contains('selected')), '[전제] 진짜 클릭으로 에셋 고름').toBe(true);
  const t = await waitStableRect(page, '#tSec');
  await page.mouse.move(r.cx, r.cy); await page.mouse.down(); await page.mouse.move(r.cx + 10, r.cy + 10, { steps: 3 });
  await page.mouse.move(t.cx, t.top + t.height * 0.75, { steps: 14 }); await frames2(page); await page.mouse.move(t.cx + 1, t.top + t.height * 0.75); await frames2(page);
  expect(await page.evaluate(() => !!document.querySelector('.dragging')), '[전제] 끌기 시작').toBe(true);
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging')); await settle(page);
  const b1 = await box();
  expect(b1.inCell, '[전제] 칸 밖(그리드 아래)에 놓임').toBe(false);
  expect({ w: Math.abs(b1.w - b0.w) <= 1, h: Math.abs(b1.h - b0.h) <= 1, px: /^\d+(\.\d+)?px$/.test(b1.sw) },
    `G85b 크기 그대로 ${b0.w}×${b0.h}(${b0.sw}) → 놓음 ${b1.w}×${b1.h}(${b1.sw})`).toEqual({ w: true, h: true, px: true });
  expect(errs).toEqual([]);
});
