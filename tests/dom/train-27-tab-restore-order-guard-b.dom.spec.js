/* train-27-tab-restore-order-guard-b.dom.spec.js — #27 TAB-RESTORE-COUNT-DEPENDS-ON-CREATE-ORDER-01 지킴(재현 0 · 닫음 근거) · imac-탑-b-빨 · 앱 0 · 바탕 train ab71ba258
 *   원문: 앱 재시작 후 탭 복원 수가 탭을 만든 순서에 따라 갈린다(A 활성·A 카드로 열 때 A 먼저 = 1 · B 먼저 = 2 · 시운전 값)
 *   장면(하네스 안 재시작): 가짜 electronAPI(프로젝트 목록 = localStorage '__fp' · 저장·읽기·목록·폴더 상태 ok) — 새 프로젝트 만들기(createNewProjectTab · 앱 길) 둘을 차례 A→B / B→A 로
 *     → A 탭으로 감(switchTab) → 재시작 = sessionStorage 비움 + index.html?project=A 로 다시 열기(카드로 열기 꼴) → 복원 탭 수·차례
 *   R1 A 먼저 · R2 B 먼저 = 둘 다 복원 탭 2(A·B) · 두 차례 같은 수 · 고정 대기 0 · 진짜 키 0
 *   ⛔못 재는 것: Electron main 의 재시작 길(창 URL 고르기 · ud 디스크 localStorage 늦은 flush) — 하네스 = 렌더러 복원 길만 */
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
async function run(page, firstA) {
  const errs = await bootApp(page);
  await fakeApi(page);
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(`${ORIGIN_URL(page)}/index.html`);
  await page.waitForFunction(() => typeof window.createNewProjectTab === 'function' && typeof window.rebindAll === 'function');
  const ids = await page.evaluate(async (firstA) => {
    const made = [];
    for (let i = 0; i < 2; i++) { const before = new Set(window.openTabs.map((t) => t.id)); await window.createNewProjectTab(); const id = window.openTabs.map((t) => t.id).find((x) => !before.has(x)); made.push(id); const t0 = Date.now(); while (Date.now() === t0) { /* id = proj_Date.now() — 같은 ms 겹침만 피함(시계 한 칸 · 고정 대기 아님) */ } }
    const [A, B] = firstA ? made : [made[1], made[0]];
    await window.switchTab(A); window.saveTabState?.();
    return { A, B, made, before: window.openTabs.map((t) => t.id) };
  }, firstA);
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(`${ORIGIN_URL(page)}/index.html?project=${ids.A}`);
  await page.waitForFunction(() => typeof window.rebindAll === 'function' && Array.isArray(window.openTabs) && document.querySelectorAll('#tab-bar .proj-tab').length > 0);
  await page.waitForFunction((A) => !window.isTabFirstLoading?.(A) && document.querySelector(`#tab-bar .proj-tab.active[data-id="${A}"]`), ids.A);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const after = await page.evaluate(() => ({ tabs: window.openTabs.map((t) => t.id), active: window.activeProjectId, ls: JSON.parse(localStorage.getItem('web-editor-open-tabs') || 'null') }));
  return { errs, ids, after };
}

for (const [name, firstA] of [['R1 A 먼저 만듦', true], ['R2 B 먼저 만듦', false]]) {
  test(`${name} → A 활성 · A 로 재시작 = 복원 탭 2(A·B)`, async ({ page }) => {
    const r = await run(page, firstA);
    console.log('#27', name, JSON.stringify(r.ids), JSON.stringify(r.after));
    expect(r.ids.before.length, '[전제] 재시작 전 탭 둘').toBe(2);
    expect({ n: r.after.tabs.length, has: [r.ids.A, r.ids.B].every((id) => r.after.tabs.includes(id)), active: r.after.active }, `★${name} 복원 탭`).toEqual({ n: 2, has: true, active: r.ids.A });
    expect(r.errs).toEqual([]);
  });
}
