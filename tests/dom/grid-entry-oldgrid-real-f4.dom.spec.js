/* grid-entry-oldgrid-real-f4 — 0.9.16 옛 그리드 입구 막기(중앙) 뒤에도 «진짜 옛 프로젝트»는 일반 계정이 열고 고치고 저장한다 · 가드(f4 · 앱 0)
 *   사본 = 허브 OLDGRID-HIDE-TEST-261222.tar(md5 ce2df48f · «DEMO dp_01» proj_1795667404099 · 옛 그리드 7 · img 61 · assets 74) — 지디·현빈이 골라 둔 사본
 *     ★저장소에 안 실음(실작업 문서) · 풀어 둔 자리 = 환경 F4_OLDGRID_REAL(기본 ~/.gd-work/f4-261215/oldgrid-real/proj_1795667404099/proj.json · 격리 · 원본 손 0)
 *   R1 [가드] 일반 계정 열기 → 11쪽(옛 그리드 grd_yb8d4_0z2o2u9) 칸 글 끝에 « 고침» 진짜 타자 → ⌘S(진짜 키) →
 *        ① 고친 그리드 dataset(옛 그리드 정본 데이터 · 겉 HTML 은 고칠 때 다시 그림) = 고친 글만 다름(« 고침» 걷으면 원본과 바이트 같음) ② 안 고친 옛 그리드 6 = 바이트 같음 ③ img 61 · goya-asset 참조 그대로
 *        ④ 다시 열기 → 모든 쪽 canvas = 저장본 바이트 같음
 *   관리자 판정 = electronAPI.isAdmin 가짜 값 false(grid-entry-admin-red-f4 와 같은 차림)
 * 안 잰 것: 실앱 파일 쓰기(가짜 saveProject) · assets 폴더 바이트(이 하네스는 파일을 안 씀 — 참조 문자열만 잼).
 */
