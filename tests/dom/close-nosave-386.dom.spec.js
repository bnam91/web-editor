/* close-nosave-386.dom.spec.js — 386 D4(미카사 77판 · 지디 261205): 편집 0 이면 닫기 길이 proj.json·카드 날짜를 안 쓴다.
 *   판정 = _hasOwnUnsaved() 하나(탭 바꿈 tab-system.js 가 이미 쓰는 것) · 편집 있으면 지금처럼 저장(데이터 손실 0 이 먼저).
 *   C1 ★⑴ 홈(goHome) — 열기만 · 편집 0 → 저장 0   (옛: _saveInLine 이 바뀜 확인 없이 씀 · c63 dirty=false 인 채 421→14197B)
 *   C2 ★⑵ 앱 종료(before-quit) — 편집 0 → 저장 0 · 답 ok(창 없음)
 *   P1 [양성·손실 대조] 편집 → 같은 일(task) 안에서 곧바로 홈 = 저장됨 · 날짜 오름(변이 기록이 아직 처리기에 안 간 틈)
 *   P2 [양성·손실 대조] 편집 → 같은 일 안에서 곧바로 종료 = 저장됨 · 답 ok
 *   P3 [양성] 편집 → 자동저장 예약 중(1.5초 전) 홈 = 저장됨
 * ⛔고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const P = 'proj_cs386';
const OLD = '2026-01-02T00:00:00.000Z';

async function setup(page) {
  const saves = [];
  await page.exposeFunction('__recSave', (s) => { saves.push(s); });
  await page.addInitScript(() => {
    const fake = { onForceSaveBeforeQuit: (f) => { window.__quit = f; }, quitReady: (r) => { window.__answer = r; } };
    window.__fake = fake;
    Object.defineProperty(window, 'electronAPI', { configurable: true, get: () => new Proxy(fake, { get: (t, k) => (k in t ? t[k] : () => Promise.resolve(null)) }), set: () => {} });
  });
  const errs = await bootApp(page);
  await page.evaluate(([P, OLD]) => {
    const project = { ...window.buildEmptyProject(P, P), id: P, name: P, version: 2, updatedAt: OLD, currentPageId: 'page_1',
      pages: [{ id: 'page_1', name: 'P1', pageSettings: {}, canvas: '<div class="section-block" id="sec_c"><div class="section-inner"></div></div>' }] };
    window.__file = JSON.parse(JSON.stringify(project));
    Object.assign(window.__fake, {
      loadProject: async () => JSON.parse(JSON.stringify(window.__file)),
      saveProject: async (p) => { const s = JSON.stringify(p); await window.__recSave(s); window.__file = JSON.parse(s); return { ok: true }; },
      saveProjectSync: (p) => { const s = JSON.stringify(p); window.__recSave(s); window.__file = JSON.parse(s); return { ok: true }; },
      saveProjectMeta: async () => ({ ok: true }),
    });
    window.openTabs = [{ id: P, name: P }];
    window.activeProjectId = P;
    history.replaceState(null, '', '?project=' + P);
    window.applyProjectData(JSON.parse(JSON.stringify(project)));
  }, [P, OLD]);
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
