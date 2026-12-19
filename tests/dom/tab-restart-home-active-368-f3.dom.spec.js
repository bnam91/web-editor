/* tab-restart-home-active-368-f3 — #368 TAB-RESTART-HOME-NO-ACTIVE-TAB-01(지디: 버그 · 탑 261217 · 빨 손 f3 · 고칠 손 f9 · 앱 0 · 바탕 train 287194b3d · 근거 미카사 QA-t27-미카사.md a0e6aba0)
 *   코드 뜻 = 탭 목록 + activeId 저장·복원(tab-system.js saveTabState · save-load.js 복원) · «시작은 홈» 결정 0
 *   장면 = #27 지킴(ad60e2b0b train-27-tab-restore-order-guard-b) 하네스 재시작 꼴 그대로: 가짜 electronAPI 목록 · 새 프로젝트 둘(createNewProjectTab) · A 활성 · saveTabState
 *     → 재시작 = sessionStorage 비움 + 앱 시작 화면(main.js loadFile pages/projects.html · ?project 없이)
 *   R1 [빨] A 활성으로 끈 뒤 재시작 = A 탭 열림·활성(index.html · 탭 둘 A·B) — 지금 = 홈(projects.html)에 머묾 · 활성 0
 *   RC [대조] 홈에서 끈 경우(저장 activeId 없음) = 홈 그대로 — 지금 초
 *   RC2 [빨] (탑 261219 덧 · 실앱 ◑ 미카사 mikasa/QA-r368 · 바탕 train c47151f74) 진짜 홈 단추(#home-btn · goHome) 눌러 홈(projects.html) 간 뒤 재시작 = 홈 그대로
 *        — 지금 goHome 뒤에도 web-editor-open-tabs.activeId = A 가 남아 다음 켬이 A 로 넘어감(RC 는 activeId 를 손으로 null 로 둔 장면이라 초였음)
 *   ⛔못 재는 것: Electron main 의 창 고르기 길 자체(하네스 = 렌더러 길) · 기다림 = 조건 대기(주소·활성 탭)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const ORIGIN_URL = (page) => new URL(page.url()).origin;
async function fakeApi(page) {
  await page.addInitScript(() => {
    const get = () => { try { return JSON.parse(localStorage.getItem('__fp') || '[]'); } catch { return []; } };
    const put = (a) => localStorage.setItem('__fp', JSON.stringify(a));
    const api = {
      isElectron: true,
      saveProject: async (p) => { const a = get().filter((x) => x.id !== p.id); a.push(p); put(a); return { ok: true }; },
      saveProjectSync: (p) => { const a = get().filter((x) => x.id !== p.id); a.push(p); put(a); return { ok: true }; },
      loadProject: async (id) => get().find((x) => x.id === id) || null,
      listProjects: async () => get().map((p) => ({ id: p.id, name: p.name, updatedAt: p.updatedAt })),
      projectsRootKey: async () => 'root-test', projectFolderState: async () => 'ok', projectReadState: async () => 'ok',
    };
    window.electronAPI = new Proxy(api, { get: (t, k) => (k in t ? t[k] : (() => Promise.resolve(null))) });
  });
}
async function twoTabs(page) {
  const errs = await bootApp(page);
  await fakeApi(page);
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(`${ORIGIN_URL(page)}/index.html`);
  await page.waitForFunction(() => typeof window.createNewProjectTab === 'function' && typeof window.rebindAll === 'function');
  const ids = await page.evaluate(async () => {
    const made = [];
    for (let i = 0; i < 2; i++) { const before = new Set(window.openTabs.map((t) => t.id)); await window.createNewProjectTab(); made.push(window.openTabs.map((t) => t.id).find((x) => !before.has(x))); const t0 = Date.now(); while (Date.now() === t0) { /* id = proj_Date.now() — 같은 ms 겹침만 피함 */ } }
    const [A, B] = made; await window.switchTab(A); window.saveTabState?.();
    return { A, B, saved: JSON.parse(localStorage.getItem('web-editor-open-tabs') || 'null') };
  });
  return { errs, ids };
}
async function restartAtHome(page) {
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(`${ORIGIN_URL(page)}/pages/projects.html`);   // main.js:961 = 앱 시작 화면
  await page.waitForLoadState('load');
  /* 홈이 탭을 이어 열면 index.html 로 넘어간다 — 그 조건을 기다림(넘어가지 않으면 그대로 · 시간 끝 = 넘어감 0) */
  await page.waitForFunction(() => /index\.html$/.test(location.pathname) && document.querySelector('#tab-bar .proj-tab.active'), null, { timeout: 8000 }).catch(() => null);
  return page.evaluate(() => ({ path: location.pathname.split('/').pop(), active: window.activeProjectId ?? null, activeTab: document.querySelector('#tab-bar .proj-tab.active')?.dataset.id ?? null, tabs: (window.openTabs || []).map((t) => t.id) }));
}
test('R1 [빨] #368 A 활성으로 끈 뒤 재시작(홈 화면부터) = A 탭 열림·활성 · 탭 둘', async ({ page }) => {
  const { errs, ids } = await twoTabs(page);
  expect({ n: ids.saved?.tabs?.length, active: ids.saved?.activeId }, '[전제] 저장 = 탭 둘 · activeId A').toEqual({ n: 2, active: ids.A });
  const r = await restartAtHome(page);
  expect({ path: r.path, active: r.active, activeTab: r.activeTab, both: [ids.A, ids.B].every((id) => r.tabs.includes(id)) }, `#368 R1 재시작 뒤(${JSON.stringify(r)})`).toEqual({ path: 'index.html', active: ids.A, activeTab: ids.A, both: true });
  expect(errs).toEqual([]);
});
test('RC [대조] 홈에서 끈 경우(저장 activeId 없음) = 홈 그대로', async ({ page }) => {
  const { errs, ids } = await twoTabs(page);
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('web-editor-open-tabs')); s.activeId = null; localStorage.setItem('web-editor-open-tabs', JSON.stringify(s)); });
  const r = await restartAtHome(page);
  expect(r.path, `[대조] 홈 그대로(${JSON.stringify(r)})`).toBe('projects.html');
  expect(errs).toEqual([]);
});
test('RC2 [빨] #368 진짜 홈 단추로 홈 간 뒤 재시작 = 홈 그대로', async ({ page }) => {
  const { errs } = await twoTabs(page);
  await page.locator('#home-btn').click();
  await page.waitForURL(/projects\.html/, { timeout: 15000 });
  await page.waitForLoadState('load');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('web-editor-open-tabs') || 'null'));
  const r = await restartAtHome(page);
  expect(r.path, `#368 RC2 홈 단추 뒤 재시작(${JSON.stringify(r)} · 홈 뒤 저장 activeId ${saved?.activeId ?? null})`).toBe('projects.html');
  expect(errs).toEqual([]);
});
