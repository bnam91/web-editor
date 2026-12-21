/* frame-grid-9470-admin-gate.dom.spec.js — 13579 ④ 새 그리드 관리자 문(현빈 «관리자 계정에게만 보이는 걸로» · 지디 꼴 A + (나) 고쳐 정함 · 설계 srv ~/Downloads/goditor-newgrid-status/ADMIN-GATE-13579.md) · 시험 = 샤샤 · 고침 = 네갭
 *   규칙(나): «처음부터 새로 만드는 길만 막음 · 있는 새 그리드를 베끼는 길은 편집 = 안 막음»
 *   판정 술어 = window.animGifVisible(true, window.__admin?.state?.() ?? null)(feature-flags.js · 쿠폰 문 editor.js _applyAdminEntryGate 와 같은 술어)
 *   관리자 켬/끔 = window.__admin._forceState({ ok:true, isAdmin:true|false })(C7c block-opacity.dom.spec.js:88 꼴) · 단추 다시 그림 = settings:ready 사건(설계 ⓒ 의 다시 부르는 자리 하나)
 *   ⌘D = 진짜 키 Meta+d(editor.js:3210 keydown → duplicateSelected · 모듈 안 함수라 window 에 없음 — 지혜맥 0a2de03a0 «window.duplicateSelected is not a function» = 시험 탓 고침)
 *   ⌘C/V = window.copySelected / window.pasteClipboard(editor.js:5840-5841 · OS 클립보드 키는 하네스가 못 재 함수 길)
 * ★기대 바뀜(현빈 13579 풂 · 지디 261219): 새 그리드 «새로 만드는 입구»(툴바 단추 · addFrameGrid) = 누구나(입구 술어 frameGridEntryOk) → AG1·AG2·AG7 뒤집음 · AG3~AG6 그대로 · 옛→새 변환 메뉴·⌥L(frameGridCreateOk) = 관리자 그대로
 *   AG1 비admin = 툴바 «그리드(새)»(#fp-newgrid-btn) 보임(13579 풂)
 *   AG2 비admin = addFrameGrid()·addFrameGrid(opts) 둘 다 새 그리드 id · 새 그리드 +2 · 거절 토스트 0(13579 풂)
 *   AG3 [지킴] admin = 단추 보임 · 진짜 클릭 = 새 그리드 1(9470 그대로)
 *   AG4 [지킴] 비admin 이 있는 새 그리드 베낌 = ⌘D(duplicateSelected) · ⌘C/V(copySelected/pasteClipboard) · A/B 시안(createVariation) · 템플릿 넣기(insertTemplate) → 새 그리드 그대로 늘어남 · 거절 토스트 0
 *   AG5 [지킴] admin 이 만든 저장본을 비admin 으로 열기 = 저장 바이트 같음 · ⌘M(범위 합치기) 됨 · 칸 안 글 편집 됨 · ★M3(⑦ 관리자 문 리뷰 r1 · 대성 261210) 원본 파일 ↔ 열고 저장(관리자/비관리자) · 두 번 열어 고정점
 *   AG6 (리뷰 r1 M4 · 빨강 기대) 2×2 통째 합친 칸 가운데 글 = 클릭 한 겹씩 고름 · 더블클릭 편집(열·행 띠 .fg-gutter 가 클릭 안 먹음) · 비admin
 *   AG7 계정 바뀜(관리자 → 비관리자 → 관리자) 뒤 __admin.refresh() 답 = 툴바 «그리드(새)» 늘 보임(13579 풂 · 계정 무관)
 * ⛔고정 대기 0 · 인텔 = 문법만 · 판은 자물쇠(대성) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const setAdmin = (page, on) => page.evaluate((on) => { window.__admin._forceState({ ok: true, isAdmin: on }); window.dispatchEvent(new Event('settings:ready')); }, on);
const grids = (page) => page.evaluate(() => document.querySelectorAll('#canvas .frame-block[data-layout="grid"]').length);
const histLen = (page) => page.evaluate(() => window.getHistoryTip?.().len ?? null);
const spyToast = (page) => page.evaluate(() => { window.__agToasts = []; if (!window.__agOrig) { window.__agOrig = window.showToast; window.showToast = (m, ...a) => { window.__agToasts.push(String(m)); return window.__agOrig?.(m, ...a); }; } });
const toasts = (page) => page.evaluate(() => window.__agToasts || []);
const NG_TOAST = /그리드|관리자|admin/i;

async function boot(page, admin) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await setAdmin(page, admin);
  const sec = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const s = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(s); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    return s.id;
  });
  await settle(page);
  return { errs, sec };
}
/* admin 으로 새 그리드 하나 차림(칸 A 글) — 그 뒤 비admin 으로 바꿔 «있는 새 그리드» 꼴 */
const makeGridAsAdmin = (page, sec) => page.evaluate((sec) => {
  const S = document.getElementById(sec); window.deselectAll(); window.selectSection(S); window._activeFrame = null;
  const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); if (!id) return null; const h = document.getElementById(id);
  const k = [...h.children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '0' && x.dataset.gc === '0');
  window.deselectAll(); window.selectSection(S); window._activeFrame = k; window.addTextBlock('body', { content: '칸 A' }); [...k.querySelectorAll('.text-block')].pop().id = 'agA';
  const kc = [...h.children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '1' && x.dataset.gc === '0');   // AG5 편집 대조 = 안 합친 칸(1·0) 글
  window.deselectAll(); window.selectSection(S); window._activeFrame = kc; window.addTextBlock('body', { content: '칸 C' }); [...kc.querySelectorAll('.text-block')].pop().id = 'agC';
  window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
  return id;
}, sec);
/* 칸 글 편집 들어가기 — newgrid-scenarios-v1-s typeInto 길 그대로(97/9470: 클릭 한 겹씩 = 그리드 → 칸 → 글 고름 · 고른 글 더블클릭 = 편집) · 고름 전 상태 비움(차림)
   지혜맥 e80398065: 옛 길(바로 더블클릭 ×3)은 [전제] «편집 들어감» 실패 = 증명 아님 → 이 길로 · 같은 길을 admin 으로도 한 번(관리자 상태 무관 확인) */
