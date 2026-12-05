/* close-nosave-386.dom.spec.js — 386 D4(미카사 77판 · 지디 261205): 편집 0 이면 닫기 길이 proj.json·카드 날짜를 안 쓴다.
 *   판정 = _hasOwnUnsaved() 하나(탭 바꿈 tab-system.js 가 이미 쓰는 것) · 편집 있으면 지금처럼 저장(데이터 손실 0 이 먼저).
 *   C1 ★⑴ 홈(goHome) — 열기만 · 편집 0 → 저장 0   (옛: _saveInLine 이 바뀜 확인 없이 씀 · c63 dirty=false 인 채 421→14197B)
 *   C2 ★⑵ 앱 종료(before-quit) — 편집 0 → 저장 0 · 답 ok(창 없음)
 *   P1 [양성·손실 대조] 편집 → 같은 일(task) 안에서 곧바로 홈 = 저장됨 · 날짜 오름(변이 기록이 아직 처리기에 안 간 틈)
 *   P2 [양성·손실 대조] 편집 → 같은 일 안에서 곧바로 종료 = 저장됨 · 답 ok
 *   P3 [양성] 편집 → 자동저장 예약 중(1.5초 전) 홈 = 저장됨
 *   D1 ★[리뷰 r1 BLOCKER] 앞 저장이 도는 중 끌기 토큰 아래 놓기 → 앞 저장 끝(dirty 지움) → 토큰 끝(홈 pointerdown) → 곧바로 홈 = 놓은 것이 저장본에
 *   D2 ★[리뷰 r1 ②] 저장 끝난 편집을 ⌘Z → 같은 일 안에서 홈 = 되돌린 판이 저장본(억제 창 = «모름» → 씀)
 *   D3 ★[리뷰 ③] 억제 창(페이지 전환) 안 명시 저장 요청(triggerAutoSave · AI 갤러리 비동기 꼴) → 창 닫힘 → 편집 0 꼴로 홈 = 그 내용이 저장본에
 *   D4 ★[리뷰 ④] 가지 바꿈 → 로드 창 닫힌 뒤 홈 = proj.json 이 새 가지 내용
 *   D5 [음성] 페이지 전환만(두 번) → 홈 = 저장 0(변이·잔여는 편집 아님 · C1 과 같은 꼴)
 *   F1 ★[리뷰 r2 ①] 페이지 간격 칸에 값 치고(Enter·Tab 없이) 종료 IPC = 저장본 pageSettings.gap 에 그 값(input 은 바로 쓰고 dirty 는 change 때만)
 *   F2 ★[리뷰 r2 ①] 바탕 hex 칸에 색 치고(Enter 없이) 종료 IPC = 저장본 pageSettings.bg 에 그 색
 *   판정 규칙 = «확실히 편집 0 일 때만 건너뜀 · 모르면 씀» · 억제 창 안 «명시 요청»은 버리지 않음(지디 261205)
 * ⛔고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const P = 'proj_cs386';
const OLD = '2026-01-02T00:00:00.000Z';

async function setup(page, { twoPages = false } = {}) {
  const saves = [];
  await page.exposeFunction('__recSave', (s) => { saves.push(s); });
  await page.addInitScript(() => {
    const fake = { onForceSaveBeforeQuit: (f) => { window.__quit = f; }, quitReady: (r) => { window.__answer = r; } };
    window.__fake = fake;
    Object.defineProperty(window, 'electronAPI', { configurable: true, get: () => new Proxy(fake, { get: (t, k) => (k in t ? t[k] : () => Promise.resolve(null)) }), set: () => {} });
  });
  const errs = await bootApp(page);
  await page.evaluate(([P, OLD, twoPages]) => {
    const project = { ...window.buildEmptyProject(P, P), id: P, name: P, version: 2, updatedAt: OLD, currentPageId: 'page_1',
      pages: [{ id: 'page_1', name: 'P1', pageSettings: {}, canvas: '<div class="section-block" id="sec_c"><div class="section-inner"></div></div>' }]
        .concat(twoPages ? [{ id: 'page_2', name: 'P2', pageSettings: {}, canvas: '<div class="section-block" id="sec_c2"><div class="section-inner"></div></div>' }] : []) };
    window.__file = JSON.parse(JSON.stringify(project));
    Object.assign(window.__fake, {
      loadProject: async () => JSON.parse(JSON.stringify(window.__file)),
      saveProject: async (p) => { if (window.__gate) await window.__gate; const s = JSON.stringify(p); await window.__recSave(s); window.__file = JSON.parse(s); return { ok: true }; },   // __gate = 앞 저장 붙잡기(D1)
      saveProjectSync: (p) => { const s = JSON.stringify(p); window.__recSave(s); window.__file = JSON.parse(s); return { ok: true }; },
      saveProjectMeta: async () => ({ ok: true }),
    });
    window.openTabs = [{ id: P, name: P }];
    window.activeProjectId = P;
    history.replaceState(null, '', '?project=' + P);
    window.applyProjectData(JSON.parse(JSON.stringify(project)));
  }, [P, OLD, twoPages]);
  await page.waitForFunction(() => !window.hasUnsavedChanges());
  saves.length = 0;   // 열기 자리까지의 쓰기는 이 시험의 몫이 아니다(그건 ⑶·F2)
  return { errs, saves };
}
const home = (page) => page.evaluate(() => { window.goHome(); });
const left = (page) => page.waitForURL(/projects\.html/, { timeout: 15000 });
const quit = (page) => page.evaluate(async () => { window.__quit(); await new Promise((r) => { const iv = setInterval(() => { if (window.__answer) { clearInterval(iv); r(); } }, 20); }); return window.__answer; });
/** 손실 대조 — «편집이 저장본에 없음» 말은 그때만 · 쓰기 수는 안 본다 */
const lost = (saves, mark, door) => {
  const r = summary(saves, mark);
  expect(r.saved && r.hasEdit, `★편집 직후 ${door} — 편집이 저장본에 없다(데이터 손실 · 쓰기 ${saves.length})`).toBe(true);
  expect(r.dateUp, `편집 뒤 ${door} 저장인데 updatedAt(카드 날짜)이 안 올랐다`).toBe(true);
};
const summary = (saves, mark) => ({ saved: saves.length > 0, hasEdit: saves.some((s) => s.includes(mark)), dateUp: saves.some((s) => JSON.parse(s).updatedAt !== OLD) });   // 쓰기 수는 안 본다(홈 저장 + 줄의 자동저장 = 2 · 바탕도 같음 · c65j) — 편집이 실렸나만

