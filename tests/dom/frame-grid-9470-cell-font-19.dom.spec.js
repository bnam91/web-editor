/* frame-grid-9470-cell-font-19.dom.spec.js — 13249 ①⑨(시트 프레임모드 48·49행) · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   ① 툴바 새 그리드(#fp-newgrid-btn) → 패널 피커 진짜 클릭 = 행 높이 고름(어긋남 0) · 새 그리드 기본 행 높이 222(호스트 폭 716)
 *   ⑨ 칸 안 글 크기 = 옛 그리드 칸 꼴: 툴바 Body = 24px · 단축키 1·2·3 = 36/32/28 · 칸 밖 섹션 글은 지금 크기(editor-layout.css:472-485 h1 104 · h2 72 · h3 52)
 *   F1 툴바 새 그리드 → 피커 2×2 진짜 클릭 = 두 행 높이 같음 · 둘 다 222
 *   F2 같은 길 피커 3×3 = 세 행 다 222
 *   F3 칸 진짜 클릭 고름 → 툴바 Text ▸ Body 진짜 클릭 = 칸 안 새 글 24px
 *   F3b 칸 안 «글» 진짜 클릭 고른 채(칸 고름 아님) → 툴바 Body = 새 글이 칸 안이면 24px · 칸 밖이면 그 자리 크기 기록만(지디 확인 · 대성 덧)
 *   F4 칸 안 글 진짜 클릭 고름 → 진짜 키 1·2·3 = 36 / 32 / 28
 *   F5 [지킴] 칸 밖 섹션 글 1·2·3 = 104 / 72 / 52(지금 크기 그대로)
 *   F6 [지킴] 칸 안 글을 레이어 진짜 끌기로 칸 밖(섹션)으로 꺼냄 = 크기 꺼내기 전 그대로(덮지 않음)
 *   F7 [지킴] 칸 안 글 패널 글자 크기(#txt-size-number) 30 진짜 입력 → 다시 열기(serializeProject → applyProjectData) = 30 그대로
 *   크기 = 글 내용 요소(.tb-h1/.tb-h2/.tb-h3/.tb-body) computed font-size(캔버스 px) · ⛔고정 대기 0 · 인텔 = 문법만(대성 판) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const fs = (page, id) => page.evaluate((id) => { const e = document.getElementById(id)?.querySelector('.tb-h1,.tb-h2,.tb-h3,.tb-body,.tb-caption'); return e ? Math.round(parseFloat(getComputedStyle(e).fontSize)) : null; }, id);

/* ── ① 툴바 새 그리드 + 피커 ── */
/* 판54 차림 고침(대성): 하네스 부팅 = globals.js:13 레거시 폴백 padX 32(저장본에 padX 없는 옛 문서용) → 섹션 안 폭 860−64 = 796 · 실앱 새 프로젝트 기본 = padX 72(io/empty-project.js:15) → 860−144 = 716
   ⇒ 페이지 padX 72 로 맞춤(state.pageSettings + 지금 페이지 + applyPagePadX · prop-page.js:282) · 시험 창 1440×900 · 단언·누름 점 무변 */
