/* ng-guard4-86-cell-valign-middle.dom.spec.js — 가름 ⓐ «이미 고쳐짐 후보» 지킴 · #86 NEWGRID-CELL-VALIGN-DEFAULT-MIDDLE-01(intel-탑-b-245 · 탑-b 261217 · 바탕 ng 1e3b314eb · 앱 0)
 *   원문(시트 0.9.15_새그리드 86): 현빈 13038 ⑤ «새 그리드 칸 안 세로 정렬 기본 = 가운데(중단) · 기존 문서는 저장값 있으면 그대로 · 새로 넣는 칸만 기본 가운데»
 *     고친 커밋 f171ab84f(frame-grid.js 새 칸 justifyContent center · 열 [+] 새 칸 = 같은 행 왼쪽 이웃 값 이어받음)
 *   G86 새 그리드(넣기 단추 길 = addFrameGrid() 인자 없음 · opts 길은 고침이 일부러 손 0) 칸 = 세로 가운데(저장 키·그려진 값) · 진짜 클릭으로 그리드 고르고 열 [+] 진짜 클릭 = 새 칸도 가운데
 *       · 저장값 있는 칸(위 · flex-start) = 저장→다시 열기 뒤도 위 그대로(가운데로 안 덮음)
 *   ★고름·[+] = page.mouse 진짜 클릭 · 저장값 차림만 evaluate · 고정 대기 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/ng-guard4-86-cell-valign-middle.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 만들기 = 관리자 입구(13579 ④)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
/* 칸마다 [열 · 저장 키 · 그려진 값] — 읽는 차례 */
const va = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k))
  .sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc)).map((k) => [+k.dataset.gc, k.dataset.justifyContent ?? null, getComputedStyle(k).justifyContent]), host);

test('G86 새 그리드 칸·열 [+] 새 칸 = 세로 가운데 · 저장값(위) 있는 칸 = 다시 열기 뒤도 위', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid(); const h = document.getElementById(id);   // 단추 길(fresh)
    h.dataset.gridRows = JSON.stringify([{ s: '200px' }]); window.applyFrameGrid(h);   // 높이 늘린 그리드(원문 까닭)
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, c0: [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => a.dataset.gc - b.dataset.gc)[0].id };
  });
  await settle(page);
  const v0 = await va(page, s.host);
  expect({ n: v0.length >= 2, all: v0.every((x) => x[1] === 'center' && x[2] === 'center') }, `G86 새 칸 = 가운데(키·그림 · ${JSON.stringify(v0)})`).toEqual({ n: true, all: true });
  /* 열 [+] — 진짜 클릭 한 번 = 그리드 고름 → 오버레이 열 [+] 진짜 클릭 */
  const k = await waitStableRect(page, `#${s.c0}`);
  await page.mouse.click(k.cx, k.cy); await frames2(page);
  expect(await page.evaluate(() => window._activeFrame?.id), '[전제] 진짜 클릭 = 그리드 고름').toBe(s.host);
  const add = await waitStableRect(page, '#ss-handles-overlay .fg-add[data-axis="col"]');
  await page.mouse.click(add.cx, add.cy); await settle(page);
  const v1 = await va(page, s.host);
  expect({ more: v1.length > v0.length, all: v1.every((x) => x[1] === 'center' && x[2] === 'center') }, `G86 열 [+] 뒤 새 칸도 가운데(${JSON.stringify(v1)})`).toEqual({ more: true, all: true });
  /* 저장값 있는 칸 = 그대로 — 칸 0 을 위(flex-start)로 둔 뒤 저장 → 다시 열기 */
  const v2 = await page.evaluate(({ host, c0 }) => { const k = document.getElementById(c0); k.dataset.justifyContent = 'flex-start'; k.style.justifyContent = 'flex-start';
    window.restoreSnapshot({ canvas: window.getSerializedCanvas(), settings: {}, selection: null });
    const K = document.getElementById(c0); return [K.dataset.justifyContent ?? null, getComputedStyle(K).justifyContent]; }, s);
  expect(v2, 'G86 저장값 위 = 다시 열기 뒤도 위(가운데로 안 덮음)').toEqual(['flex-start', 'flex-start']);
  expect(errs).toEqual([]);
});