test('C1 ★⑴ 홈 — 편집 0 이면 저장 0', async ({ page }) => {
  const { saves } = await setup(page);
  await home(page); await left(page);
  expect(saves.length, '★편집 0 인데 홈이 proj.json 을 다시 썼다').toBe(0);
});

test('C2 ★⑵ 앱 종료 — 편집 0 이면 저장 0 · 답 ok', async ({ page }) => {
  const { errs, saves } = await setup(page);
  const a = await quit(page);
  expect({ ok: a.ok, n: saves.length }, '★편집 0 인데 종료가 proj.json 을 다시 썼다').toEqual({ ok: true, n: 0 });
  expect(errs).toEqual([]);
});

test('P1 [양성·손실 대조] 편집 → 같은 일 안에서 곧바로 홈 = 저장됨 · 날짜 오름', async ({ page }) => {
  const { saves } = await setup(page);
  await page.evaluate(() => { window.selectSection(document.getElementById('sec_c')); window.addTextBlock('h2', { content: 'EDIT_P1' }); window.goHome(); });
  await left(page);
  lost(saves, 'EDIT_P1', '홈');
});

test('P2 [양성·손실 대조] 편집 → 같은 일 안에서 곧바로 종료 = 저장됨 · 답 ok', async ({ page }) => {
  const { errs, saves } = await setup(page);
  const a = await page.evaluate(async () => {
    window.selectSection(document.getElementById('sec_c')); window.addTextBlock('h2', { content: 'EDIT_P2' }); window.__quit();
    await new Promise((r) => { const iv = setInterval(() => { if (window.__answer) { clearInterval(iv); r(); } }, 20); }); return window.__answer;
  });
  expect(a.ok, '종료 답').toBe(true);
  lost(saves, 'EDIT_P2', '종료');
  expect(errs).toEqual([]);
});

test('P3 [양성] 편집 → 자동저장 예약 중에 홈 = 저장됨', async ({ page }) => {
  const { saves } = await setup(page);
  await page.evaluate(() => { window.selectSection(document.getElementById('sec_c')); window.addTextBlock('h2', { content: 'EDIT_P3' }); });
  await page.waitForFunction(() => window.hasUnsavedChanges());
  expect(saves.length, '[전제] 자동저장 타이머가 아직 안 돎').toBe(0);
  await home(page); await left(page);
  lost(saves, 'EDIT_P3', '자동저장 예약 중 홈');
});