async function editText(page, id, text, label) {
  await page.evaluate((id) => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; document.activeElement?.blur?.(); document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }); }, id);
  await settle(page);
  /* 진단(대성 · 지혜맥 376b8a324 비admin [전제] 실패): 클릭마다 _activeFrame · 고른 id · 누른 점 elementFromPoint · 그 글 DOM 에 있나 → annotation «AG5CLICK <label>» */
  const look = (id, x, y) => page.evaluate(({ id, x, y }) => { const e = document.elementFromPoint(x, y); return { exists: !!document.getElementById(id), sel: !!document.getElementById(id)?.classList.contains('selected'),
    af: window._activeFrame?.id || null, ent: window._enteredFrame?.id || null, picked: [...document.querySelectorAll('#canvas .selected')].map((x) => x.id || x.className.split(' ')[0]), hit: e ? `${e.id || '-'}.${String(e.className).split(' ')[0]}` : null }; }, { id, x, y });
  const log = [];
  for (let i = 0; i < 4; i++) {
    if (!(await page.evaluate((id) => !!document.getElementById(id), id))) { log.push({ i, gone: true }); break; }
    if (await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id)) break;
    const r = await waitStableRect(page, '#' + id); const pre = await look(id, r.cx, r.cy);
    await page.mouse.click(r.cx, r.cy); await frames2(page);
    log.push({ i, pre, post: await look(id, r.cx, r.cy) });
  }
  console.log(`AG5CLICK ${label} ` + JSON.stringify(log)); test.info().annotations.push({ type: `AG5CLICK ${label}`, description: JSON.stringify(log) });
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), `[전제] ${label} 클릭 한 겹씩 = 칸 글 고름`).toBe(true);
  const r = await waitStableRect(page, '#' + id); await page.mouse.dblclick(r.cx, r.cy);
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).classList.contains('editing'), id), { message: `[전제] ${label} 고른 글 더블클릭 = 편집` }).toBe(true);
  await page.keyboard.press('Meta+a'); await page.keyboard.type(text); await page.keyboard.press('Escape'); await frames2(page);
  return page.evaluate((id) => (document.getElementById(id).querySelector('[class^="tb-"]')?.textContent || '').trim(), id);
}
const pickHost = (page, id) => page.evaluate((id) => { const h = document.getElementById(id); window.deselectAll(); h.closest('.section-block')?.classList.add('selected'); h.classList.add('selected'); window._activeFrame = h; }, id);

