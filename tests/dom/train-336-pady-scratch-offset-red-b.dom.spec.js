/* train-336-pady-scratch-offset-red-b.dom.spec.js — #336 PAGE-PADY-SCRATCH-OFFSET-01 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 train aece5f46a(1e4c91ba9 #197 든 판)
 *   원문: 옛 문서 페이지 padY(기본 32)가 캔버스에 실리며 섹션이 32 내려가 스크래치 아이템(캔버스 층 절대좌표)과 32 어긋남
 *   ★지디 판 ⓑ(탑-b 261217): 좌표 뜻 무변 + 옛 문서만 로드 때 아이템 y += padY 한 번 + 옮김 표식 새 키 하나(저장 데이터에 남음 · 키 이름 = 고칠 손 pos 가 정함 → 아래 ITEM_KEY 한 자리만 고침 · 자리 = 아이템(IndexedDB))
 *   ★기대 바뀜(1af8d3df0 대비): 옛 R4 «열기만으로 저장 바이트 무변» 걷음 — ⓑ 는 옛 문서를 열 때 아이템 y·표식을 바꿔 씀(뜻이 반대) · 옛 R2(끌기)·R3(마키)는 ⓑ 와 안 어긋나 K2·K3 지킴으로 남김
 *   옛 문서 = 지금 앱이 만든 저장본에서 표식 걷고 pageSettings.padY 32(empty-project 기본 · 미카사 21판 사본의 사본 proj.json 과 같은 32) — 아이템은 padY 0 화면(옛 앱)에서 둠
 *   R1 옛 문서 열기 = 아이템 화면 자리 = 옛 앱 자리(섹션 위 끝과 거리 40 그대로)
 *   R2 옛 문서 열기 → 저장 → 다시 열기 = 한 번만 더함(top = 처음 + 32 · +64 아님) · 저장본에 표식 있음
 *   R3 새 문서(지금 앱 · padY 32 에서 둠) = 저장본에 표식 있음 · 다시 열어도 아이템 top·저장 바이트 무변
 *   R4 페이지 둘 padY 다름(1 = 32 · 2 = 0) 옛 문서 = 아이템마다 제 페이지 padY 만큼(1 = +32 · 2 = +0)
 *   R4b 옛 문서(표식 없음) 페이지 A(padY 32) 아이템 복사(합성 ⌘C keydown) → 페이지 B(padY 0)에 붙임(합성 paste 이벤트 · 같은 그림) = B 섹션 기준 화면 자리 = A 에서 보이던 자리(섹션 위 끝 +40 · 더함 두 번 0)
 *   ★표식 자리 갈음(지디 판 ⓑ · 495b0af63 뒤): 페이지 키 → 아이템 키 padYShift(스크래치 아이템마다 · IndexedDB 아이템 쪽) · R2·R3·R5 표식 단언 = 아이템 padYShift · 옛 문서 = IDB 아이템 표식 걷음
 *   R6 끊긴 저장 — 아이템 IDB 쓰기는 됐는데 프로젝트 저장 전에 끊김(저장 함수 막음) → 옛 프로젝트 다시 열기 = 한 번만 더함(dy 40)
 *   R5 표식 있는 문서 + padY 32 → 48 로 바꿔 열기 = 다시 더하지 않음(top = 처음 + 32 그대로)
 *   K1 [대조] 옛 문서 padY 0 열기 = 아이템 top 그대로 · K2 [지킴] 옛 문서 연 뒤 끌기 = 커서 자리 · K3 [지킴] 빈 바닥 마키 = 아이템 고름
 *   고정 대기 0 · 진짜 키 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

/* ★표식 키 — 고칠 손(pos)이 정한 이름으로 이 한 줄만 바꾼다(시험은 «있음/없음»만 읽음) */
const ITEM_KEY = 'padYShift';   // ★지디 판 ⓑ 갈음(탑-b): 표식 = 스크래치 아이템마다(IndexedDB ScratchPadDB/scratch 아이템 쪽) · 페이지 키 아님
/* IndexedDB 아이템 레코드에서 그 아이템(id)의 ITEM_KEY 있음 — 쓰기는 늦을 수 있어 3초까지 다시 봄(고정 대기 0 · 없으면 false) */
/* ★잼이 ScratchPadDB(v1)·store scratch 를 만든 뒤에만 연다(탑-b ②) — 시험이 먼저 열면 store 없는 빈 DB 가 생겨 잼이 깨짐 · 버전 없이 열지 않음 */
async function appDb(page) {
  const ok = await expect.poll(() => page.evaluate(async () => { const d = (await indexedDB.databases()).find((x) => x.name === 'ScratchPadDB'); if (!d || d.version < 1) return false;
    return await new Promise((r) => { const q = indexedDB.open('ScratchPadDB', 1); q.onupgradeneeded = (e) => e.target.transaction.abort(); q.onsuccess = () => { const ok = q.result.objectStoreNames.contains('scratch'); q.result.close(); r(ok); }; q.onerror = () => r(false); });
  }), { timeout: 8000 }).toBe(true).then(() => true, () => false);
  expect(ok, '[전제] 잼 스크래치 init 끝 = ScratchPadDB v1 · store scratch 있음').toBe(true);
}
const markOf = async (page, id = 'sc336') => { await appDb(page); return markOf0(page, id); };
/* ★async 술어를 waitForFunction 에 주면 Promise(늘 참)로 봐 헛참(runi26 옛 앱 표식 true) → expect.poll + page.evaluate(값 기다림) */
const markOf0 = (page, id) => expect.poll(() => page.evaluate(async ({ id, K }) => {
  const db = await new Promise((r) => { const q = indexedDB.open('ScratchPadDB', 1); q.onupgradeneeded = (e) => e.target.transaction.abort(); q.onsuccess = () => { const d = q.result; if (d.objectStoreNames.contains('scratch')) r(d); else { d.close(); r(null); } }; q.onerror = () => r(null); });
  if (!db) return false;
  const all = await new Promise((r) => { const q = db.transaction('scratch').objectStore('scratch').getAll(); q.onsuccess = () => r(q.result || []); q.onerror = () => r([]); });
  db.close(); const hit = (o) => { if (!o || typeof o !== 'object') return false; if (o.id === id && Object.prototype.hasOwnProperty.call(o, K)) return true; return Object.values(o).some(hit); };
  return all.some(hit); }, { id, K: ITEM_KEY }), { timeout: 3000 }).toBe(true).then(() => true, () => false);

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const ITEM = (id) => `#canvas-scaler .scratch-item[data-scratch-id="${id}"]`;
const gap = (page, id = 'sc336') => page.evaluate((sel) => { const it = document.querySelector(sel), sec = document.querySelector('#canvas .section-block');
  if (!it || !sec) return { item: !!it, sec: !!sec };
  const sc = document.getElementById('canvas-scaler'), z = sc.getBoundingClientRect().width / sc.offsetWidth;   // 실 배율
  return { item: true, sec: true, top: parseFloat(it.style.top), dy: Math.round((it.getBoundingClientRect().top - sec.getBoundingClientRect().top) / z), pady: getComputedStyle(document.getElementById('canvas')).getPropertyValue('--page-pady').trim() }; }, ITEM(id));