test('D1 ★[리뷰 BLOCKER] 앞 저장 중 끌기 놓기 → 앞 저장 끝 → 토큰 끝 → 곧바로 홈 = 놓은 것 저장', async ({ page }) => {
  const { saves } = await setup(page);
  const pre = await page.evaluate(async () => {
    let rel; window.__gate = new Promise((r) => { rel = r; });
    const inflight = window.saveProjectToFile(JSON.parse(window.serializeProject()), { skipThumbnail: true });   // 앞 저장(붙잡힘)
    const tok = window.AutoSaveSuppress.begin('section-drag');
    window.selectSection(document.getElementById('sec_c')); window.addTextBlock('h2', { content: 'EDIT_D1' });   // 끌기 토큰 아래 놓은 편집
    await Promise.resolve(); await Promise.resolve();   // 관측자 microtask → _keepEditForAutoSave(100ms 고리 걸림)
    const kept = window.__dragEditStateForTest();
    window.__gate = null; rel(); await inflight;   // 앞 저장 끝 — 옛 판은 여기서 dirty 를 지운다
    window.AutoSaveSuppress.end(tok);   // 홈 누름의 pointerdown 이 토큰을 닫는다(고리는 아직)
    window.goHome();
    return kept;
  });
  expect(pre.pending, '[전제] 끌기 편집이 _keepEditForAutoSave 로 붙잡힘').toBe(true);
  await left(page);
  lost(saves, 'EDIT_D1', '끌기 놓은 뒤 홈');
});

test('D2 ★[리뷰 ②] 저장 끝난 편집을 ⌘Z → 같은 일 안 홈 = 되돌린 판이 저장본', async ({ page }) => {
  const { saves } = await setup(page);
  await page.evaluate(() => { window.selectSection(document.getElementById('sec_c')); window.addTextBlock('h2', { content: 'EDIT_D2' }); });
  await expect.poll(() => saves.some((s) => s.includes('EDIT_D2')), { message: '[전제] 편집이 자동저장으로 들어감' }).toBe(true);
  await page.waitForFunction(() => !window.hasUnsavedChanges());
  const undone = await page.evaluate(() => { window.undo(); const gone = !document.getElementById('canvas').textContent.includes('EDIT_D2'); window.goHome(); return gone; });
  expect(undone, '[전제] ⌘Z 가 편집을 걷음').toBe(true);
  await left(page);
  expect(saves.length ? saves[saves.length - 1].includes('EDIT_D2') : true, '★⌘Z 직후 홈이 «편집 0»으로 읽어 안 써 저장본에 되돌린 편집이 남았다').toBe(false);
});

test('D3 ★[리뷰 ③] 억제 창 안 명시 저장 요청 → 창 닫힘 → 곧바로 홈 = 그 내용 저장', async ({ page }) => {
  const { saves } = await setup(page);
  await page.evaluate(async () => {
    const tok = window.AutoSaveSuppress.begin('page-switch');   // 페이지 전환 창에 비동기 결과가 든 꼴
    const sec = document.querySelector('#sec_c .section-inner'); const d = document.createElement('div'); d.className = 'text-block'; d.id = 'tb_d3'; d.innerHTML = '<div class="tb-body">EDIT_D3</div>'; sec.appendChild(d);
    window.triggerAutoSave();   // 바깥 모듈의 명시 요청(ai-image-gen · checklist saveItems 꼴)
    await new Promise((r) => setTimeout(r, 0));   // 관측자가 창 «안»에서 돈다(안 기다리면 홈의 흘림이 창 밖에서 주워 바탕도 초록 · c68j)
    window.AutoSaveSuppress.end(tok);
    window.goHome();
  });
  await left(page);
  lost(saves, 'EDIT_D3', '억제 창 안 명시 요청 뒤 홈');
});

