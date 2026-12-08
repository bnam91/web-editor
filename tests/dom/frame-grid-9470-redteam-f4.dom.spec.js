/* frame-grid-9470-redteam-f4.dom.spec.js — 레드팀 F4 NEWGRID-RT-F4-MERGE-EXPAND-DETACHED-01(/tmp/redteam-9470/REDTEAM-FINDINGS.md) · 넣은 블럭이 조용히 사라짐 · 대성 261208 · 시험 = 샤샤 · 고침 = 블루팀
 *   넓어지는 합치기 뒤 패널·_activeFrame 이 지워진 칸을 붙잡음 → 다음 넣기가 떨어진 칸 안(문서 밖)으로
 *   고침 둘: ⓐ 합친 뒤 frameGridMerge 가 돌려주는 anchor 칸을 고르고 패널 ⓑ 넣기 전 _activeFrame.isConnected 확인 · 끊겼으면 기본 길(넣기 입구 공통)
 *   차림: 2×2 · A1·B1 글 · B1 칸 고름(글 진짜 클릭 둘 → Esc) → #ss-gcell-merge-down(B1+B2) → A2 칸 진짜 클릭 → #ss-gcell-merge-right = 상자 (0,0)~(1,1) 로 넓어져 anchor = A1 · A2 지워짐
 *   RF7 그 뒤 _activeFrame = 살아 있는 anchor 칸(isConnected · r0 c0 · rs2 cs2)
 *   RF8 그 뒤 툴바 텍스트 ▾ → Body 진짜 클릭 = 새 글이 문서에 남음(캔버스 글 수 +1 · 그리드 안) · 저장 → 다시 열기 뒤도
 *   RF9 방어 가드(지디: 사용자 길로 안 섬 · MCP·다른 창 등 바깥 길) 프레임 진짜 클릭 고름 → 문서에서만 뺌 → 섹션 고름 · [전제] 끊긴 _activeFrame → 툴바 Body = 기본 길
 *   RF10(지디 덧) 넓어진 합치기 → 툴바 Body 넣기 = 새 글이 캔버스에 보임(높이 > 0) · 진짜 ⌘Z 한 번 = 넣기 전 저장본(이력 한 칸)
 *   고침 자리(지디): shape-frame.js:38 resolveInsertFrame 맨 앞 isConnected false → null · prop-frame.js:875~877 합친 뒤 anchor 고름 + 패널
 *   ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const { showComp, rpTab } = require('./_comp-tab.js');   // C7c 합친 머리 — 칸 머리(합치기)·새 그리드 판 = Component 탭(네갭 nk-c7c-51 B · 탑 13427 ③)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const texts = (page) => page.evaluate(() => document.querySelectorAll('#canvas .text-block').length);
async function clickBox(page, loc, label) { expect(await loc.count(), `[전제] ${label}`).toBeGreaterThan(0); const l = loc.first(); await l.scrollIntoViewIfNeeded(); const b = await l.boundingBox(); expect(!!b, `[전제] ${label} 보임`).toBe(true); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page); }
async function insertBody(page) {
  await clickBox(page, page.locator(`[onclick*="toggleFpDropdown('fp-text-dropdown')"]`), '툴바 텍스트 ▾');
  await clickBox(page, page.locator('#fp-text-dropdown .fp-menu-item, #fp-text-menu .fp-menu-item').filter({ hasText: /^Body$/ }), '텍스트 Body');
}

async function gridScene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const at = (r, cc) => [...h.children].find((k) => window.isFrameGridCell(k) && +k.dataset.gr === r && +k.dataset.gc === cc);
    [['A1', 0, 0], ['B1', 0, 1]].forEach(([m, r, cc]) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = at(r, cc); window.addTextBlock('body', { content: m }); [...at(r, cc).querySelectorAll('.text-block')].pop().id = 't' + m; });
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  });
  await settle(page);
  return { errs, host };
}
async function expandMerge(page, host) {
  const b = await waitStableRect(page, '#tB1'); await page.mouse.click(b.cx, b.cy); await frames2(page); await page.mouse.click(b.cx, b.cy); await frames2(page);
  await page.keyboard.press('Escape'); await frames2(page);
  expect(await page.evaluate(() => window._activeFrame?.dataset.gridCell === 'true' && window._activeFrame.dataset.gr === '0' && window._activeFrame.dataset.gc === '1'), '[전제] Esc = B1 칸 고름').toBe(true);
  /* C7c 기대 고침(nk-c7c-51 B · RF7·RF8·RF10): 칸 합치기 단추 = kind 띠 _gcellHtml(prop-frame.js:636) = Component 탭 → showComp 넷 뒤 같은 단추 가운데 진짜 클릭 · 누른 뒤 Design */
  await rpTab(page, 'design'); await showComp(page, '#ss-gcell-merge-down', { what: '아래로 합치기(Component)' });
  await clickBox(page, page.locator('#ss-gcell-merge-down'), '아래로 합치기'); await rpTab(page, 'design');
  const a2 = await page.evaluate((host) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '1' && x.dataset.gc === '0'); const r = k.getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; }, host);
  await page.mouse.click(a2.cx, a2.cy); await frames2(page);
  expect(await page.evaluate(() => window._activeFrame?.dataset.gridCell === 'true' && window._activeFrame.dataset.gr === '1' && window._activeFrame.dataset.gc === '0'), '[전제] A2 칸 진짜 클릭 = A2 고름').toBe(true);
  /* ★기대 바뀜(현빈 13624): A2 오른쪽 = 2행 걸친 B1 → 패널 «오른쪽과 합치기» disabled(설명 0 · title 짧은 한 줄) · 진짜 클릭해도 칸 그대로 · 넓어지는 합치기는 범위·⌘M 길만 */
  await rpTab(page, 'design'); await showComp(page, '#ss-gcell-merge-right', { what: '오른쪽으로 합치기(Component)' });
  const bs = await page.evaluate(() => { const b = document.getElementById('ss-gcell-merge-right'); return { disabled: !!b && (b.disabled || b.getAttribute('aria-disabled') === 'true'), title: b?.getAttribute('title') || '' }; });
  expect({ disabled: bs.disabled, short: !bs.title.includes('\n') && bs.title.length <= 40 }, `걸침 = 오른쪽과 합치기 꺼짐 · title 짧은 한 줄(현빈 13624 · «${bs.title}»)`).toEqual({ disabled: true, short: true });
  const m0 = await page.evaluate((host) => window.readFrameGrid(document.getElementById(host)).cells.map((k) => ({ r: k.r, c: k.c, rs: k.rs, cs: k.cs })), host);
  await clickBox(page, page.locator('#ss-gcell-merge-right'), '오른쪽으로 합치기'); await rpTab(page, 'design');
  const m = await page.evaluate((host) => window.readFrameGrid(document.getElementById(host)).cells.map((k) => ({ r: k.r, c: k.c, rs: k.rs, cs: k.cs })), host);
  expect(m, '꺼진 단추 진짜 클릭 = 칸 그대로(현빈 13624)').toEqual(m0);
}