test('AG1 비admin = 툴바 «그리드(새)» 보임(13579 풂)', async ({ page }) => {
  const s = await boot(page, false);
  const st = await page.evaluate(() => { const b = document.getElementById('fp-newgrid-btn'); return { have: !!b, vis: !!b && b.getClientRects().length > 0 && getComputedStyle(b).visibility !== 'hidden' }; });
  expect(st, 'AG1 비admin 툴바 새 그리드 단추').toEqual({ have: true, vis: true });
  expect(s.errs).toEqual([]);
});
test('AG2 비admin = addFrameGrid() · addFrameGrid(opts) 둘 다 새 그리드 · +2 · 거절 토스트 0(13579 풂)', async ({ page }) => {
  const s = await boot(page, false); await spyToast(page);
  const g0 = await grids(page), h0 = await histLen(page);
  const r = await page.evaluate((sec) => { const S = document.getElementById(sec); window.deselectAll(); window.selectSection(S); window._activeFrame = null;
    const a = window.addFrameGrid(); window.deselectAll(); window.selectSection(S); const b = window.addFrameGrid({ cols: 2, rows: 1 }); return { a: a ?? null, b: b ?? null }; }, s.sec);
  void h0;   // 13579 풂 — 만들기가 이력을 남기는 몫은 AG3(관리자 길)과 같음 · 여기선 안 셈
  expect({ a: typeof r.a === 'string' && !!r.a, b: typeof r.b === 'string' && !!r.b, grids: await grids(page), toast: (await toasts(page)).filter((t) => NG_TOAST.test(t)) }, 'AG2 비admin 새로 만들기 됨').toEqual({ a: true, b: true, grids: g0 + 2, toast: [] });
  expect(s.errs).toEqual([]);
});
test('AG3 [지킴] admin = 툴바 단추 보임 · 진짜 클릭 = 새 그리드 1', async ({ page }) => {
  const s = await boot(page, true);
  const g0 = await grids(page);
  const b = await waitStableRect(page, '#fp-newgrid-btn');
  await page.mouse.click(b.cx, b.cy); await frames2(page);
  expect(await grids(page), 'AG3 admin 단추 = 새 그리드 1').toBe(g0 + 1);
  expect(s.errs).toEqual([]);
});
test('AG4 [지킴] 비admin 이 있는 새 그리드 베낌(⌘D · ⌘C/V · A/B 시안 · 템플릿 넣기) = 그대로 늘어남 · 거절 토스트 0', async ({ page }) => {
  const s = await boot(page, true);
  const host = await makeGridAsAdmin(page, s.sec);
  expect(host, '[전제] admin 이 새 그리드 만듦').toBeTruthy();
  const tplHtml = await page.evaluate((sec) => window.serializeSectionClone(document.getElementById(sec)), s.sec);   // 템플릿 본문(그 섹션 직렬화본 · coin-sticker 꼴)
  await setAdmin(page, false); await spyToast(page);
  expect(await page.evaluate(() => window.animGifVisible(true, window.__admin?.state?.() ?? null)), '[전제] 지금 비admin').toBe(false);
  const out = {};
  let g = await grids(page);
  await pickHost(page, host); await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+d'); await frames2(page);   // ⌘D 진짜 키
  out.dup = (await grids(page)) - g; g = await grids(page);
  await pickHost(page, host); await page.evaluate(() => { window.copySelected(); }); await page.evaluate((sec) => { window.deselectAll(); window.selectSection(document.getElementById(sec)); window._activeFrame = null; return window.pasteClipboard(); }, s.sec); await frames2(page);
  await expect.poll(() => grids(page), { message: 'AG4 ⌘C/V = 새 그리드 +1', timeout: 5000 }).toBe(g + 1);
  out.paste = (await grids(page)) - g; g = await grids(page);
  await page.evaluate((sec) => window.createVariation(document.getElementById(sec)), s.sec); await frames2(page);
  out.variation = (await grids(page)) - g > 0; g = await grids(page);
  await page.evaluate((html) => { const real = { loadTemplateCanvas: async () => html }; window.electronAPI = new Proxy(real, { get: (t, k) => (k in t ? t[k] : () => Promise.resolve(null)) }); }, tplHtml);
  await page.evaluate(() => window.insertTemplate({ id: 'tpl_ag', name: 'ag', type: 'section', tags: [] }));
  await expect.poll(() => grids(page), { message: 'AG4 템플릿 넣기 = 새 그리드 늘어남', timeout: 5000 }).toBeGreaterThan(g);
  out.template = true;
  expect({ ...out, toast: (await toasts(page)).filter((t) => NG_TOAST.test(t)) }, 'AG4 비admin 베끼기 = 막지 않음').toEqual({ dup: 1, paste: 1, variation: true, template: true, toast: [] });
  expect(s.errs).toEqual([]);
});
test('AG5 [지킴] admin 저장본을 비admin 으로 열기 = 저장 바이트 같음 · ⌘M 범위 합치기 됨 · 칸 글 편집 됨', async ({ page }) => {
  const s = await boot(page, true);
  const host = await makeGridAsAdmin(page, s.sec);
  expect(host, '[전제] admin 이 새 그리드 만듦').toBeTruthy();
  /* AG5 자 고침(지혜맥 0a2de03a0 «저장 바이트 같음» false · 판정 = 진단 먼저): 첫 저장본은 «다시 열기 한 번»(rebind)을 안 지남 → 열기만으로 정규화가 바뀔 수 있음(지디 ⓐ reopenSame 꼴)
     → 같은 저장본을 admin 으로 열어 저장(a) · 비admin 으로 열어 저장(b) · a === b = «관리자 상태가 저장 바이트에 아무것도 안 남김»(D1) · 첫 저장본과의 차이는 기록만(앞뒤 200자) */
  const saved = await page.evaluate(() => window.serializeProject());
  const reopen = (o) => page.evaluate(async (o) => { window.deselectAll(); window._activeFrame = null; document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o)); return window.serializeProject(); }, o);
  /* ⌘M — 고른 그리드 칸 빈 곳에서 A→B(위 한 줄) 끌기(106 꼴) → 진짜 ⌘M · admin·비admin 같은 순서
     ★판정(대성 · 지혜맥 6cdb0a1e1 AG5CLICK): admin·비admin 똑같이 실패 = 관리자 무관 · 까닭 = A~D 통째 합친 칸 가운데를 열/행 띠(.fg-gutter)가 지나가 글 클릭을 먹음(별건 결함 · 따로 빨강 spec)
     → 목적(비admin 도 편집 됨)에 맞게 «안 합친 칸» 글로 편집 대조: 위 한 줄만 합침(칸 3) · 편집 = 아래 칸(1·0) 글 agC(누름 점 옮김 아님 · 대상 칸 바꿈) */
  const cell = (r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c); const b = k.getBoundingClientRect(); return { l: b.left, t: b.top }; }, { host, r, c });
  async function mergeAll(label) {
    await page.evaluate((h) => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; document.getElementById(h).scrollIntoView({ block: 'center', behavior: 'instant' }); }, host); await settle(page);
    const B = await cell(0, 1); await page.mouse.click(B.l + 4, B.t + 4); await frames2(page);
    const A = await cell(0, 0), D = await cell(0, 1);
    await page.mouse.move(A.l + 4, A.t + 4); await page.mouse.down(); await page.mouse.move(A.l + 12, A.t + 12, { steps: 3 }); await page.mouse.move(D.l + 4, D.t + 4, { steps: 12 }); await frames2(page); await page.mouse.up(); await frames2(page);
    expect(await page.evaluate((h) => document.getElementById(h).querySelectorAll(':scope > .fg-cell-selected').length, host), `[전제] ${label} 범위 둘(위 한 줄)`).toBe(2);
    await page.keyboard.press('Meta+m'); await frames2(page);
    expect(await page.evaluate((h) => window.readFrameGrid(document.getElementById(h)).cells.length, host), `AG5 ${label} ⌘M = 위 한 줄 합침(칸 3)`).toBe(3);
    await page.keyboard.press('Escape'); await frames2(page);
  }
  const a = await reopen(saved);
  await settle(page);
  await mergeAll('admin');
  expect(await editText(page, 'agC', '관리자 고침', 'admin'), 'AG5 대조: admin ⌘M 뒤 칸 글 편집 됨(같은 길 · 안 합친 칸)').toBe('관리자 고침');
  await setAdmin(page, false);
  const b = await reopen(saved);
  await settle(page);
  const diff = (x, y) => { if (x === y) return null; const T = (v) => v.split(/(?<=[>,{}\[\]])/); const X = T(x), Y = T(y); let k = 0; while (k < X.length && k < Y.length && X[k] === Y[k]) k++; return { tok: k, lenX: X.length, lenY: Y.length, x: (X[k - 1] ?? '') + (X[k] ?? '(끝)'), y: (Y[k - 1] ?? '') + (Y[k] ?? '(끝)') }; };   /* 앞 조각 하나 = 문맥(구조 · 고정 창 아님) */   /* UNIT9 #5(W1) — 고정 창(±200) 대신 구조 조각 첫 다름 · 단언은 null 비교 그대로 */
  /* 판정(대성 · 지혜맥 db415edbc AG5DIAG): 두 열기 차이 = 맨 끝 assetsTree 기본 폴더 id 만(열 때마다 기본 에셋 폴더 «제품사진·favorite…» 를 새 무작위 id 로 만듦 = 관리자 무관 · 옛 앱 동작) · 캔버스 HTML 같음
     → 견줌 = assetsTree 뺀 저장본(pages·캔버스 HTML = 그리드 호스트·칸 바이트 포함) · assetsTree 차이는 기록만 */
  const noTree = (o) => { const d = JSON.parse(o); delete d.assetsTree; return JSON.stringify(d); };
  const d0 = diff(saved, b), dAB = diff(noTree(a), noTree(b));
  console.log('AG5DIAG first-save vs 비admin 열기 ' + JSON.stringify(d0)); console.log('AG5DIAG admin 열기 vs 비admin 열기 ' + JSON.stringify(dAB));
  test.info().annotations.push({ type: 'AG5DIAG 첫 저장 vs 비admin 열기', description: JSON.stringify(d0) }, { type: 'AG5DIAG admin 열기 vs 비admin 열기', description: JSON.stringify(dAB) });
  expect(dAB, 'AG5 같은 저장본: admin 으로 연 저장 = 비admin 으로 연 저장(assetsTree 뺀 바이트 · 관리자 상태가 바이트에 안 남음 · D1)').toBeNull();
  /* M3(지디 ⑦ 관리자 문 리뷰 r1 · 대성 261210) — «열기→저장이 바이트를 안 바꾼다» 되살림: 원본 파일 ↔ 열고 저장(관리자/비관리자) · 두 번 열어 고정점 · assetsTree(열 때마다 새 무작위 기본 폴더 id) 만 뺌 */
  const b2 = await reopen(b); await settle(page);
  expect({ fix: diff(noTree(b), noTree(b2)), adm: diff(noTree(saved), noTree(a)), non: diff(noTree(saved), noTree(b)) }, 'AG5 M3 두 번 열어 고정점 · 원본 파일 = admin 열고 저장 = 비admin 열고 저장(assetsTree 뺀 바이트)').toEqual({ fix: null, adm: null, non: null });
  /* ⌘M → 칸 글 편집 — admin 과 같은 순서·같은 길 */
  await mergeAll('비admin');
  expect(await editText(page, 'agC', '비관리자 고침', '비admin'), 'AG5 비admin 칸 글 편집 됨(안 합친 칸)').toBe('비관리자 고침');
  expect(s.errs).toEqual([]);
});

