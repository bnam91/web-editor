/* frame-grid-9470-merge-quiet.dom.spec.js — 새 그리드 합치기 = 엑셀 꼴 · 알림 0 · ⌘Z 한 번(현빈 확정 13613·13617 · 대성 · 시험 = 샤샤 · 고침 = 네갭)
 *   ⓐ 합친 칸 걸치면 고르기 넓어짐 그대로 ⓑ 값 = 왼쪽 위 칸만 · 나머지 칸 블럭 지움 ⓒ 알림 0(토스트·경고) ⓓ ⌘Z 한 번 복구
 *   차림: 2×2 · 행 120px · 칸마다 글(tA1 tB1 tA2 tB2) · 길 넷(진짜 손):
 *     Q1 패널 «오른쪽과 합치기»(#ss-gcell-merge-right · Component 탭) — A1 칸 고름
 *     Q2 패널 «아래와 합치기»(#ss-gcell-merge-down) — A1 칸 고름
 *     Q3 (현빈 13624) B1 아래로 합친 뒤 A2 고름 → «오른쪽과 합치기» = 걸침이라 disabled · 눌러도 그대로 · Q1·Q2 = 걸침 없음 = 켜짐
 *     Q4 끌어 고른 범위 «칸 합치기 (N칸)»(#ss-grid-merge-range · Component 탭) — A1~B2
 *     Q5 ⌘M(진짜 키) — A1~B2 범위
 *   단언: ⑴ 알림 0 = showToast 엿보기 0 · #editor-toast 빈 글(합치기 전에 비움) ⑵ 왼쪽 위 글 그대로 · 나머지 글 DOM 에서 빠짐 ⑶ 진짜 ⌘Z 한 번 = 합치기 전 칸 수·span·지운 글 id 그대로
 *   기대(e941121dd): Q1·Q2·Q3 = 빨강(prop-frame.js:847 _do 토스트 · Q3 = 걸침 단추 켜져 있음) · Q4·Q5 = [지킴] 초록(걸침 범위 = 넓혀 합침 · 알림 0) · 칸 수 줄이기(K7)·머리띠 지우기 토스트 = 합치기 밖 손 0
 * ⛔고정 대기 0 · 인텔 = 문법만(대성 판) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const { showComp, rpTab } = require('./_comp-tab.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const MARKS = [['A1', 0, 0], ['B1', 0, 1], ['A2', 1, 0], ['B2', 1, 1]];

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async (MARKS) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 12 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '120px' }, { s: '120px' }]); window.applyFrameGrid(h);
    const at = (r, cc) => [...h.children].find((k) => window.isFrameGridCell(k) && +k.dataset.gr === r && +k.dataset.gc === cc);
    MARKS.forEach(([m, r, cc]) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = at(r, cc); window.addTextBlock('body', { content: m }); [...at(r, cc).querySelectorAll('.text-block')].pop().id = 't' + m; });
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  }, MARKS);
  await settle(page);
  return { errs, host };
}
/* 칸 상태 = 칸마다 자리·span·든 글 id · 문서에 남은 글 id */
const state = (page, host) => page.evaluate((host) => ({
  cells: [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (+a.dataset.gr - +b.dataset.gr) || (+a.dataset.gc - +b.dataset.gc))
    .map((k) => `${k.dataset.gr},${k.dataset.gc} ${k.dataset.grs || 1}×${k.dataset.gcs || 1} [${[...k.querySelectorAll('.text-block')].map((t) => t.id).join(' ')}]`),
  texts: ['tA1', 'tB1', 'tA2', 'tB2'].filter((id) => document.getElementById(id)),
  a1: (document.getElementById('tA1')?.querySelector('[class^="tb-"]')?.textContent || '').trim(),
}), host);
/* 알림 엿보기 — 합치기 전에 비움 · showToast 부름 수 + #editor-toast 글 */
const armToast = (page) => page.evaluate(() => { window.__mqToasts = []; if (!window.__mqOrig) { window.__mqOrig = window.showToast; window.showToast = (m, ...a) => { window.__mqToasts.push(String(m)); return window.__mqOrig?.(m, ...a); }; }
  const t = document.getElementById('editor-toast'); if (t) { t.textContent = ''; t.classList.remove('show'); } });