async function freshGrid(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const st = window.state; st.pageSettings.padX = 72; const pg = st.pages.find((p) => p.id === st.currentPageId) || st.pages[0]; if (pg?.pageSettings) pg.pageSettings.padX = 72;
    await window.addSection(); window.applyPagePadX(72); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); });
  await settle(page);
  const n0 = await page.evaluate(() => document.querySelectorAll('#canvas .frame-block[data-layout="grid"]').length);
  await page.locator('#fp-newgrid-btn').click(); await frames2(page);
  const host = await page.evaluate(() => { const hs = [...document.querySelectorAll('#canvas .frame-block[data-layout="grid"]')]; const h = hs.pop(); h?.scrollIntoView({ block: 'center', behavior: 'instant' }); return h ? { id: h.id, n: hs.length + 1, sel: h.classList.contains('selected'), w: h.offsetWidth } : null; });
  expect(host && host.n === n0 + 1 && host.sel, `[전제] 툴바 새 그리드 = 하나 생기고 골라짐 ${JSON.stringify(host)}`).toBe(true);
  expect(host.w, '[전제] 호스트 폭 716').toBe(716);
  await settle(page);
  return { errs, host: host.id };
}
async function pickSize(page, host, C, R) {
  const cell = page.locator(`#panel-right #ss-grid-picker .grid-picker-cell[data-r="${R}"][data-c="${C}"]`);
  expect(await cell.count(), `[전제] 피커 칸 ${C}×${R}`).toBe(1);
  await cell.scrollIntoViewIfNeeded(); await cell.click(); await frames2(page); await settle(page);
  const g = await page.evaluate((host) => window.readFrameGrid(document.getElementById(host)), host);
  expect({ c: g.cols.length, r: g.rows.length }, '[전제] 피커 = 칸 수').toEqual({ c: C, r: R });
}
const rowHeights = (page, host) => page.evaluate((host) => { const ks = [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k) && (+k.dataset.grs || 1) === 1);
  const R = Math.max(...ks.map((k) => +k.dataset.gr)) + 1; return Array.from({ length: R }, (_, r) => Math.max(...ks.filter((k) => +k.dataset.gr === r).map((k) => k.offsetHeight))); }, host);

test('F1 툴바 새 그리드 → 피커 2×2 진짜 클릭 = 두 행 높이 같음 · 222', async ({ page }) => {
  const s = await freshGrid(page);
  await pickSize(page, s.host, 2, 2);
  expect(await rowHeights(page, s.host), 'F1 행 높이(캔버스 px)').toEqual([222, 222]);
  expect(s.errs).toEqual([]);
});
test('F2 툴바 새 그리드 → 피커 3×3 = 세 행 다 222', async ({ page }) => {
  const s = await freshGrid(page);
  await pickSize(page, s.host, 3, 3);
  expect(await rowHeights(page, s.host), 'F2 행 높이(캔버스 px)').toEqual([222, 222, 222]);
  expect(s.errs).toEqual([]);
});
test('F3 칸 진짜 클릭 고름 → 툴바 Text ▸ Body 진짜 클릭 = 칸 안 새 글 24px', async ({ page }) => {
  const s = await freshGrid(page);
  const k = await page.evaluate((host) => { const c = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '0' && x.dataset.gc === '0'); const b = c.getBoundingClientRect(); return { id: c.id, x: b.left + 6, y: b.top + 6 }; }, s.host);
  await page.mouse.click(k.x, k.y); await frames2(page);   // 그리드 골라진 채(툴바가 고름) 칸 빈 곳 = 칸
  expect(await page.evaluate((id) => window._activeFrame?.id === id, k.id), '[전제] 칸 고름').toBe(true);
  const before = await page.evaluate((id) => [...document.getElementById(id).querySelectorAll('.text-block')].map((t) => t.id || (t.id = 'old_' + Math.random().toString(36).slice(2, 7))), k.id);
  await page.locator('#fp-text-dropdown .fp-dropdown-trigger').click(); await frames2(page);
  await page.locator('#fp-text-menu .fp-menu-item', { hasText: /^Body$/ }).click(); await frames2(page);
  const nid = await page.evaluate(({ id, before }) => { const n = [...document.getElementById(id).querySelectorAll('.text-block')].find((t) => !before.includes(t.id)); if (n && !n.id) n.id = 'tNew'; return n ? n.id : null; }, { id: k.id, before });
  expect(nid, '[전제] 새 글 = 칸 안').toBeTruthy();
  expect(await fs(page, nid), 'F3 칸 안 Body').toBe(24);
  expect(s.errs).toEqual([]);
});