/* 페이지 바꿈 = 스크래치 아이템을 그 페이지 저장(IndexedDB)에서 늦게 다시 그림 → 그 아이템이 보일 때까지(고정 대기 0) */
async function toPage(page, pid, id) {
  await page.evaluate(async (pid) => window.switchPage(pid), pid);
  await page.waitForFunction((sel) => !!document.querySelector(sel), ITEM(id), { timeout: 8000 }).catch(() => {});
  await frames2(page);
}
async function boot(page) {
  await page.setViewportSize({ width: 2400, height: 1100 }); const errs = await bootApp(page);
  /* 잼 URL 에 project 없음 → 스크래치 projectId null = IDB 안 씀·페이지 바꿈/열기 로드 0(runi24·25 아이템 사라짐 뿌리) · 실앱 = 늘 프로젝트 있음 → 시험 프로젝트 id 로 스크래치 init(앱 공용) */
  await page.evaluate(async () => window.initScratchPad?.(new URLSearchParams(location.search).get('project') || 'b336proj', window.state.currentPageId));
  return errs;
}
/* 지금 페이지에 섹션 하나 + 아이템(섹션 오른 끝 +40 · 위 끝 +40) — padY = 그 페이지 padY 로 화면 둔 채 */
async function place(page, id, padY) {
  await page.evaluate(async ({ PNG, id, padY }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    window.state.pageSettings.padY = padY; window.applyPageSettings();
    await window.addSection(); window.deselectAll();
    const sec = c.querySelector('.section-block'), sc = document.getElementById('canvas-scaler');
    const z = sc.getBoundingClientRect().width / sc.offsetWidth, sr = sec.getBoundingClientRect(), pr = sc.getBoundingClientRect();
    await window._scratchAddAndSaveFx(PNG, Math.round((sr.right - pr.left) / z) + 40, Math.round((sr.top - pr.top) / z) + 40, 120, null, id);
  }, { PNG, id, padY });
  await frames2(page);
}
/* 저장본 → (padY 고침 · 표식 걷음 = 옛 문서) → 열기 · 돌려줌 = 연 뒤 다시 저장한 JSON 글 */
async function open(page, { padY = null, pagePadY = null, old = true, json = null } = {}) {
  if (old) await appDb(page);
  const out = await page.evaluate(async ({ padY, pagePadY, old, json, K }) => {
    let d = JSON.parse(json ?? window.serializeProject());
    if (old) {   // 옛 문서 = 아이템 표식(IndexedDB) 걷음
      const db = await new Promise((r) => { const q = indexedDB.open('ScratchPadDB', 1); q.onupgradeneeded = (e) => e.target.transaction.abort(); q.onsuccess = () => { const d = q.result; if (d.objectStoreNames.contains('scratch')) r(d); else { d.close(); r(null); } }; q.onerror = () => r(null); });
      if (db) await new Promise((r) => { const tx = db.transaction('scratch', 'readwrite'), st = tx.objectStore('scratch');
        const strip = (o) => { if (!o || typeof o !== 'object') return; delete o[K]; Object.values(o).forEach(strip); };
        st.openCursor().onsuccess = (e) => { const c = e.target.result; if (!c) return; const v = c.value; strip(v); c.update(v); c.continue(); };
        tx.oncomplete = r; tx.onerror = r; tx.onabort = r; });
      db?.close();
    }
    const set = (ps, v) => { if (ps && typeof ps === 'object' && v != null) ps.padY = v; };
    if (padY != null) { set(d.pageSettings, padY); (d.pages || []).forEach((p) => set(p.pageSettings, padY)); }
    if (pagePadY) (d.pages || []).forEach((p, i) => set(p.pageSettings, pagePadY[i]));
    if (pagePadY && d.pages?.length) set(d.pageSettings, pagePadY[(d.pages || []).findIndex((p) => p.id === d.currentPageId)] ?? pagePadY[0]);
    window.deselectAll(); await window.applyProjectData(d);
    /* 실앱 열기 = applyAndFinish(save-load.js:3231): applyProjectData 뒤 initScratchPad(activeProjectId, 지금 페이지) — 옮김 길(_loadScratchImpl)은 여기서 돎(pos 청) */
    await window.initScratchPad?.(new URLSearchParams(location.search).get('project') || 'b336proj', window.state.currentPageId);   // 잼 URL 에 project 없음 → null 이면 _loadScratchImpl 이 아이템 다 지우고 끝(로드 0) · 시험 프로젝트 id 하나(실앱 = 늘 있음)
    return window.serializeProject();
  }, { padY, pagePadY, old, json, K: ITEM_KEY });
  await frames2(page); await frames2(page);
  return out;
}

