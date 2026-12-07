/* frame-grid-9470-redteam-f3.dom.spec.js — 레드팀 F3 NEWGRID-RT-F3-INSERT-UNDO-TWO-STEPS-01(/tmp/redteam-9470/REDTEAM-FINDINGS.md) · 🟧 · 대성 261208 · 시험 = 샤샤 · 고침 = 블루팀
 *   그리드 새 넣기 바로 뒤 레이어 끌기 → ⌘Z 한 번 = 그리드째 사라짐 · 짐작 뿌리 insert-history.js:90 MATCH(add…Block)에 addFrameGrid 안 맞고 :95 EXTRA 에 없음 → 넣기 끝 표본 0
 *   RF5 섹션 글 tA · 툴바 새 그리드(#fp-newgrid-btn) 진짜 클릭 넣기 → 레이어 그리드 줄을 tA 줄 위 끝으로 진짜 끌기(판10 뒤 차림 고침) → 진짜 ⌘Z 한 번 = 그리드 남음 · 끌기만 되돌림(넣기 직후 저장본과 같음)
 *   RF6 같은 넣기 → 진짜 ⌘Z 한 번 = 그리드 없음(넣기 전 저장본과 같음)
 *   ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const sec = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addTextBlock('body', { content: '섹션 글' }); [...sec.querySelectorAll('.text-block')].pop().id = 'tA';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    return sec.id;
  });
  await settle(page);
  return { errs, sec };
}
const hosts = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas [data-layout="grid"]')].map((h) => h.id));
async function insertGrid(page) {
  const b = await waitStableRect(page, '#fp-newgrid-btn');
  await page.mouse.click(b.cx, b.cy); await frames2(page);
  const h = await hosts(page); expect(h.length, '[전제] 툴바 진짜 클릭 = 새 그리드 하나').toBe(1);
  return h[0];
}

test('RF5 새 그리드 넣기 → 레이어 tA 줄 진짜 끌기 → 진짜 ⌘Z 한 번 = 그리드 남음 · 끌기만 되돌림', async ({ page }) => {
  const s = await scene(page);
  await insertGrid(page);
  await page.evaluate(() => window.buildLayerPanel()); await frames2(page);
  const afterInsert = await page.evaluate(() => window.getSerializedCanvas());
  /* 차림 고침 둘째(판12 [전제] 여전히 «끌기 = 바뀜» 실패): 넣기가 그리드를 tA «앞»에 둘 수 있어 «그리드 → tA 위 끝» 이 제자리 놓기였을 수 → 지금 차례를 읽어 그리드를 tA «반대쪽»으로(앞이면 tA 아래 끝 · 뒤면 tA 위 끝) · 누름 점 바꿔 초록 만들기 아님 · 단언 뜻 그대로 */
  const gh = (await hosts(page))[0];
  const gridFirst = await page.evaluate((gh) => !!(document.getElementById(gh).compareDocumentPosition(document.getElementById('tA')) & Node.DOCUMENT_POSITION_FOLLOWING), gh);
  const from = await page.evaluate((gh) => { const it = document.getElementById(gh)._layerItem; it.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = it.getBoundingClientRect(); return { x: r.left + Math.min(60, r.width / 2), y: r.top + r.height / 2 }; }, gh);
  const end = await page.evaluate((after) => { const it = document.getElementById('tA')._layerItem; it.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = it.getBoundingClientRect(); return { x: r.left + Math.min(60, r.width / 2), y: after ? r.bottom - 3 : r.top + 3 }; }, gridFirst);
  await page.mouse.move(from.x, from.y); await page.mouse.down(); await page.mouse.move(from.x + 4, from.y + 6, { steps: 3 }); await page.mouse.move(end.x, end.y, { steps: 12 }); await page.mouse.move(end.x, end.y + 1); await frames2(page); await page.mouse.up(); await frames2(page);
  expect(await page.evaluate(() => window.getSerializedCanvas()) !== afterInsert, '[전제] 레이어 끌기 = 바뀜').toBe(true);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await page.keyboard.press('Meta+z'); await frames2(page);
  expect({ grid: (await hosts(page)).length, back: (await page.evaluate(() => window.getSerializedCanvas())) === afterInsert }, 'RF5 ⌘Z 한 번 = 그리드 남음 · 넣기 직후 저장본').toEqual({ grid: 1, back: true });
  expect(s.errs).toEqual([]);
});
test('RF6 새 그리드 넣기 → 진짜 ⌘Z 한 번 = 그리드 없음 · 넣기 전 저장본', async ({ page }) => {
  const s = await scene(page);
  const before = await page.evaluate(() => window.getSerializedCanvas());
  await insertGrid(page);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await page.keyboard.press('Meta+z'); await frames2(page);
  expect({ grid: (await hosts(page)).length, back: (await page.evaluate(() => window.getSerializedCanvas())) === before }, 'RF6').toEqual({ grid: 0, back: true });
  expect(s.errs).toEqual([]);
});