/* F3b(지디 확인 · 대성 덧) — 칸 안 «글» 고른 채(칸 고름 아님) 툴바 Body = 새 글이 칸 안이면 24px · 칸 밖으로 가면 그 자리 크기 = 기록만(단언 0) */
test('F3b 칸 안 글 진짜 클릭 고른 채 → 툴바 Text ▸ Body 진짜 클릭 = 새 글 칸 안이면 24px(칸 밖이면 기록만)', async ({ page }) => {
  const s = await freshGrid(page);
  const t = await page.evaluate((host) => { const c = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '0' && x.dataset.gc === '0'); const tb = c.querySelector('.text-block'); if (!tb) return null; tb.id = tb.id || 'tPh'; return tb.id; }, s.host);
  expect(t, '[전제] 칸(0·0) 안 글(새 그리드 자리 글)').toBeTruthy();
  const r = await waitStableRect(page, '#' + t);
  for (let i = 0; i < 2; i++) {   // 그리드 골라진 채 → 칸 안 글 진짜 클릭(9470 ① · 둘째까지)
    if (await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), t)) break;
    await page.mouse.click(r.cx, r.cy); await frames2(page);
  }
  expect(await page.evaluate((id) => ({ sel: document.getElementById(id).classList.contains('selected'), editing: !!document.querySelector('.text-block.editing') }), t), '[전제] 칸 안 글 고름(편집 아님)').toEqual({ sel: true, editing: false });
  const before = await page.evaluate(() => [...document.querySelectorAll('#canvas .text-block')].map((e) => e.id || (e.id = 'old_' + Math.random().toString(36).slice(2, 7))));
  await page.locator('#fp-text-dropdown .fp-dropdown-trigger').click(); await frames2(page);
  await page.locator('#fp-text-menu .fp-menu-item', { hasText: /^Body$/ }).click(); await frames2(page);
  const n = await page.evaluate((before) => { const e = [...document.querySelectorAll('#canvas .text-block')].find((x) => !before.includes(x.id)); if (!e) return null; e.id = e.id || 'tNew3b'; const k = e.closest('[data-grid-cell="true"]'); return { id: e.id, inCell: !!k, cell: k?.id || null }; }, before);
  expect(n, '[전제] 새 글 생김').toBeTruthy();
  const size = await fs(page, n.id);
  console.log('F3B ' + JSON.stringify({ ...n, size }));
  test.info().annotations.push({ type: 'F3b 자리·크기', description: JSON.stringify({ ...n, size }) });
  if (n.inCell) expect(size, 'F3b 칸 안 새 Body').toBe(24);
  expect(s.errs).toEqual([]);
});