const toastNow = (page) => page.evaluate(() => ({ calls: window.__mqToasts || [], text: (document.getElementById('editor-toast')?.textContent || '').trim() }));
async function undoKey(page) { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page); }
const cellAt = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c); const b = k.getBoundingClientRect(); return { id: k.id, l: b.left, t: b.top, cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, { host, r, c });
/* 칸 고름 = 그 칸 글 진짜 클릭 둘 → Esc(112 F4 expandMerge 꼴) */
async function pickCell(page, host, mark, r, c) {
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; });
  const b = await waitStableRect(page, '#t' + mark); await page.mouse.click(b.cx, b.cy); await frames2(page); await page.mouse.click(b.cx, b.cy); await frames2(page);
  await page.keyboard.press('Escape'); await frames2(page);
  expect(await page.evaluate(({ r, c }) => window._activeFrame?.dataset.gridCell === 'true' && +window._activeFrame.dataset.gr === r && +window._activeFrame.dataset.gc === c, { r, c }), `[전제] Esc = ${mark} 칸 고름`).toBe(true);
}
/* 현빈 13624 — 패널 «오른쪽과/아래와 합치기» = 옆 칸과 행/열 크기 다르면(합친 칸 걸침) disabled · 설명 0(title 은 짧은 한 줄 · 12108) */
const btnState = (page, sel) => page.evaluate((sel) => { const b = document.querySelector(sel); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true', title: b.getAttribute('title') || '' } : null; }, sel);
const shortTitle = (t) => !t.includes('\n') && t.length <= 40;
async function compClick(page, sel, what, { disabled = null } = {}) {   // Component 탭(C7c · 탑 13427 ③) — showComp 넷 뒤 단추 가운데 진짜 클릭 · Design 으로
  await rpTab(page, 'design');
  const loc = await showComp(page, sel, { what });
  if (disabled !== null) { const st = await btnState(page, sel); expect({ disabled: st.disabled, shortTitle: shortTitle(st.title) }, `${what} 단추 ${disabled ? '꺼짐' : '켜짐'} · title 짧은 한 줄(현빈 13624 · 받은 «${st.title}»)`).toEqual({ disabled, shortTitle: true }); }
  const b = await loc.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page);
  await rpTab(page, 'design');
}
/* 범위 A1~B2 — 칸 빈 곳(왼 위 안쪽 4px · 칸 패딩)에서: 첫 클릭 = 그리드 고름(9470 ①) → A1 → B2 끌기(106 꼴) */
async function rangeAll(page, host) {
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; });
  const B1 = await cellAt(page, host, 0, 1);
  await page.mouse.click(B1.l + 4, B1.t + 4); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 첫 클릭 = 그리드').toBe(true);
  const A = await cellAt(page, host, 0, 0), D = await cellAt(page, host, 1, 1);
  await page.mouse.move(A.l + 4, A.t + 4); await page.mouse.down(); await page.mouse.move(A.l + 12, A.t + 12, { steps: 3 });
  await page.mouse.move(D.l + 4, D.t + 4, { steps: 12 }); await frames2(page); await page.mouse.up(); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).querySelectorAll(':scope > .fg-cell-selected').length, host), '[전제] 범위 네 칸').toBe(4);
}
async function checkMerge(page, s, label, before, want) {
  const after = await state(page, s.host), t = await toastNow(page);
  expect({ calls: t.calls, text: t.text }, `${label} ⑴ 알림 0`).toEqual({ calls: [], text: '' });
  expect({ texts: after.texts, a1: after.a1, cells: after.cells }, `${label} ⑵ 왼쪽 위 글 그대로 · 나머지 글 빠짐`).toEqual(want);
  await undoKey(page);
  expect(await state(page, s.host), `${label} ⑶ 진짜 ⌘Z 한 번 = 합치기 전(칸 수·span·지운 글 id)`).toEqual(before);
}
const FULL = { texts: ['tA1'], a1: 'A1', cells: ['0,0 2×2 [tA1]'] };