const fs = require('fs'), os = require('os'), path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const SRC = process.env.F4_OLDGRID_REAL || path.join(os.homedir(), '.gd-work/f4-261215/oldgrid-real/proj_1795667404099/proj.json');
const PAGE = 'page_1795673157578', GRID = 'grd_yb8d4_0z2o2u9', ADD = ' 고침';
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  await page.addInitScript(() => {
    const fake = { isAdmin: () => Promise.resolve(false) };
    window.__fake = fake;
    Object.defineProperty(window, 'electronAPI', { configurable: true, get: () => new Proxy(fake, { get: (t, k) => (k in t ? t[k] : () => Promise.resolve(null)) }), set: () => {} });
  });
  const errs = await bootApp(page);
  await page.waitForFunction(() => window.animGifVisible?.(true, null) === false);
  return errs;
}
/* 쪽마다 옛 그리드 outerHTML · img 수 · goya-asset 참조(정렬) — 문자열 canvas 를 DOMParser 로 읽음(문서 손 0) */
const census = (page, proj) => page.evaluate((proj) => {
  const grids = {}, data = {}; let img = 0; const refs = [];
  for (const pg of proj.pages) {
    const d = new DOMParser().parseFromString(`<div>${pg.canvas || ''}</div>`, 'text/html');
    d.querySelectorAll('.grid-block').forEach((g) => { grids[g.id] = g.outerHTML; data[g.id] = JSON.stringify(Object.entries(g.dataset)); });
    img += d.querySelectorAll('img').length;
    refs.push(...((pg.canvas || '').match(/goya-asset:\/\/[^"'()\s<>\\]+/g) || []));
  }
  return { grids, data, img, refs: refs.sort() };
}, proj);

test('R1 진짜 옛 프로젝트 · 일반 계정 · 옛 그리드 하나 칸 글 고침 → ⌘S → 고친 칸만 바뀜 · 나머지 6 · 그림 · 다시 열기 바이트 같음', async ({ page }) => {
  expect(fs.existsSync(SRC), `[전제] 진짜 옛 프로젝트 사본 풀어 둠(${SRC} · 허브 OLDGRID-HIDE-TEST-261222.tar)`).toBe(true);
  const ORIG = JSON.parse(fs.readFileSync(SRC, 'utf8'));
  const errs = await boot(page);
  const P = ORIG.id;
  await page.evaluate((ORIG) => {
    const P = ORIG.id, files = new Map([[P, JSON.parse(JSON.stringify(ORIG))]]);
    if (ORIG.updatedAt != null) localStorage.setItem('web-editor-ls-base__' + P, String(ORIG.updatedAt));
    window.__files = files; window.__saves = 0;
    Object.assign(window.__fake, {
      loadProject: async (id) => JSON.parse(JSON.stringify(files.get(id) || null)),
      saveProject: async (p) => { files.set(p.id, JSON.parse(JSON.stringify(p))); window.__saves++; if (p.updatedAt != null) localStorage.setItem('web-editor-ls-base__' + p.id, String(p.updatedAt)); return { ok: true }; },
      saveProjectSync: (p) => { files.set(p.id, JSON.parse(JSON.stringify(p))); return { ok: true }; },
    });
    window.loadProjectForOpen = async (id) => JSON.parse(JSON.stringify(files.get(id)));
    window.openTabs = [{ id: P, name: ORIG.name }]; window.activeProjectId = P;
    history.replaceState(null, '', '?project=' + P);
    window.applyProjectData(JSON.parse(JSON.stringify(ORIG)));
  }, ORIG);
  await raf(page);
  await page.evaluate((PAGE) => window.switchPage(PAGE), PAGE); await raf(page);
  const before = await census(page, ORIG);
  expect({ grids: Object.keys(before.grids).length, img: before.img, here: await page.locator(`#canvas #${GRID}`).count() }, '[전제] 옛 그리드 7 · img 61 · 고칠 그리드가 이 쪽에').toEqual({ grids: 7, img: 61, here: 1 });
  await page.waitForFunction(() => !window.hasUnsavedChanges());
  const lockInfo = () => page.evaluate(() => ({ locked: !!document.getElementById('canvas-wrap')?.classList.contains('main-locked'), branch: window.getCurrentBranch?.() ?? null, keys: Object.keys(localStorage).filter((k) => k.includes('branches')), banner: !!document.getElementById('main-lock-banner') }));
  /* 하네스는 window.activeProjectId 만 바꿈 — 브랜치 모듈은 제 id 를 읽어 부트 때 일반 키(main)가 남으면 main 잠금 배너가 선다(시험 차림 틈 · 잴 것 밖)
     → 사람처럼 배너 «임시 잠금 해제» 진짜 클릭 + confirm 받음 */
  const unlock = page.locator('#main-lock-banner .main-lock-unlock');
  if (await unlock.waitFor({ state: 'visible', timeout: 2000 }).then(() => true, () => false)) { page.once('dialog', (d) => d.accept()); await unlock.click(); }   // 잠금 판정 = 열고 100ms 뒤 타이머 — 배너가 서면 바로 감
  await expect.poll(async () => (await lockInfo()).locked, { message: '[전제] main 잠금 아님(열고 100ms 뒤 잠금 판정 경합이 풀릴 때까지)' }).toBe(false).catch(async (e) => { throw new Error(`${e.message} · 잠금 상태 ${JSON.stringify(await lockInfo())}`); });

  /* 진짜 문서는 열 때 글꼴 대체 창(#fsub-overlay)이 뜰 수 있다 — 사람처럼 «나중에»(문서 손 0) */
  if (await page.locator('#fsub-overlay').isVisible()) { await page.locator('#fsub-later').click(); await raf(page); }
  const word = await page.evaluate((GRID) => [...document.getElementById(GRID).querySelectorAll('.grd-line')].map((e) => e.textContent).find((t) => !t.includes('\n') && t.trim().length >= 2)?.trim() ?? null, GRID);   // 칸 글 줄(원형 그림 안 글 말고)
  expect(word, '[전제] 고칠 칸 글 하나').toBeTruthy();
  await page.locator(`#canvas #${GRID}`).getByText(word, { exact: true }).first().dblclick();
  await page.keyboard.press('Meta+ArrowRight'); await page.keyboard.type(ADD); await page.keyboard.press('Escape');   // 맥 줄 끝 = Meta+ArrowRight(진짜 키 · End 는 맥 Chromium 에서 줄 끝 아님)
  await page.mouse.click(5, 600); await raf(page);
  expect(await page.evaluate(([GRID, t]) => document.getElementById(GRID)?.textContent.includes(t), [GRID, word + ADD]), '[전제] 고친 글이 캔버스에').toBe(true);

  const n0 = await page.evaluate(() => window.__saves);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+s');
  await page.waitForFunction(([n0, P, t]) => window.__saves > n0 && JSON.stringify(window.__files.get(P)).includes(t), [n0, P, word + ADD]);
  const saved = await page.evaluate((P) => window.__files.get(P), P);
  const after = await census(page, saved);

  const others = Object.keys(before.grids).filter((id) => id !== GRID);
  expect(others.filter((id) => after.grids[id] !== before.grids[id]), 'R1 안 고친 옛 그리드 6 = 바이트 같음(다른 것 목록)').toEqual([]);
  /* 고친 그리드 = 데이터(dataset — 옛 그리드의 정본 · 겉 HTML 은 고칠 때 데이터에서 다시 그림) 가 고친 글만 다름 */
  const back = after.data[GRID]?.split(JSON.stringify(word + ADD).slice(1, -1)).join(JSON.stringify(word).slice(1, -1)) ?? '';
  expect({ changed: after.data[GRID] !== before.data[GRID], same: back === before.data[GRID] }, 'R1 고친 그리드 dataset = 고친 글만 다름(« 고침» 걷으면 원본 바이트)').toEqual({ changed: true, same: true });
  expect({ img: after.img, refs: after.refs.length, same: after.refs.join('\n') === before.refs.join('\n') }, 'R1 img 61 · goya-asset 참조 그대로').toEqual({ img: 61, refs: before.refs.length, same: true });

  await page.evaluate((P) => { document.getElementById('canvas').innerHTML = ''; window.applyProjectData(JSON.parse(JSON.stringify(window.__files.get(P)))); window.clearHistory?.(); }, P);
  await raf(page);
  const again = await page.evaluate(() => JSON.parse(window.serializeProject()).pages.map((p) => p.canvas));
  const diff = saved.pages.map((p, i) => (p.canvas === again[i] ? null : p.id)).filter(Boolean);
  expect(diff, 'R1 다시 열기 = 모든 쪽 canvas 저장본 바이트 같음(다른 쪽 목록)').toEqual([]);
  expect(errs, '화면 오류 0').toEqual([]);
});
