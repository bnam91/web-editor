/* frame-grid-9470-cell-out-13249.dom.spec.js — 13249 ⑦ 칸이 그리드 밖으로 끌려 나감(시트 43행) · 현빈 «드래그하다가 빠졌» · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   네갭 근거: 레이어 칸 줄 단일 끌기 → 섹션 목록 drop(layer-panel.js:376 → :503 insertIntoSec)에 칸 거절 없음 · 78547b61d(13141 100)가 칸 줄 dragstart 를 풀어서 열림
 *   차림: 섹션 = 위 글(tTop) · 그리드1 2×2(칸 A B / C D · 합친 칸 0) · 가운데 글(tMid) · 그리드2 2×1(칸 E F) · 아래 글(tBot) · 끌기 = 레이어 page.dragAndDrop(진짜 HTML5)
 *   단언(ⓐ~ⓒ 같음) = 칸 수 그대로 · 모든 data-grid-cell 의 부모 = 제 grid host(data-layout=grid · 화면 + 저장본 serializeProject) · 이력 길이 그대로
 *   O1  B 칸 줄 → 그리드1 위 섹션 줄 사이(tTop 줄 아래 끝)
 *   O1b B 칸 줄 → 그리드1 아래 섹션 줄 사이(tMid 줄 위 끝)
 *   O2  B 칸 줄 살짝 끌다 제 줄 위에 놓기(현빈 «드래그하다가 빠졌»에 가장 가까움)
 *   O3  B 칸 줄 → 다른 그리드(그리드2)의 칸 E 줄 가운데
 *   O4 [지킴] 대조: B 칸 줄 → 같은 그리드 D 칸 줄 아래 반 = 순서 바뀜 A C/D B(13141 100) · 칸 부모 그대로 · 이력 +1
 * ⛔고정 대기 0 · ⛔점 옮겨 초록 0 · 인텔 = 문법만(대성 판) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const reset = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; };
    const put = (id, content) => { reset(); const b = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content }); [...sec.querySelectorAll('.text-block')].find((e) => !b.has(e)).id = id; };
    const grid = (cols, rows, marks) => { reset(); const id = window.addFrameGrid({ cols, rows, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
      const cs = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc));
      marks.forEach((m, i) => { reset(); window._activeFrame = cs[i]; window.addTextBlock('body', { content: m }); [...cs[i].querySelectorAll('.text-block')].pop().id = 't' + m; });
      return id; };
    put('tTop', '위 글'); const g1 = grid(2, 2, ['A', 'B', 'C', 'D']); put('tMid', '가운데 글'); const g2 = grid(2, 1, ['E', 'F']); put('tBot', '아래 글');
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    const cellOf = (m) => document.getElementById('t' + m).closest('[data-grid-cell="true"]').id;
    const order = ['tTop', g1, 'tMid', g2, 'tBot'].map((x) => document.getElementById(x)).every((el, i, a) => !i || (a[i - 1].compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING));
    return { g1, g2, sec: sec.id, B: cellOf('B'), D: cellOf('D'), E: cellOf('E'), order };
  });
  await settle(page);
  expect(ids.order, '[전제] 섹션 순서 tTop · 그리드1 · tMid · 그리드2 · tBot').toBe(true);
  return { errs, ...ids };
}
/* 칸 → 제 호스트 id(화면 · 저장본) · 칸 수 · 이력 길이 */
const cellState = (page) => page.evaluate(() => {
  const len = window.getHistoryTip?.().len;
  const map = (root) => Object.fromEntries([...root.querySelectorAll('[data-grid-cell="true"]')].map((k) => [k.id, k.parentElement?.dataset.layout === 'grid' ? k.parentElement.id : '✗' + (k.parentElement?.className || '')]));
  const saved = {}; const walk = (v) => { if (typeof v === 'string') { if (v.includes('data-grid-cell')) Object.assign(saved, map(new DOMParser().parseFromString(v, 'text/html'))); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(JSON.parse(window.serializeProject()));
  const live = map(document.getElementById('canvas'));
  return { len, n: Object.keys(live).length, live, saved };
});
const canvasOrder = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc)).map((k) => (k.querySelector('.text-block')?.id || '-').slice(1)).join(''), host);

