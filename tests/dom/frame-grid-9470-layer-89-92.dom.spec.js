/* frame-grid-9470-layer-89-92.dom.spec.js — 현빈 13111 · 시트 0.9.15 89~92 · 대성 261208 · 빨강 = 샤샤(13086 하네스 짝) · 고침 = 네갭 · Evaluator 미카사
 *   L89 칸 안 글 둘(tA tB) · tA 진짜 클릭 고름 → 진짜 키 ⌘↓ = 칸 안에서 tA 가 tB 뒤(캔버스에서도 아래) · 칸 차례 그대로
 *       뿌리 짐작: js/editor.js:3646~3650 moveTarget = selBlock.closest('.row') || closest('.frame-block') → 칸(frame-block) 자체를 형제 칸과 바꿈
 *       → 칸 자리는 data-gr/gc(그리드 자리)라 화면 0 · 레이어 줄만 바뀜(현빈 «레이어만 바뀌고 캔버스 안 움직임»)
 *   L90 새 그리드 레이어 이름 = 영문 «Grid»(지금 frame-grid.js:260 '그리드') · 칸 줄 = A•1 꼴(12800 frameGridCellDisplayName · 이미 됨 = [지킴])
 *   L91 레이어 패널 그리드 줄 진짜 클릭 = 캔버스가 그 그리드로 스크롤(블럭 줄은 layer-panel-items.js:274~283 이 함 · 프레임 줄 길엔 없음 짐작)
 *   L92 캔버스에서 그리드 진짜 클릭 고름 = 레이어 패널이 그 줄로 스크롤(줄이 패널 보이는 칸 안)
 *   N93a·N93b 칸 레이어 처음 접힘 · 캔버스 고름 = 그 칸 줄 펼침 + 스크롤(아래 N93 머리)
 * ⛔고정 대기 0(스크롤 = expect.poll) · 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-layer-89-92.dom.spec.js */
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

test('L89 칸 안 글 tA 진짜 클릭 고름 → 진짜 키 ⌘↓ = 칸 안에서 tA 가 tB 뒤 · 캔버스에서도 아래 · 칸 차례 그대로', async ({ page }) => {
  const s = await scene(page, { texts: ['tA', 'tB'] });
  await page.evaluate((h) => document.getElementById(h).scrollIntoView({ block: 'center', behavior: 'instant' }), s.host); await settle(page);
  const read = () => page.evaluate(({ host, a }) => { const A = document.getElementById(a), ta = document.getElementById('tA'), tb = document.getElementById('tB');
    return { inA: [...A.querySelectorAll('.text-block')].map((e) => e.id), cells: [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).map((k) => k.id),
      tAbelow: ta.getBoundingClientRect().top > tb.getBoundingClientRect().top }; }, s);
  const b0 = await read();
  expect(b0, '[전제] 칸 A = tA tB 차례 · tA 가 위').toEqual({ inA: ['tA', 'tB'], cells: [s.a, s.b], tAbelow: false });
  const r = await waitStableRect(page, '#tA');
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 9470 ① 첫 = 그리드
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate(() => document.getElementById('tA').classList.contains('selected')), '[전제] 진짜 클릭 둘째 = tA 고름').toBe(true);
  await page.keyboard.press('Meta+ArrowDown'); await frames2(page);
  expect(await read(), 'L89 ⌘↓ = 칸 A 안 tB tA · tA 가 캔버스에서 아래 · 칸 차례 그대로').toEqual({ inA: ['tB', 'tA'], cells: [s.a, s.b], tAbelow: true });
  expect(s.errs).toEqual([]);
});

test('L90 새 그리드 레이어 이름 = «Grid»(영문) · 칸 줄 = A•1 꼴', async ({ page }) => {
  const s = await scene(page, {});
  /* 전제 고침(네갭 ad227909d 인텔: 칸 줄 null) — 그리드 줄은 접힌 채(93 «칸 레이어 토글 기본 접힘» · lazy 라 칸 줄 안 그림) → 그리드 줄 꺾쇠 진짜 클릭으로 펼친 뒤 읽음 */
  const chev = await page.evaluate((host) => { const it = document.getElementById(host)._layerItem, c = it && it.querySelector('.layer-chevron'); if (!c) return null; it.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; }, s.host);
  expect(chev && chev.w > 0, '[전제] 그리드 레이어 줄 꺾쇠 보임').toBe(true);
  /* 93(미카사 Figma · 지디): 만든 직후는 펴져 있을 수 → 접혀 있을 때만 누름(누름이 접음이 되지 않게) */
  if (await page.evaluate((host) => !!document.getElementById(host)._layerGroup?.classList.contains('collapsed'), s.host)) { await page.mouse.click(chev.x, chev.y); await frames2(page); }
  expect(await page.evaluate((host) => !document.getElementById(host)._layerGroup?.classList.contains('collapsed'), s.host), '[전제] 그리드 줄 펼침').toBe(true);
  const names = await page.evaluate(({ host, a, b }) => { const nm = (id) => { const it = document.getElementById(id)._layerItem; return it ? (it.querySelector('.layer-item-name')?.textContent || '').trim() : null; };
    return { host: nm(host), a: nm(a), b: nm(b) }; }, s);
  expect(names.a !== null && names.host !== null, `[전제] 그리드·칸 레이어 줄 있음 ${JSON.stringify(names)}`).toBe(true);
  expect(names, 'L90 그리드 줄 = Grid · 칸 줄 = A•1 · B•1').toEqual({ host: 'Grid', a: 'A•1', b: 'B•1' });
  expect(s.errs).toEqual([]);
});