test('D4 ★[리뷰 ④] 가지 바꿈 → 로드 창 닫힌 뒤 홈 = proj.json 이 새 가지 내용', async ({ page }) => {
  const { saves } = await setup(page);
  const ok = await page.evaluate(() => {
    const snap = window.serializeProject(); const j = JSON.parse(snap);
    j.pages[0].canvas += '<div class="section-block" id="sec_d4"><div class="section-inner"><div class="text-block" id="tb_d4"><div class="tb-body">BRANCH_D4</div></div></div></div>';
    window.saveBranchStore({ current: 'main', branches: { main: { snapshot: snap, createdAt: 1, updatedAt: 1 }, b386: { snapshot: JSON.stringify(j), createdAt: 1, updatedAt: 1 } } });
    window.switchBranch('b386');
    return document.getElementById('canvas').textContent.includes('BRANCH_D4');
  });
  expect(ok, '[전제] 가지 바꿈 = 캔버스가 새 가지').toBe(true);
  await page.waitForFunction(() => !window.state._suppressAutoSave);   // 로드 창(applyProjectData rAF)이 닫힌 뒤 — 「억제 중 = 모름 → 씀」에 기대지 않는다
  await page.evaluate(() => { window.goHome(); });
  await left(page);
  lost(saves, 'BRANCH_D4', '가지 바꿈 뒤 홈');
});

test('D5 [음성] 페이지 전환만 → 홈 = 저장 0', async ({ page }) => {
  const { saves } = await setup(page, { twoPages: true });
  await page.evaluate(() => window.switchPage('page_2'));
  await page.waitForFunction(() => !window.state._suppressAutoSave && !window.hasUnsavedChanges());
  await page.evaluate(() => window.switchPage('page_1'));
  await page.waitForFunction(() => !window.state._suppressAutoSave && !window.hasUnsavedChanges());
  test.info().annotations.push({ type: '기록', description: `페이지 전환 자체 자동저장 ${saves.length}(닫기 길 밖 · 바탕도 2 · c68j)` });
  saves.length = 0;
  await home(page); await left(page);
  expect(saves.length, '★페이지 전환만 했는데 홈이 proj.json 을 다시 썼다').toBe(0);
});

/** 패널 칸에 진짜 키로 치기(Enter·Tab 없이) → 종료 IPC(포커스 그대로) → 저장본 pageSettings */
async function typeThenQuit(page, sel, text, open) {
  if (open) await open(page);
  else await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties(); });
  const f = page.locator(sel);
  await expect(f, `[전제] ${sel} 칸`).toBeVisible();
  await f.click(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.type(text);
  const focused = await page.evaluate((sel) => document.activeElement === document.querySelector(sel), sel);
  expect(focused, '[전제] 친 칸에 포커스 그대로(blur·change 없음)').toBe(true);
  return page.evaluate(async () => { window.__quit(); await new Promise((r) => { const iv = setInterval(() => { if (window.__answer) { clearInterval(iv); r(); } }, 20); }); return { a: window.__answer, ps: window.__file?.pages?.[0]?.pageSettings || null, top: window.__file?.pageSettings || null }; });
}

test('F1 ★[리뷰 r2 ①] 간격 칸에 친 채 종료 = 저장본에 그 값', async ({ page }) => {
  const { errs, saves } = await setup(page);
  const r = await typeThenQuit(page, '#section-gap-number', '87');
  expect(r.a.ok, '종료 답').toBe(true);
  expect(saves.some((s) => /"gap":\s*87\b/.test(s)), `★친 간격 87 이 저장본에 없다(종료 답 ${r.a.reason} · 쓰기 ${saves.length})`).toBe(true);
  expect(errs).toEqual([]);
});

test('F2 ★[리뷰 r2 ①] 바탕 hex 칸에 친 채 종료 = 저장본에 그 색', async ({ page }) => {
  const { errs, saves } = await setup(page);
  /* 캔버스 바탕색 hex 는 페이지 패널이 아니라 Design System 판(index.html «캔버스 바탕색» · 인스펙터 탭) — 사람 길로 연다(label-shape-var openDs 꼴) */
  const r = await typeThenQuit(page, '#page-bg-hex', '12AB34', async (pg) => {
    await pg.click('.panel-tab[data-tab="inspector"]');
    if (!(await pg.evaluate(() => document.getElementById('design-system-panel').classList.contains('open')))) await pg.click('#ds-panel-header');
  });
  expect(r.a.ok, '종료 답').toBe(true);
  expect(saves.some((s) => /#12ab34/i.test(s)), `★친 바탕색 12AB34 가 저장본에 없다(종료 답 ${r.a.reason} · 쓰기 ${saves.length})`).toBe(true);
  expect(errs).toEqual([]);
});