test('R1 ★옛 문서(padY 32 · 표식 없음) 열기 = 아이템 화면 자리 = 옛 앱 자리(섹션 위 끝 +40)', async ({ page }) => {
  const errs = await boot(page); await place(page, 'sc336', 0);
  const g0 = await gap(page);
  expect({ dy: g0.dy, pady: g0.pady }, '[전제] padY 0 화면 · 아이템 = 섹션 위 끝 +40').toEqual({ dy: 40, pady: '0px' });
  await open(page, { padY: 32 });
  const g1 = await gap(page);
  console.log('#336 R1', JSON.stringify(g0), JSON.stringify(g1));
  expect(g1.pady, '[전제] 연 뒤 --page-pady 32px').toBe('32px');
  expect(g1.dy, `★R1 섹션 기준 원래 자리(앞 ${g0.dy} · 뒤 ${g1.dy})`).toBe(40);
  expect(errs).toEqual([]);
});
test('R2 ★옛 문서 열기 → 저장 → 다시 열기 = 한 번만 더함(top +32 · +64 아님) · 아이템 표식(padYShift)', async ({ page }) => {
  const errs = await boot(page); await place(page, 'sc336', 0);
  const t0 = (await gap(page)).top;
  const s1 = await open(page, { padY: 32 }); const t1 = (await gap(page)).top; const mark1 = await markOf(page);
  await open(page, { old: false, json: s1 }); const t2 = (await gap(page)).top; const mark2 = await markOf(page);
  console.log('#336 R2', t0, t1, t2, mark1, mark2);
  expect({ t1, t2, mark1, mark2 }, `★R2 한 번만 · 아이템 ${ITEM_KEY} 남음`).toEqual({ t1: t0 + 32, t2: t0 + 32, mark1: true, mark2: true });
  expect(errs).toEqual([]);
});
test('R3 ★새 문서(지금 앱 · padY 32 에서 둠) = 아이템 표식(padYShift) · 다시 열어도 top·저장 바이트 무변', async ({ page }) => {
  const errs = await boot(page); await place(page, 'sc336', 32);
  const t0 = (await gap(page)).top; const s0 = await page.evaluate(() => window.serializeProject());
  /* pos 청(261219): 열기 되돌이(applyProjectData → serialize)가 캔버스 HTML 로 바이트를 늘림(3018→13899 · 고침 0 바탕도 같음 · 스크래치 아님) → 바이트 잣대 = 한 번 연 뒤 판(s0a) 과 다시 연 판(s1) 같음 */
  const s0a = await open(page, { old: false, json: s0 }); const t1 = (await gap(page)).top;
  const s1 = await open(page, { old: false, json: s0a }); const t2 = (await gap(page)).top;
  const mark = await markOf(page);
  await appDb(page);
  const keys = await page.evaluate(async () => { const db = await new Promise((r) => { const q = indexedDB.open('ScratchPadDB', 1); q.onupgradeneeded = (e) => e.target.transaction.abort(); q.onsuccess = () => r(q.result.objectStoreNames.contains('scratch') ? q.result : null); q.onerror = () => r(null); });
    if (!db) return 'no-db'; const k = await new Promise((r) => { const q = db.transaction('scratch').objectStore('scratch').getAllKeys(); q.onsuccess = () => r(q.result.map(String)); q.onerror = () => r([]); }); db.close(); return k; });
  console.log('#336 R3 IDB 키', JSON.stringify(keys));   // 진단: 잼이 스크래치를 IDB 에 쓰는지(안 쓰면 표식 단언은 고친 뒤에도 빨)
  console.log('#336 R3', t0, t1, t2, mark, s0.length, s0a.length, s1.length);
  expect({ mark, top: t1, top2: t2, same: s1 === s0a }, '★R3 새 문서 = 표식 있음 · 손 0(연 뒤 · 다시 연 뒤 top·바이트 같음)').toEqual({ mark: true, top: t0, top2: t0, same: true });
  expect(errs).toEqual([]);
});
test('R4 ★페이지 둘 padY 다름(1 = 32 · 2 = 0) 옛 문서 = 아이템마다 제 페이지 padY 만큼', async ({ page }) => {
  const errs = await boot(page); await place(page, 'scA', 0);
  const pg = await page.evaluate(async () => { const p1 = window.state.currentPageId; window.addPage(); const p2 = window.state.pages[window.state.pages.length - 1].id; await window.switchPage(p2); return { p1, p2 }; });
  await place(page, 'scB', 0);
  const tB0 = (await gap(page, 'scB')).top;
  await toPage(page, pg.p1, 'scA');
  const tA0 = (await gap(page, 'scA')).top;
  expect({ a: tA0 > 0, b: tB0 > 0, pages: await page.evaluate(() => window.state.pages.length) }, '[전제] 두 페이지 · 아이템 하나씩').toEqual({ a: true, b: true, pages: 2 });
  await open(page, { pagePadY: [32, 0] });
  await page.waitForFunction((sel) => !!document.querySelector(sel), ITEM('scA'), { timeout: 8000 }).catch(() => {});
  const tA1 = (await gap(page, 'scA')).top;
  await toPage(page, pg.p2, 'scB');
  const tB1 = (await gap(page, 'scB')).top;
  console.log('#336 R4', tA0, tA1, tB0, tB1);
  expect({ a: tA1 - tA0, b: tB1 - tB0 }, '★R4 페이지 1 +32 · 페이지 2 +0').toEqual({ a: 32, b: 0 });
  expect(errs).toEqual([]);
});
test('R4b ★옛 문서 페이지 A(padY 32) 아이템 복사 → 페이지 B(padY 0) 붙임 = 붙인 아이템 표식 · 다시 열어도 top 무변(두 번 안 더함)', async ({ page }) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  const errs = await boot(page); await place(page, 'scA', 0);
  const pg = await page.evaluate(async () => { const p1 = window.state.currentPageId; window.addPage(); const p2 = window.state.pages[window.state.pages.length - 1].id; await window.switchPage(p2); return { p1, p2 }; });
  await place(page, 'scB', 0);
  await toPage(page, pg.p1, 'scA');
  await page.waitForFunction((sel) => !!document.querySelector(sel), ITEM('scA'), { timeout: 8000 }).catch(() => {});
  await open(page, { pagePadY: [32, 0] });
  await page.waitForFunction((sel) => !!document.querySelector(sel), ITEM('scA'), { timeout: 8000 }).catch(() => {});
  const gA = await gap(page, 'scA');
  expect(gA.item, '[전제] 연 뒤 페이지 A 아이템 보임').toBe(true);
  const r = await page.evaluate((sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, ITEM('scA'));
  await page.mouse.click(r.x, r.y); await frames2(page);
  expect(await page.evaluate((sel) => document.querySelector(sel).classList.contains('scratch-selected'), ITEM('scA')), '[전제] A 아이템 고름').toBe(true);
  const cerr = []; page.on('console', (m) => { if (/ScratchPad|clipboard|복사/i.test(m.text())) cerr.push(m.text().slice(0, 160)); });
  /* 바탕 aece5f46a 스크래치 ⌘C = document keydown 받이(scratch-pad.js:2010 · copy 이벤트 길 아님 → execCommand('copy') 안 탐) → 받이가 navigator.clipboard.write 를 부름 · 헤드리스는 클립보드 권한 없어 throw → _scratchCopiedMeta 0(runi28 R4b) → 권한 줌(실앱 = Electron clipboardWriteImage) */
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']); await page.bringToFront();
  /* runi30: 권한 줘도 헤드리스 navigator.clipboard.write throw → 실앱 길(Electron electronAPI.clipboardWriteImage · scratch-pad.js:1975 갈래)만 흉내 = OS 클립보드 쓰기 성공 답 · 앱 코드 손 0 */
  await page.evaluate(() => { { const real = window.electronAPI; window.electronAPI = new Proxy({}, { get: (_t, k) => (k === 'clipboardWriteImage' ? async () => ({ ok: true }) : real?.[k]) }); } /* _root-harness.js:77 electronAPI = get 덫 Proxy(늘 null 돌려줌 · 대입 안 먹음) → _fake-meta.js 꼴로 Proxy 갈음: clipboardWriteImage 만 성공 답 · 나머지 옛 가짜 그대로 */ });
  await page.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', code: 'KeyC', metaKey: true, bubbles: true })));   // 합성 ⌘C(진짜 키 0)
  const copied = await page.waitForFunction(() => !!window._scratchCopiedMeta, null, { timeout: 5000 }).then(() => true, () => false);
  const why = copied ? null : await page.evaluate(() => ({ active: document.activeElement?.tagName + (document.activeElement?.isContentEditable ? '+ce' : ''), selEls: document.querySelectorAll('.scratch-item.scratch-selected').length, toast: [...document.querySelectorAll('.toast, [class*="toast"]')].map((e) => e.textContent.trim()).filter(Boolean).slice(-2) }));
  expect(copied, `[전제] 합성 ⌘C = 스크래치 복사(_scratchCopiedMeta) · 진단 ${JSON.stringify(why)} · 콘솔 ${JSON.stringify(cerr.slice(-2))}`).toBe(true);
  await toPage(page, pg.p2, 'scB');
  const before = await page.evaluate(() => [...document.querySelectorAll('#canvas-scaler .scratch-item')].map((e) => e.dataset.scratchId));
  await page.evaluate(async (PNG) => { const bin = atob(PNG.split(',')[1]); const blob = new Blob([Uint8Array.from(bin, (c) => c.charCodeAt(0))], { type: 'image/png' });   /* pos 청: 잼 CSP 가 data: fetch 막음(Failed to fetch) → atob */ const dt = new DataTransfer(); dt.items.add(new File([blob], 'a.png', { type: 'image/png' }));
    document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, PNG);   // 합성 붙여넣기(진짜 ⌘V 0)
  await page.waitForFunction((b) => [...document.querySelectorAll('#canvas-scaler .scratch-item')].some((e) => !b.includes(e.dataset.scratchId)), before);
  await frames2(page);
  const nid = await page.evaluate((b) => [...document.querySelectorAll('#canvas-scaler .scratch-item')].find((e) => !b.includes(e.dataset.scratchId)).dataset.scratchId, before);
  const gB = await gap(page, nid);
  /* 붙임 자리(뷰 가운데 · _scratchCopiedMeta 는 좌표 안 실음)는 #336 뜻 밖 = 단언 0(탑-b 판 ⓑ) · #336 뜻 = 붙인 아이템도 표식 있고 다시 열어도 두 번 안 더함 */
  const mark = await markOf(page, nid);
  await open(page, { old: false }); const gB2 = await gap(page, nid);
  console.log('#336 R4b', JSON.stringify(gA), JSON.stringify(gB), mark, JSON.stringify(gB2));
  expect({ a: gA.dy, mark, top: gB2.top }, `★R4b 붙인 아이템 = 표식 ${'padYShift'} · 다시 열어도 top 무변(A ${gA.dy} · B ${gB.top} → ${gB2.top})`).toEqual({ a: 40, mark: true, top: gB.top });
  expect(errs).toEqual([]);
});
test('R5 ★표식 있는 문서 + padY 32 → 48 로 열기 = 다시 더하지 않음(top = 처음 + 32 그대로)', async ({ page }) => {
  const errs = await boot(page); await place(page, 'sc336', 0);
  const t0 = (await gap(page)).top;
  const s1 = await open(page, { padY: 32 }); const t1 = (await gap(page)).top; const mark = await markOf(page);
  await open(page, { old: false, json: s1, padY: 48 }); const t2 = (await gap(page)).top;
  console.log('#336 R5', t0, t1, t2, mark);
  expect({ mark, t1, t2 }, '★R5 표식 = 다시 더함 0').toEqual({ mark: true, t1: t0 + 32, t2: t0 + 32 });
  expect(errs).toEqual([]);
});
test('R6 ★끊긴 저장 — 아이템 IDB 쓰기는 됐는데 프로젝트 저장 전에 끊김 → 옛 프로젝트 다시 열기 = 한 번만 더함(dy 40)', async ({ page }) => {
  const errs = await boot(page); await place(page, 'sc336', 0);
  const t0 = (await gap(page)).top; const oldJ = await page.evaluate(() => window.serializeProject());
  await open(page, { padY: 32, json: oldJ }); const t1 = (await gap(page)).top; const mark = await markOf(page);
  await page.evaluate(() => { window.saveProject = async () => {}; window.scheduleAutoSave = () => {}; window.__b336SaveBlocked = true; });   // 프로젝트 저장 막음(끊김)
  await open(page, { padY: 32, json: oldJ, old: false }); const g2 = await gap(page);
  console.log('#336 R6', t0, t1, mark, JSON.stringify(g2));
  expect({ t1, t2: g2.top, dy: g2.dy }, `★R6 끊긴 저장 뒤 다시 열기 = 한 번만(아이템 ${ITEM_KEY} ${mark})`).toEqual({ t1: t0 + 32, t2: t0 + 32, dy: 40 });
  expect(errs).toEqual([]);
});
test('K1 [대조] 옛 문서 padY 0 열기 = 아이템 top 그대로', async ({ page }) => {
  const errs = await boot(page); await place(page, 'sc336', 0);
  const t0 = (await gap(page)).top; await open(page, { padY: 0 }); const g = await gap(page);
  console.log('#336 K1', t0, JSON.stringify(g));
  expect({ top: g.top, dy: g.dy }, 'K1').toEqual({ top: t0, dy: 40 });
  expect(errs).toEqual([]);
});
const itemRect = (page) => page.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }, ITEM('sc336'));
test('K2 [지킴] 옛 문서(padY 32) 연 뒤 아이템 진짜 끌기 = 커서 자리', async ({ page }) => {
  const errs = await boot(page); await place(page, 'sc336', 0); await open(page, { padY: 32 });
  const r0 = await itemRect(page); const gx = r0.x + r0.w / 2, gy = r0.y + r0.h / 2, DX = 100, DY = 60;
  expect(await page.evaluate(({ x, y, sel }) => !!document.elementFromPoint(x, y)?.closest(sel), { x: gx, y: gy, sel: ITEM('sc336') }), '[전제] 잡는 점 = 아이템').toBe(true);
  await page.mouse.move(gx, gy); await page.mouse.down(); await page.mouse.move(gx + DX / 2, gy + DY / 2); await page.mouse.move(gx + DX, gy + DY); await page.mouse.up(); await frames2(page);
  const r1 = await itemRect(page);
  expect({ dx: Math.round(r1.x - r0.x), dy: Math.round(r1.y - r0.y) }, 'K2').toEqual({ dx: DX, dy: DY });
  expect(errs).toEqual([]);
});
test('K3 [지킴] 옛 문서(padY 32) 연 뒤 빈 바닥 마키 = 아이템 고름', async ({ page }) => {
  const errs = await boot(page); await place(page, 'sc336', 0); await open(page, { padY: 32 });
  const r = await itemRect(page); const a = { x: r.x + r.w + 12, y: r.y - 12 }, b = { x: r.x - 12, y: r.y + r.h + 12 };
  const at = await page.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y); return e ? `${e.id || ''}.${String(e.className).split(' ')[0]}` : null; }, a);
  expect(at, '[전제] 마키 시작점 = 빈 바닥').toMatch(/^canvas(-wrap|-scaler)?\./);
  await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2); await page.mouse.move(b.x, b.y); await page.mouse.up(); await frames2(page);
  expect(await page.evaluate((sel) => document.querySelector(sel).classList.contains('scratch-selected'), ITEM('sc336')), 'K3').toBe(true);
  expect(errs).toEqual([]);
});