test('Q1 패널 «오른쪽과 합치기» = 알림 0 · A1 만 · B1 글 빠짐 · ⌘Z 한 번', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s.host, 'A1', 0, 0);
  const before = await state(page, s.host); await armToast(page);
  await compClick(page, '#ss-gcell-merge-right', '오른쪽과 합치기', { disabled: false });   // 걸침 없음 = 켜짐(현빈 13624)
  await checkMerge(page, s, 'Q1', before, { texts: ['tA1', 'tA2', 'tB2'], a1: 'A1', cells: ['0,0 1×2 [tA1]', '1,0 1×1 [tA2]', '1,1 1×1 [tB2]'] });
  expect(s.errs).toEqual([]);
});
test('Q2 패널 «아래와 합치기» = 알림 0 · A1 만 · A2 글 빠짐 · ⌘Z 한 번', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s.host, 'A1', 0, 0);
  const before = await state(page, s.host); await armToast(page);
  await compClick(page, '#ss-gcell-merge-down', '아래와 합치기', { disabled: false });   // 걸침 없음 = 켜짐(현빈 13624)
  await checkMerge(page, s, 'Q2', before, { texts: ['tA1', 'tB1', 'tB2'], a1: 'A1', cells: ['0,0 2×1 [tA1]', '0,1 1×1 [tB1]', '1,1 1×1 [tB2]'] });
  expect(s.errs).toEqual([]);
});
/* ★기대 바뀜(현빈 13624 «구구절절 설명 말고 비활성화») — 패널 단추 넓어짐 꼴(합친 칸 걸침) = disabled · 진짜 클릭해도 칸·span·글 그대로 · 넓어지는 합치기는 범위·⌘M(Q4·Q5)만 */
test('Q3 B1 아래 합친 뒤 A2 고름 → «오른쪽과 합치기» disabled(걸침 · 현빈 13624) · 진짜 클릭해도 칸·span·글 그대로 · 알림 0', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s.host, 'B1', 0, 1);
  await armToast(page);
  await compClick(page, '#ss-gcell-merge-down', '아래와 합치기(B1)', { disabled: false });
  const t1 = await toastNow(page);
  expect({ calls: t1.calls, text: t1.text }, 'Q3 첫 합치기(B1+B2) ⑴ 알림 0').toEqual({ calls: [], text: '' });
  expect((await state(page, s.host)).cells, '[전제] B1 2×1 · B2 글 빠짐').toEqual(['0,0 1×1 [tA1]', '0,1 2×1 [tB1]', '1,0 1×1 [tA2]']);
  await pickCell(page, s.host, 'A2', 1, 0);
  const before = await state(page, s.host); await armToast(page);
  await compClick(page, '#ss-gcell-merge-right', '오른쪽과 합치기(A2 · 오른쪽 = 2행 걸친 B1)', { disabled: true });
  const t2 = await toastNow(page);
  expect({ calls: t2.calls, text: t2.text, st: await state(page, s.host) }, 'Q3 꺼진 단추 진짜 클릭 = 칸·span·글 그대로 · 알림 0').toEqual({ calls: [], text: '', st: before });
  expect(s.errs).toEqual([]);
});
test('Q4 [지킴] 끌어 고른 범위 «칸 합치기 (4칸)» = 알림 0 · A1 만 · ⌘Z 한 번', async ({ page }) => {
  const s = await scene(page);
  await rangeAll(page, s.host);
  const before = await state(page, s.host); await armToast(page);
  await compClick(page, '#ss-grid-merge-range', '칸 합치기 (4칸)');
  await checkMerge(page, s, 'Q4', before, FULL);
  expect(s.errs).toEqual([]);
});
test('Q5 [지킴] 범위 진짜 ⌘M = 알림 0 · A1 만 · ⌘Z 한 번', async ({ page }) => {
  const s = await scene(page);
  await rangeAll(page, s.host);
  const before = await state(page, s.host); await armToast(page);
  await page.keyboard.press('Meta+m'); await frames2(page);
  await checkMerge(page, s, 'Q5', before, FULL);
  expect(s.errs).toEqual([]);
});
