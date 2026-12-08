/* frame-grid-9470-redteam-f3.dom.spec.js — 레드팀 F3 NEWGRID-RT-F3-INSERT-UNDO-TWO-STEPS-01(/tmp/redteam-9470/REDTEAM-FINDINGS.md) · 🟧 · 대성 261208 · 시험 = 샤샤 · 고침 = 블루팀
 *   그리드 새 넣기 바로 뒤 레이어 끌기 → ⌘Z 한 번 = 그리드째 사라짐 · 짐작 뿌리 insert-history.js:90 MATCH(add…Block)에 addFrameGrid 안 맞고 :95 EXTRA 에 없음 → 넣기 끝 표본 0
 *   RF5 레드팀 재현 그대로: 섹션 Heading·Gap · 툴바 새 그리드(#fp-newgrid-btn) 진짜 클릭 넣기 → 레이어 Heading 줄을 Gap 줄 위(아래 끝)에 진짜 끌기(판13 뒤 장면 고침) → 진짜 ⌘Z 한 번 = 그리드 남음 · 끌기만 되돌림(넣기 직후 저장본과 같음)
 *   RF5c [대조] 그리드 안 넣고 같은 끌기 = 차례 바뀜 → 초록이면 넣은 뒤만 막힘(앱 결함) · 빨강이면 끌기 차림
 *   RF6 같은 넣기 → 진짜 ⌘Z 한 번 = 그리드 없음(넣기 전 저장본과 같음)
 *   ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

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

/* RF5 장면 고침(판13 [전제] «끌기 = 바뀜» 그리드 줄 끌기로는 계속 false · 대성: 레드팀 재현 길 그대로) — REDTEAM-FINDINGS.md F3 재현: 섹션 클릭 → 툴바 «그리드(새)» → 레이어 «Heading» 줄을 끌어 아래 «Gap» 줄 위에 놓음 → ⌘Z 한 번
   차림: 섹션에 Heading(h2) · Gap 차례로 · [전제] = 차례가 실제로 바뀜(Heading 이 Gap 뒤 · DOM 차례로 판정) · 누름 점 옮긴 초록 아님 · 단언 뜻 그대로 */
test('RF5 새 그리드 넣기 → 레이어 Heading 줄을 Gap 줄 아래 끝으로 끌기(page.dragAndDrop) → 진짜 ⌘Z 한 번 = 그리드 남음 · 끌기만 되돌림', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addTextBlock('h2', { content: 'Heading' }); [...sec.querySelectorAll('.text-block')].pop().id = 'tH';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const g0 = new Set(sec.querySelectorAll('.gap-block')); window.addGapBlock(40); [...sec.querySelectorAll('.gap-block')].find((e) => !g0.has(e)).id = 'gG';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
  });
  await settle(page);
  expect(await page.evaluate(() => !!(document.getElementById('tH').compareDocumentPosition(document.getElementById('gG')) & Node.DOCUMENT_POSITION_FOLLOWING)), '[전제] 차례 Heading → Gap').toBe(true);
  await insertGrid(page);
  await page.evaluate(() => window.buildLayerPanel()); await frames2(page);
  const afterInsert = await page.evaluate(() => window.getSerializedCanvas());
  /* 끌기 꼴 = page.dragAndDrop(근거 = 대성 수지 단발 프로브 036dc7b1e: 섹션 직속 줄 레이어 끌기는 앱에서 됨 · page.mouse 단계 꼴은 dragstart·dragenter·dragover·drop 다 와도 차례 그대로 ·
     page.dragAndDrop(Heading 줄 x40·가운데 → Gap 줄 x40·아래 끝 −2) = 차례 Gap → Heading) · 누르는 점·놓는 점 = 프로브와 같음(누름 점 옮김 아님) */
  const mark = await page.evaluate(() => { document.querySelectorAll('[data-ss-drag]').forEach((e) => e.removeAttribute('data-ss-drag')); const a = document.getElementById('tH')._layerItem, b = document.getElementById('gG')._layerItem; if (!a || !b) return null; a.setAttribute('data-ss-drag', 'src'); b.setAttribute('data-ss-drag', 'dst'); b.scrollIntoView({ block: 'center', behavior: 'instant' }); return { ah: a.getBoundingClientRect().height, bh: b.getBoundingClientRect().height }; });
  expect(mark, '[전제] Heading · Gap 레이어 줄').toBeTruthy();
  await page.dragAndDrop('[data-ss-drag="src"]', '[data-ss-drag="dst"]', { sourcePosition: { x: 40, y: mark.ah / 2 }, targetPosition: { x: 40, y: mark.bh - 2 } }); await frames2(page);
  expect(await page.evaluate(() => !!(document.getElementById('gG').compareDocumentPosition(document.getElementById('tH')) & Node.DOCUMENT_POSITION_FOLLOWING)), '[전제] 레이어 끌기 = 차례 바뀜(Gap → Heading)').toBe(true);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await page.keyboard.press('Meta+z'); await frames2(page);
  expect({ grid: (await hosts(page)).length, back: (await page.evaluate(() => window.getSerializedCanvas())) === afterInsert }, 'RF5 ⌘Z 한 번 = 그리드 남음 · 넣기 직후 저장본').toEqual({ grid: 1, back: true });
  expect(errs).toEqual([]);
});
/* RF5c 양성 대조(판15 RF5 [전제] false · 대성): 그리드 «안» 넣고 같은 섹션 Heading·Gap 에서 같은 레이어 끌기 → 차례 바뀜
   초록 = 넣은 뒤만 막힘(앱 결함 갈래) · 빨강 = 끌기 차림 탓 · RF5 와 같은 차림·같은 끌기(점 계산 같음) · 넣기만 뺌 */