test('L91 레이어 패널 그리드 줄 진짜 클릭 = 캔버스가 그 그리드로 스크롤', async ({ page }) => {
  const s = await scene(page, { before: 4 });
  await page.evaluate(() => { const w = document.getElementById('canvas-wrap'); w.scrollTop = 0; }); await settle(page);
  const vis = () => page.evaluate((host) => { const w = document.getElementById('canvas-wrap').getBoundingClientRect(), r = document.getElementById(host).getBoundingClientRect(); return r.top >= w.top && r.top < w.bottom - 40; }, s.host);
  expect(await vis(), '[전제] 그리드 = 캔버스 화면 밖(아래)').toBe(false);
  const row = await page.evaluate((host) => { const it = document.getElementById(host)._layerItem; if (!it) return null; it.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = (it.querySelector('.layer-item-name') || it).getBoundingClientRect(); return { x: r.left + Math.min(30, r.width / 2), y: r.top + r.height / 2 }; }, s.host);
  expect(row, '[전제] 그리드 레이어 줄 있음').toBeTruthy();
  await page.mouse.click(row.x, row.y); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 레이어 줄 진짜 클릭 = 그리드 고름').toBe(true);
  await expect.poll(vis, { message: 'L91 캔버스가 그리드로 스크롤(그리드 윗변이 캔버스 화면 안)', timeout: 3000 }).toBe(true);
  expect(s.errs).toEqual([]);
});

test('L92 캔버스에서 그리드 진짜 클릭 고름 = 레이어 패널이 그 줄로 스크롤', async ({ page }) => {
  const s = await scene(page, { before: 6 });
  const st = await page.evaluate(({ host }) => { const it = document.getElementById(host)._layerItem; const sc = (() => { for (let x = it && it.parentElement; x; x = x.parentElement) { const o = getComputedStyle(x).overflowY; if ((o === 'auto' || o === 'scroll') && x.scrollHeight > x.clientHeight) return x; } return null; })();
    if (sc) sc.scrollTop = 0; return { hasRow: !!it, hasScroller: !!sc }; }, s);
  expect(st, '[전제] 그리드 줄 · 패널 스크롤 칸 있음(줄이 넘침)').toEqual({ hasRow: true, hasScroller: true });
  const rowVis = () => page.evaluate((host) => { const it = document.getElementById(host)._layerItem; if (!it || !it.isConnected) return false; let sc = null; for (let x = it.parentElement; x; x = x.parentElement) { const o = getComputedStyle(x).overflowY; if ((o === 'auto' || o === 'scroll') && x.scrollHeight > x.clientHeight) { sc = x; break; } }
    const r = it.getBoundingClientRect(), b = (sc || document.documentElement).getBoundingClientRect(); return r.height > 0 && r.top >= b.top && r.bottom <= b.bottom; }, s.host);
  expect(await rowVis(), '[전제] 그리드 줄 = 패널 보이는 칸 밖').toBe(false);
  await page.evaluate((a) => document.getElementById(a).scrollIntoView({ block: 'center', behavior: 'instant' }), s.a); await settle(page);
  const r = await waitStableRect(page, `#${s.a}`);
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 9470 ① 첫 클릭 = 그리드
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 캔버스 진짜 클릭 = 그리드 고름').toBe(true);
  await expect.poll(rowVis, { message: 'L92 레이어 패널이 그리드 줄로 스크롤(줄이 패널 보이는 칸 안)', timeout: 3000 }).toBe(true);
  expect(s.errs).toEqual([]);
});

/* N93 — 현빈 13111 ⑤ · 미카사 Figma 실측(/tmp/FIGMA-13111.md) · 지디 판정: 새 그리드 칸 레이어 = 처음(열기 상태) 접힘 · 캔버스에서 칸 안 블럭 고르면 그 칸 줄 자동 펼침 + 레이어 패널 그 줄로 스크롤(92 와 이어짐)
 *   «열기 상태» = 진짜 프로젝트 열기(serializeProject → applyProjectData · 대성 «restoreSnapshot 은 ⌘Z 길») · 열기 전 칸 A 를 진짜 고름으로 펼쳐 둠 · 그리드 줄은 꺾쇠 진짜 클릭으로 펼쳐 칸 줄을 봄(접혀 있을 때만) */