/* ★기대 바뀜(현빈 13624): 패널 넓어짐 합치기 = 꺼짐 → RF7 = 막힌 뒤 _activeFrame = 살아 있는 A2 칸(1,0 · 1×1) · 뜻(고른 칸이 문서에 살아 있음) 그대로 */
test('RF7 넓어짐 꼴 합치기 막힘(현빈 13624) 뒤 _activeFrame = 살아 있는 A2 칸(1,0 · 1×1)', async ({ page }) => {
  const s = await gridScene(page); await expandMerge(page, s.host);
  const a = await page.evaluate(() => { const f = window._activeFrame; return f ? { conn: f.isConnected, cell: f.dataset.gridCell === 'true', r: f.dataset.gr, c: f.dataset.gc, rs: f.dataset.grs || '1', cs: f.dataset.gcs || '1' } : null; });
  expect(a, 'RF7').toEqual({ conn: true, cell: true, r: '1', c: '0', rs: '1', cs: '1' });
  expect(s.errs).toEqual([]);
});
test('RF8 넓어짐 꼴 합치기 막힘(현빈 13624) 뒤 툴바 Body 넣기 = 새 글 문서에 남음(그리드 안) · 저장 → 다시 열기 뒤도', async ({ page }) => {
  const s = await gridScene(page); await expandMerge(page, s.host);
  const n0 = await texts(page);
  await insertBody(page);
  const got = await page.evaluate(({ host, n0 }) => { const all = [...document.querySelectorAll('#canvas .text-block')]; return { n: all.length, inGrid: all.filter((t) => t.closest('#' + host)).length }; }, { host: s.host, n0 });
  expect({ plus1: got.n === n0 + 1 }, `RF8 캔버스 글 ${n0} → ${got.n}`).toEqual({ plus1: true });
  const n1 = got.n;
  await page.evaluate(async () => { window.deselectAll(); window._activeFrame = null; const a = window.serializeProject(); const c = document.getElementById('canvas'); c.innerHTML = ''; await window.applyProjectData(JSON.parse(a)); window.clearHistory?.(); });
  await settle(page);
  expect(await texts(page), 'RF8 다시 연 뒤 글 수 그대로').toBe(n1);
  expect(s.errs).toEqual([]);
});
/* RF9 전제 고침(지디 (가) · 앱 손 0 · 대성 261208): 끊긴 _activeFrame 을 Delete 가 아닌 길로 — Delete 는 _activeFrame 을 지워 가드를 안 지났을 수
   길 = 프레임 넣기(이력 한 칸) → 진짜 클릭으로 그 프레임 고름(_activeFrame = F) → 진짜 ⌘Z 로 넣기 되돌림(F 문서에서 빠짐 · _activeFrame 은 안 지움)
   → 섹션 고름(차림 · _activeFrame 손 0) · [전제] 넣기 직전 _activeFrame 있음 + isConnected false = resolveInsertFrame 가드를 실제 지남 → 툴바 Body = 기본 길 */
