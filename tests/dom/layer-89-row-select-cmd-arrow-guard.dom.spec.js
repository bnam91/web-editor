/* layer-89-row-select-cmd-arrow-guard — 시트 0.9.15 89 NEWGRID-LAYER-CMD-ARROW-REORDER-01 지킴(가름 ⓐ 이미 고쳐짐 후보 · 고친 커밋 22ff2fca9 · intel-탑-b-ngopen · 탑-b 261217 · 바탕 ng 1e3b314eb · 앱 0)
 *   원문(현빈 13111 ①): 블럭을 «레이어 패널에서 고른 뒤» ⌘↑/⌘↓ = 레이어 순서만 바뀌고 캔버스 안 움직임
 *   있는 L89(frame-grid-9470-layer-89-92) = 캔버스 진짜 클릭 고름 → 이 파일 = 원문 그대로 «레이어 줄» 진짜 클릭 고름 길
 *   G1 칸 안 글 tA·tB · 레이어 줄(칸 줄 펼침 = 진짜 클릭 chevron) tA 진짜 클릭 → ⌘↓ = 칸 안 tB tA · 캔버스에서도 tA 아래 · 칸 차례 그대로 · 레이어 줄 차례도 tB tA
 *   G2 그 뒤 ⌘↑ = 되돌아옴(tA tB · tA 위)
 *   ⌘ = playwright 합성 키(page.keyboard · OS 진짜 키 0) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

/* before = 그리드 앞 섹션 수(91·92 = 화면·패널 밖으로 밀기) · texts = 칸 A 에 넣을 글 id 들 */
async function scene(page, { before = 0, texts = [] } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ before, texts }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    for (let i = 0; i < before; i++) { await window.addSection(); const s = [...c.querySelectorAll('.section-block')].pop(); window.deselectAll(); window.selectSection(s); window._activeFrame = null;
      for (let j = 0; j < 4; j++) window.addTextBlock('body', { content: `앞 섹션 ${i + 1} 글 ${j + 1}` }); }
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    texts.forEach((t, i) => { window.deselectAll(); window._activeFrame = cells[0]; window.addTextBlock('body', { content: `칸 A 글 ${i + 1}` }); [...cells[0].querySelectorAll('.text-block')].pop().id = t; });
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    return { host: id, a: cells[0].id, b: cells[1].id, sec: sec.id };
  }, { before, texts });
  await settle(page);
  return { errs, ...ids };
}

const rowOf = (page, id) => page.evaluate((id) => { const it = document.getElementById(id)?._layerItem; if (!it || !it.getClientRects().length) return null; it.scrollIntoView({ block: 'center', behavior: 'instant' });
  const r = (it.querySelector('.layer-item-name') || it).getBoundingClientRect(); return r.width ? { x: r.left + Math.min(30, r.width / 2), y: r.top + r.height / 2 } : null; }, id);
/* 조상(그리드·칸) 줄이 접혀 있으면 그 chevron 진짜 클릭으로 펼친다 — 레이어 패널만 쓰는 길(캔버스 클릭 0) */
async function openTo(page, ids) {
  for (const id of ids) {
    const ch = await page.evaluate((id) => { const it = document.getElementById(id)?._layerItem;
      const c = it?.classList.contains('collapsed') ? it.querySelector('.layer-chevron') : null; if (!c) return null; c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
    if (ch) { await page.mouse.click(ch.x, ch.y); await frames2(page); }
  }
}
const readLayer = (page) => page.evaluate(() => { const a = document.getElementById('tA')._layerItem, b = document.getElementById('tB')._layerItem;
  return a && b ? (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? 'tA,tB' : 'tB,tA') : null; });

test('G1·G2 레이어 줄 tA 진짜 클릭 고름 → ⌘↓ = 칸 안 tB tA(캔버스·레이어 둘 다) · ⌘↑ = 되돌아옴', async ({ page }) => {
  const s = await scene(page, { texts: ['tA', 'tB'] });
  const read = () => page.evaluate(({ host, a }) => { const A = document.getElementById(a), ta = document.getElementById('tA'), tb = document.getElementById('tB');
    return { inA: [...A.querySelectorAll('.text-block')].map((e) => e.id), cells: [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).map((k) => k.id),
      tAbelow: ta.getBoundingClientRect().top > tb.getBoundingClientRect().top }; }, s);
  expect(await read(), '[전제] 칸 A = tA tB · tA 위').toEqual({ inA: ['tA', 'tB'], cells: [s.a, s.b], tAbelow: false });
  await openTo(page, [s.host, s.a]);
  const row = await rowOf(page, 'tA');
  expect(row, '[전제] tA 레이어 줄 보임(그리드·칸 줄 펼침 뒤)').toBeTruthy();
  await page.mouse.click(row.x, row.y); await frames2(page);
  expect(await page.evaluate(() => document.getElementById('tA').classList.contains('selected')), '[전제] 레이어 줄 진짜 클릭 = tA 고름').toBe(true);
  expect(await readLayer(page), '[전제] 레이어 줄 차례 tA tB').toBe('tA,tB');
  await page.keyboard.press('Meta+ArrowDown'); await frames2(page);
  expect({ ...(await read()), layer: await readLayer(page) }, 'G1 ⌘↓ = 칸 A 안 tB tA · 캔버스 tA 아래 · 칸 차례 그대로 · 레이어 tB tA').toEqual({ inA: ['tB', 'tA'], cells: [s.a, s.b], tAbelow: true, layer: 'tB,tA' });
  await page.keyboard.press('Meta+ArrowUp'); await frames2(page);
  expect({ ...(await read()), layer: await readLayer(page) }, 'G2 ⌘↑ = 되돌아옴').toEqual({ inA: ['tA', 'tB'], cells: [s.a, s.b], tAbelow: false, layer: 'tA,tB' });
  expect(s.errs).toEqual([]);
});