test('RF5c [대조] 그리드 안 넣음 · 레이어 Heading 줄을 Gap 줄 아래 끝으로 끌기(page.dragAndDrop) = 차례 바뀜(Gap → Heading)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addTextBlock('h2', { content: 'Heading' }); [...sec.querySelectorAll('.text-block')].pop().id = 'tH';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const g0 = new Set(sec.querySelectorAll('.gap-block')); window.addGapBlock(40); [...sec.querySelectorAll('.gap-block')].find((e) => !g0.has(e)).id = 'gG';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
  });
  await settle(page);
  expect(await page.evaluate(() => !!(document.getElementById('tH').compareDocumentPosition(document.getElementById('gG')) & Node.DOCUMENT_POSITION_FOLLOWING)), '[전제] 차례 Heading → Gap').toBe(true);
  await page.evaluate(() => window.buildLayerPanel()); await frames2(page);
  /* 끌기 꼴 = page.dragAndDrop(근거 = 대성 수지 단발 프로브 036dc7b1e: 섹션 직속 줄 레이어 끌기는 앱에서 됨 · page.mouse 단계 꼴은 dragstart·dragenter·dragover·drop 다 와도 차례 그대로 ·
     page.dragAndDrop(Heading 줄 x40·가운데 → Gap 줄 x40·아래 끝 −2) = 차례 Gap → Heading) · 누르는 점·놓는 점 = 프로브와 같음(누름 점 옮김 아님) */
  const mark = await page.evaluate(() => { document.querySelectorAll('[data-ss-drag]').forEach((e) => e.removeAttribute('data-ss-drag')); const a = document.getElementById('tH')._layerItem, b = document.getElementById('gG')._layerItem; if (!a || !b) return null; a.setAttribute('data-ss-drag', 'src'); b.setAttribute('data-ss-drag', 'dst'); b.scrollIntoView({ block: 'center', behavior: 'instant' }); return { ah: a.getBoundingClientRect().height, bh: b.getBoundingClientRect().height }; });
  expect(mark, '[전제] Heading · Gap 레이어 줄').toBeTruthy();
  await page.dragAndDrop('[data-ss-drag="src"]', '[data-ss-drag="dst"]', { sourcePosition: { x: 40, y: mark.ah / 2 }, targetPosition: { x: 40, y: mark.bh - 2 } }); await frames2(page);
  expect(await page.evaluate(() => !!(document.getElementById('gG').compareDocumentPosition(document.getElementById('tH')) & Node.DOCUMENT_POSITION_FOLLOWING)), 'RF5c 레이어 끌기 = 차례 바뀜(Gap → Heading)').toBe(true);
  expect(errs).toEqual([]);
});
test('RF6 새 그리드 넣기 → 진짜 ⌘Z 한 번 = 그리드 없음 · 넣기 전 저장본', async ({ page }) => {
  const s = await scene(page);
  const before = await page.evaluate(() => window.getSerializedCanvas());
  await insertGrid(page);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await page.keyboard.press('Meta+z'); await frames2(page);
  expect({ grid: (await hosts(page)).length, back: (await page.evaluate(() => window.getSerializedCanvas())) === before }, 'RF6').toEqual({ grid: 0, back: true });
  expect(s.errs).toEqual([]);
});