/* 레이어 진짜 끌기(page.dragAndDrop · BG16 꼴) · where = 'into'(줄 가운데) | 'below'(줄 아래 끝) | 'above'(줄 위 끝) | 'self'(제 줄 안 몇 px 옮김) · open = 펼칠 그리드 id */
async function layerDrop(page, srcId, dstId, where, open = []) {
  await page.evaluate(() => window.buildLayerPanel()); await frames2(page);
  for (const id of open) { await page.evaluate((id) => { const g = document.getElementById(id)?._layerGroup; if (g && g.classList.contains('collapsed')) g.querySelector(':scope > .layer-row-header .layer-chevron')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, id); await frames2(page); }
  const m = await page.evaluate(({ srcId, dstId }) => { document.querySelectorAll('[data-ss-drag]').forEach((e) => e.removeAttribute('data-ss-drag'));
    const a = document.getElementById(srcId)?._layerItem, b = document.getElementById(dstId)?._layerItem;
    if (!a || !b || !b.getBoundingClientRect().height) return { missing: [!a && srcId, !b && dstId, b && !b.getBoundingClientRect().height && dstId + '(높이 0)'].filter(Boolean) };
    a.setAttribute('data-ss-drag', 'src'); if (b !== a) b.setAttribute('data-ss-drag', 'dst'); b.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { ah: a.getBoundingClientRect().height, bh: b.getBoundingClientRect().height }; }, { srcId, dstId });
  expect(m.missing, `[전제] 레이어 줄 ${srcId} · ${dstId}`).toBeUndefined();
  const ty = { into: m.bh / 2, below: m.bh - 2, above: 2, self: m.ah / 2 + 3 }[where];
  await page.dragAndDrop('[data-ss-drag="src"]', where === 'self' ? '[data-ss-drag="src"]' : '[data-ss-drag="dst"]',
    { sourcePosition: { x: 40, y: m.ah / 2 }, targetPosition: { x: where === 'self' ? 52 : 40, y: ty } }); await frames2(page);
}
async function cellStays(page, s, label, dst, where, open) {
  const st0 = await cellState(page);
  expect(st0.n === 6 && st0.live[s.B] === s.g1 && JSON.stringify(st0.saved) === JSON.stringify(st0.live), `[전제] 칸 6 · B 칸 = 그리드1 · 저장본 = 화면 ${JSON.stringify(st0)}`).toBe(true);
  await layerDrop(page, s.B, dst, where, open);
  const st1 = await cellState(page);
  expect({ n: st1.n, live: st1.live, saved: st1.saved, len: st1.len }, `${label} 칸 수·칸 부모(화면·저장본)·이력 길이 그대로`).toEqual({ n: st0.n, live: st0.live, saved: st0.live, len: st0.len });
  expect(s.errs).toEqual([]);
}

test('O1 B 칸 줄 → 그리드1 위 섹션 줄 사이(tTop 줄 아래 끝) = 칸 그리드 밖 0 · 이력 그대로', async ({ page }) => {
  const s = await scene(page); await cellStays(page, s, 'O1', 'tTop', 'below', [s.g1]);
});
test('O1b B 칸 줄 → 그리드1 아래 섹션 줄 사이(tMid 줄 위 끝) = 칸 그리드 밖 0 · 이력 그대로', async ({ page }) => {
  const s = await scene(page); await cellStays(page, s, 'O1b', 'tMid', 'above', [s.g1]);
});
test('O2 B 칸 줄 살짝 끌다 제 줄 위에 놓기 = 칸 그리드 밖 0 · 이력 그대로', async ({ page }) => {
  const s = await scene(page); await cellStays(page, s, 'O2', s.B, 'self', [s.g1]);
});
test('O3 B 칸 줄 → 다른 그리드(그리드2) 칸 E 줄 가운데 = 칸 그리드 밖 0(그리드2 로도 안 감) · 이력 그대로', async ({ page }) => {
  const s = await scene(page); await cellStays(page, s, 'O3', s.E, 'into', [s.g1, s.g2]);
});
test('O4 [지킴] 대조: B 칸 줄 → 같은 그리드 D 칸 줄 아래 반 = 순서 A C/D B(13141 100) · 칸 부모 그대로 · 이력 +1', async ({ page }) => {
  const s = await scene(page);
  expect(await canvasOrder(page, s.g1), '[전제] 그리드1 A B/C D').toBe('ABCD');
  const st0 = await cellState(page);
  await layerDrop(page, s.B, s.D, 'below', [s.g1]);
  const st1 = await cellState(page);
  expect({ order: await canvasOrder(page, s.g1), live: st1.live, saved: st1.saved, len: st1.len }, 'O4 같은 그리드 = 다시 채움 · 칸 부모 그대로 · 이력 +1')
    .toEqual({ order: 'ACDB', live: st0.live, saved: st0.live, len: st0.len + 1 });
  expect(s.errs).toEqual([]);
});