/* ── ⑨ 칸 안 글 · 칸 밖 글 ── */
async function textScene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const reset = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; };
    const put = (id, content, into) => { reset(); if (into) window._activeFrame = into; const b = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body', { content }); [...sec.querySelectorAll('.text-block')].find((e) => !b.has(e)).id = id; };
    put('tTop', '섹션 위 글');
    reset(); const g = window.addFrameGrid({ cols: 2, rows: 1, colGap: 24, rowGap: 24, cellPad: 16 }); const h = document.getElementById(g);
    h.dataset.gridRows = JSON.stringify([{ s: '200px' }]); window.applyFrameGrid(h);
    const k0 = [...h.children].find((x) => window.isFrameGridCell(x) && x.dataset.gc === '0');
    put('tCell', '칸 글', k0);
    put('tSec', '섹션 아래 글');
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: g, cell: k0.id, inCell: document.getElementById('tCell').closest('[data-grid-cell="true"]') === k0 };
  });
  await settle(page);
  expect(ids.inCell, '[전제] tCell = 칸 안').toBe(true);
  return { errs, ...ids };
}
async function pickText(page, id) {   // 진짜 클릭 — 칸 안이면 둘째 클릭에 글(9470 ①) · 칸 밖이면 첫 클릭
  const r = await waitStableRect(page, '#' + id);
  for (let i = 0; i < 2; i++) {
    if (await page.evaluate((id) => document.getElementById(id).classList.contains('selected') && !document.querySelector('.text-block.editing'), id)) break;
    await page.mouse.click(r.cx, r.cy); await frames2(page);
  }
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected') && !document.querySelector('.text-block.editing'), id), `[전제] ${id} 고름(편집 아님)`).toBe(true);
}
async function digits(page, id) {
  const out = [];
  for (const d of ['1', '2', '3']) { await page.keyboard.press(d); await frames2(page); out.push(await fs(page, id)); }
  return out;
}
async function layerDrop(page, srcId, dstId, where, open = []) {   // cell-out-13249 꼴(page.dragAndDrop)
  await page.evaluate(() => window.buildLayerPanel()); await frames2(page);
  for (const id of open) { await page.evaluate((id) => { const g = document.getElementById(id)?._layerGroup; if (g && g.classList.contains('collapsed')) g.querySelector(':scope > .layer-row-header .layer-chevron')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, id); await frames2(page); }
  const m = await page.evaluate(({ srcId, dstId }) => { document.querySelectorAll('[data-ss-drag]').forEach((e) => e.removeAttribute('data-ss-drag'));
    const a = document.getElementById(srcId)?._layerItem, b = document.getElementById(dstId)?._layerItem;
    if (!a || !b || !b.getBoundingClientRect().height) return { missing: [!a && srcId, !b && dstId].filter(Boolean) };
    a.setAttribute('data-ss-drag', 'src'); b.setAttribute('data-ss-drag', 'dst'); b.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { ah: a.getBoundingClientRect().height, bh: b.getBoundingClientRect().height }; }, { srcId, dstId });
  expect(m.missing, `[전제] 레이어 줄 ${srcId} · ${dstId}`).toBeUndefined();
  await page.dragAndDrop('[data-ss-drag="src"]', '[data-ss-drag="dst"]', { sourcePosition: { x: 40, y: m.ah / 2 }, targetPosition: { x: 40, y: where === 'below' ? m.bh - 2 : m.bh / 2 } }); await frames2(page);
}

test('F4 칸 안 글 진짜 클릭 고름 → 진짜 키 1·2·3 = 36 / 32 / 28', async ({ page }) => {
  const s = await textScene(page);
  await pickText(page, 'tCell');
  expect(await digits(page, 'tCell'), 'F4 칸 안 1·2·3').toEqual([36, 32, 28]);
  expect(s.errs).toEqual([]);
});
test('F5 [지킴] 칸 밖 섹션 글 1·2·3 = 104 / 72 / 52(지금 크기 그대로)', async ({ page }) => {
  const s = await textScene(page);
  await pickText(page, 'tSec');
  expect(await digits(page, 'tSec'), 'F5 섹션 1·2·3').toEqual([104, 72, 52]);
  expect(s.errs).toEqual([]);
});
test('F6 [지킴] 칸 안 글을 레이어 진짜 끌기로 섹션으로 꺼냄 = 크기 꺼내기 전 그대로', async ({ page }) => {
  const s = await textScene(page);
  const f0 = await fs(page, 'tCell');
  await layerDrop(page, 'tCell', 'tTop', 'below', [s.host, s.cell]);
  expect(await page.evaluate(() => !document.getElementById('tCell').closest('[data-grid-cell="true"]')), '[전제] tCell = 칸 밖').toBe(true);
  expect(await fs(page, 'tCell'), `F6 꺼낸 뒤 크기(전 ${f0})`).toBe(f0);
  expect(s.errs).toEqual([]);
});
test('F7 [지킴] 칸 안 글 패널 크기 30 진짜 입력 → 다시 열기 = 30 그대로', async ({ page }) => {
  const s = await textScene(page);
  await pickText(page, 'tCell');
  const box = page.locator('#txt-size-number'); expect(await box.count(), '[전제] #txt-size-number').toBe(1);
  await box.scrollIntoViewIfNeeded(); await box.click({ clickCount: 3 }); await page.keyboard.type('30'); await page.keyboard.press('Enter'); await frames2(page);
  expect(await fs(page, 'tCell'), '[전제] 패널 30').toBe(30);
  await page.evaluate(async () => { window.deselectAll(); window._activeFrame = null; const o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o)); });
  await settle(page);
  expect(await fs(page, 'tCell'), 'F7 다시 열기 뒤').toBe(30);
  expect(s.errs).toEqual([]);
});