async function reopened93(page) {
  const s = await scene(page, { before: 6, texts: ['tA'] });
  /* 대성 261208: 다시 열기 = 진짜 프로젝트 여는 길(serializeProject → applyProjectData · 로드 · _frame-judge-294 reopen 꼴) · restoreSnapshot(⌘Z 길) 아님
     열기 «전» 칸 A 를 진짜 고름으로 펼쳐 둠(펼침 기억 = _revealGridAncestors) → 열 때 기억을 안 비우면 칸 A 가 펴진 채 = 빨강 */
  await page.evaluate(() => document.getElementById('tA').scrollIntoView({ block: 'center', behavior: 'instant' })); await settle(page);
  const r0 = await waitStableRect(page, '#tA');
  await page.mouse.click(r0.cx, r0.cy); await frames2(page); await page.mouse.click(r0.cx, r0.cy); await frames2(page);
  expect(await page.evaluate(({ a }) => !document.getElementById(a)._layerGroup?.classList.contains('collapsed'), s), '[전제] 열기 전 칸 A 줄 펼침(진짜 고름)').toBe(true);
  await page.evaluate(async () => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); });
  await settle(page);
  const chev = await page.evaluate((host) => { const h = document.getElementById(host), it = h && h._layerItem, c = it && it.querySelector('.layer-chevron'); if (!c) return null; it.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, col: !!h._layerGroup?.classList.contains('collapsed') }; }, s.host);
  expect(chev && chev.w > 0, '[전제] 다시 연 뒤 그리드 줄 꺾쇠 보임').toBe(true);
  if (chev.col) { await page.mouse.click(chev.x, chev.y); await frames2(page); }
  return s;
}
const cellFold = (page, s) => page.evaluate(({ a }) => { const k = document.getElementById(a), g = k && k._layerGroup, t = document.getElementById('tA'), it = t && t._layerItem;
  let sc = null; for (let x = it && it.parentElement; x; x = x.parentElement) { const o = getComputedStyle(x).overflowY; if ((o === 'auto' || o === 'scroll') && x.scrollHeight > x.clientHeight) { sc = x; break; } }
  const r = it && it.isConnected ? it.getBoundingClientRect() : null, b = (sc || document.documentElement).getBoundingClientRect();
  return { cellRow: !!(k && k._layerItem && k._layerItem.isConnected), cellCollapsed: g ? g.classList.contains('collapsed') : null, tRowVisible: !!(r && r.height > 0 && r.top >= b.top && r.bottom <= b.bottom) }; }, s);

test('N93a 다시 연 문서 = 칸 레이어 줄 처음 접힘(칸 안 블럭 줄 안 보임)', async ({ page }) => {
  const s = await reopened93(page);
  const f = await cellFold(page, s);
  expect(f.cellRow, '[전제] 그리드 펼친 뒤 칸 A 줄 있음').toBe(true);
  expect({ cellCollapsed: f.cellCollapsed, tRowVisible: f.tRowVisible }, 'N93a 칸 A 줄 = 접힘 · 그 안 글 줄 안 보임').toEqual({ cellCollapsed: true, tRowVisible: false });
  expect(s.errs).toEqual([]);
});

test('N93b 다시 연 문서 · 캔버스에서 칸 안 글 진짜 클릭 고름 = 그 칸 줄 자동 펼침 + 레이어 패널 그 글 줄로 스크롤', async ({ page }) => {
  const s = await reopened93(page);
  await page.evaluate(() => { const it = document.querySelector('#layer-panel-body .layer-section'); it && it.scrollIntoView({ block: 'start', behavior: 'instant' }); });
  await page.evaluate(() => document.getElementById('tA').scrollIntoView({ block: 'center', behavior: 'instant' })); await settle(page);
  const r = await waitStableRect(page, '#tA');
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 첫 = 그리드
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 둘째 = 글
  expect(await page.evaluate(() => document.getElementById('tA').classList.contains('selected')), '[전제] 진짜 클릭 둘째 = tA 고름').toBe(true);
  await expect.poll(() => cellFold(page, s).then((f) => ({ cellCollapsed: f.cellCollapsed, tRowVisible: f.tRowVisible })), { message: 'N93b 칸 A 줄 펼침 · 글 줄이 패널 보이는 칸 안', timeout: 3000 }).toEqual({ cellCollapsed: false, tRowVisible: true });
  expect(s.errs).toEqual([]);
});