test('AG6 2×2 통째 합친 칸 가운데 글 = 고름·편집 됨(열·행 띠가 클릭 안 먹음) · 비admin', async ({ page }) => {
  const s = await boot(page, true);
  const host = await makeGridAsAdmin(page, s.sec);
  expect(host, '[전제] admin 이 새 그리드 만듦').toBeTruthy();
  const cell = (r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c); const b = k.getBoundingClientRect(); return { l: b.left, t: b.top }; }, { host, r, c });
  await page.evaluate((h) => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; document.getElementById(h).scrollIntoView({ block: 'center', behavior: 'instant' }); }, host); await settle(page);
  const B = await cell(0, 1); await page.mouse.click(B.l + 4, B.t + 4); await frames2(page);
  const A = await cell(0, 0), D = await cell(1, 1);
  await page.mouse.move(A.l + 4, A.t + 4); await page.mouse.down(); await page.mouse.move(A.l + 12, A.t + 12, { steps: 3 }); await page.mouse.move(D.l + 4, D.t + 4, { steps: 12 }); await frames2(page); await page.mouse.up(); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).querySelectorAll(':scope > .fg-cell-selected').length, host), '[전제] 범위 넷(A~D)').toBe(4);
  await page.keyboard.press('Meta+m'); await frames2(page);
  expect(await page.evaluate((h) => window.readFrameGrid(document.getElementById(h)).cells.length, host), '[전제] ⌘M = 통째 합침(칸 1)').toBe(1);
  await page.keyboard.press('Escape'); await frames2(page);
  await setAdmin(page, false);
  const id = await page.evaluate((h) => { const t = [...document.getElementById(h).querySelectorAll('.text-block')]; const k = t.find((x) => x.id === 'agA') || t[0]; return k?.id || null; }, host);
  expect(id, '[전제] 합친 칸 안 글').toBeTruthy();
  expect(await editText(page, id, '합친 칸 고침', '비admin 합친 칸'), 'AG6 합친 칸 가운데 글 편집 됨').toBe('합친 칸 고침');
  expect(s.errs).toEqual([]);
});
test('AG7 계정 바뀜 뒤 __admin.refresh() 답 = 툴바 «그리드(새)» 늘 보임(13579 풂)', async ({ page }) => {
  const s = await boot(page, true);
  const vis = () => page.evaluate(() => { const b = document.getElementById('fp-newgrid-btn'); return !!b && b.getClientRects().length > 0 && getComputedStyle(b).visibility !== 'hidden'; });
  expect(await vis(), '[전제] 관리자 = 단추 보임').toBe(true);
  /* 계정 바뀜 = 앱 관리자 상태가 바뀌고 renderer 가 __admin.refresh() 로 다시 받음(settings:ready·다시 띄우기 없이) — _forceState 는 «받을 값»만 바꿈(사건 0) */
  await page.evaluate(async () => { window.__admin._forceState({ ok: true, isAdmin: false }); await window.__admin.refresh(); }); await frames2(page);
  const off = await vis();
  await page.evaluate(async () => { window.__admin._forceState({ ok: true, isAdmin: true }); await window.__admin.refresh(); }); await frames2(page);
  const on = await vis();
  expect({ off, on }, 'AG7 refresh 답 뒤 문 다시 잼').toEqual({ off: true, on: true });
  expect(s.errs).toEqual([]);
});