test('RF9 끊긴 _activeFrame(프레임 진짜 클릭 고름 → 문서에서 빠짐) · 섹션 고름 → 툴바 Body 넣기 = 기본 길(문서에 남음 · 섹션 안)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const fid = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.clearHistory?.(); window.pushHistory?.();
    window.addFrameBlock(); const F = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].pop();   // 판17: 넣은 뒤 updateFrameBlock(block-factory.js updateFrameBlock 끝 pushHistory)이 이력 칸을 더 찍어 ⌘Z 가 크기만 되돌렸음 → 넣기를 이력 꼭대기로(기본 크기 그대로)
    window.deselectAll(); F.scrollIntoView({ block: 'center', behavior: 'instant' }); return F.id;
  });
  await settle(page);
  const r = await waitStableRect(page, `#${fid}`); await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate((id) => window._activeFrame?.id === id, fid), '[전제] 진짜 클릭 = 프레임 고름 · _activeFrame').toBe(true);
  /* ★지디 판정: 끊긴 _activeFrame 은 사용자 길로 안 섬(Delete·⌘Z 다 _activeFrame 을 비움 · 판18 받은 값 af:false) → resolveInsertFrame 가드 = 방어 가드(MCP · 다른 창 등 바깥 길)
     시험 = 고른 채 프레임을 문서에서만 빼는 방어 꼴(_activeFrame 손 0) */
  await page.evaluate((id) => document.getElementById(id).remove(), fid); await frames2(page);
  expect(await page.evaluate((id) => !document.getElementById(id), fid), '[전제] 프레임 문서에서 빠짐(_activeFrame 은 그대로)').toBe(true);
  await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block'); if (!sec.classList.contains('selected')) sec.classList.add('selected'); });   // 섹션 고름(차림 · _activeFrame 손 0)
  const pre = await page.evaluate(() => ({ af: !!window._activeFrame, conn: window._activeFrame ? window._activeFrame.isConnected : null, sec: !!document.querySelector('#canvas .section-block.selected') }));
  expect(pre, '[전제] 넣기 직전 = 끊긴 _activeFrame(가드 지남) · 섹션 고름').toEqual({ af: true, conn: false, sec: true });
  const n0 = await texts(page);
  await insertBody(page);
  const got = await page.evaluate(() => { const all = [...document.querySelectorAll('#canvas .text-block')]; const t = all[all.length - 1]; return { n: all.length, inSec: !!(t && t.isConnected && t.closest('.section-block')) }; });
  expect({ plus1: got.n === n0 + 1, inSec: got.inSec }, `RF9 글 ${n0} → ${got.n}`).toEqual({ plus1: true, inSec: true });
  expect(errs).toEqual([]);
});
test('RF10 넓어짐 꼴 합치기 막힘(현빈 13624) → 툴바 Body 넣기 = 새 글 캔버스에 보임 · 진짜 ⌘Z 한 번 = 넣기 전 저장본', async ({ page }) => {
  const s = await gridScene(page); await expandMerge(page, s.host);
  const before = await page.evaluate(() => [...document.querySelectorAll('#canvas .text-block')].map((t) => t.id || t.outerHTML.length));
  const ser0 = await page.evaluate(() => window.getSerializedCanvas());
  await insertBody(page);
  const vis = await page.evaluate((before) => { const nw = [...document.querySelectorAll('#canvas .text-block')].filter((t) => !before.includes(t.id || t.outerHTML.length)); const t = nw[0]; if (!t) return null; const r = t.getBoundingClientRect(); return { conn: t.isConnected, h: r.height, w: r.width }; }, before);
  expect(vis && vis.conn && vis.h > 0 && vis.w > 0, `RF10 새 글 캔버스에 보임 ${JSON.stringify(vis)}`).toBe(true);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await page.keyboard.press('Meta+z'); await frames2(page);
  expect(await page.evaluate(() => window.getSerializedCanvas()) === ser0, 'RF10 ⌘Z 한 번 = 넣기 전 저장본').toBe(true);
  expect(s.errs).toEqual([]);
});
