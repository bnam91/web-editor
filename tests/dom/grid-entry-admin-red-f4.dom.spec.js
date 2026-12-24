/* grid-entry-admin-red-f4 — 0.9.16 옛 그리드(grid-block) 입구 = 관리자만 · 중앙 막기(지디 · 현빈 제안 261222) · 빨 먼저(f4 · 앱 0)
 *   만들 손 f3 · 바탕 dev 7c819c7c7 · 길 표 = 허브 GRID-ENTRY-PATHS-f3-261222.md
 *   관리자 판정 = 앱의 electronAPI.isAdmin 길(feature-flags.js:238 · 로드 때 한 번 당김) — 시험 차림은 그 값만 바꿈(서버 role __admin 손 0)
 *   현빈 결정(지디 261222): 앱이 부르는 자리(인포그래픽 메뉴 · MCP 다리)는 누구나 됨 · 맨 addGridBlock() 은 관리자만 — 시험은 그 자리를 «진짜 길»로 부름(via 값 손 0)
 *   I1 [가드] 일반 · I2 [가드] 관리자 = 툴바 컴포넌트 메뉴 진짜 클릭 → «인포그래픽» 진짜 클릭 → 옛 그리드 하나
 *   M1 [가드] 일반 · M2 [가드] 관리자 = MCP 다리 main.js _invokeRendererAddGridBlock 원문(잘라 node 에서 돌림 · executeJavaScript → page) → ok · 옛 그리드 하나
 *   A1 [빨] 일반 = window.addGridBlock() 맨 부름 = 옛 그리드 0 + 토스트 «The old grid is admin-only — press D for the new grid.»(f3 9e365dcd7 글)
 *   A2 [가드] 관리자 = addGridBlock() 맨 부름 → 옛 그리드 하나
 *   A3 [빨] 일반 = 툴바 #fp-grid-btn 안 보임(display none 또는 visibility hidden · 보이는데 죽은 단추 아님)
 *   A4 [가드] 관리자 = #fp-grid-btn 보임 · 진짜 클릭 → 옛 그리드 하나
 *   A5 [빨] 일반 · A6 [빨] 관리자 = 맨 D(진짜 키) → 새 그리드(.frame-block[data-layout=grid]) 하나 · 옛 그리드 0
 *   A7 [가드] 옛 문서(픽스처 old-grid-project-7c819c7c7 = 바탕 앱이 만든 3×2 · 글·그림 줄·칸 배경색·배경 그림·합친 칸) 일반 계정으로 열기
 *        → 칸 글 진짜 고치기(더블클릭·타자) → ⌘S(진짜 키) → 다시 열기 = 저장본 canvas 바이트 같음 · 고친 글 · 합친 칸 · 그림 그대로
 *   AC [대조] 관리자 판정 차림이 먹음(animGifVisible = 일반 false · 관리자 true) · 툴바 «그리드(새)» 진짜 클릭 = 새 그리드 — 바탕에서 초
 * 안 잰 것: MCP·바깥 스크립트 길(f3 표 4~6 · 사람 입구 아님 · 지디 판) · 인포그래픽 메뉴(표 3 · 현빈 고름 기다림) · 서버 role 길.
 */
const fs = require('fs'), path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { sliceBlock, assertDepsProvided } = require('../unit/_slice-block.js');
/* MCP 다리 = main.js 원문 그 함수(잘라 냄 · 고치면 시험도 따라감) · mainWindow 가짜는 executeJavaScript 를 page 로 넘김 */
const MAIN_SRC = fs.readFileSync(path.join(__dirname, '..', '..', 'main.js'), 'utf8').replace(/\r\n/g, '\n');
const BRIDGE_SRC = sliceBlock(MAIN_SRC, 'async function _invokeRendererAddGridBlock(', 'MCP 다리(f3 표 4)');
/* 외부 이름 가드 — 감싸개(new Function · mainWindow 가짜)는 mainWindow 밖 이름을 하나도 안 줌 → 조각이 main.js import 이름을 부르면 여기서 먼저 던짐 */
assertDepsProvided(BRIDGE_SRC, MAIN_SRC, '', 'grid-entry-admin-red-f4 MCP 다리');
const bridge = (page) => new Function('mainWindow', `${BRIDGE_SRC}\nreturn _invokeRendererAddGridBlock;`)({ isDestroyed: () => false, isMinimized: () => false, webContents: { executeJavaScript: (js) => page.evaluate(js) } });

const FIX = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'fixtures', 'old-grid-project-7c819c7c7.json'), 'utf8')).project;
const P = 'proj_oldgrid_f4';
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* electronAPI 가짜 = 하네스 꼴(모든 호출 null) + isAdmin 값 하나 + 파일 저장·읽기(flush-r21b 꼴) */
async function boot(page, admin) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  await page.addInitScript((admin) => {
    const fake = { isAdmin: () => Promise.resolve(admin) };
    window.__fake = fake;
    Object.defineProperty(window, 'electronAPI', { configurable: true, get: () => new Proxy(fake, { get: (t, k) => (k in t ? t[k] : () => Promise.resolve(null)) }), set: () => {} });
  }, admin);
  const errs = await bootApp(page, { gridVia: false });   // 일반계정 막힘을 잼 → 하네스 «스크립트 길» 감쌈 끔(지디 261222)
  await page.waitForFunction((admin) => window.animGifVisible?.(true, null) === admin, admin);
  return errs;
}
async function section(page) {
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null; window.clearHistory?.();
  });
  await raf(page);
}
const count = (page) => page.evaluate(() => ({ old: document.querySelectorAll('#canvas .grid-block').length, neu: document.querySelectorAll('#canvas .frame-block[data-layout="grid"]').length }));
const shown = (page, sel) => page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && !!e.offsetParent; }, sel);
async function pressD(page) { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('d'); await raf(page); }

test('AC [대조] 관리자 판정 차림 · 툴바 «그리드(새)» 진짜 클릭 = 새 그리드', async ({ page }) => {
  for (const admin of [false, true]) {
    const errs = await boot(page, admin);   // boot 안 waitForFunction = 판정 차림이 먹음
    await section(page);
    expect(await shown(page, '#fp-newgrid-btn'), `[대조] «그리드(새)» 보임(${admin ? '관리자' : '일반'})`).toBe(true);
    await page.locator('#fp-newgrid-btn').click(); await raf(page);
    expect(await count(page), `[대조] 새 그리드 하나(${admin ? '관리자' : '일반'})`).toEqual({ old: 0, neu: 1 });
    expect(errs, '화면 오류 0').toEqual([]);
  }
});

for (const [n, admin] of [['I1', false], ['I2', true]]) {
  test(`${n} ${admin ? '관리자' : '일반'} = 컴포넌트 메뉴 «인포그래픽» 진짜 클릭 → 옛 그리드 하나`, async ({ page }) => {
    const errs = await boot(page, admin);
    await section(page);
    await page.locator('button.fp-dropdown-trigger[onclick*="fp-component-dropdown"]').click();
    await page.locator('#fp-component-dropdown button[onclick^="addInfographicBlock()"]').click(); await raf(page);
    expect(await count(page), `${n} 인포그래픽 = 옛 그리드 하나`).toEqual({ old: 1, neu: 0 });
    expect(errs, '화면 오류 0').toEqual([]);
  });
}

for (const [n, admin] of [['M1', false], ['M2', true]]) {
  test(`${n} ${admin ? '관리자' : '일반'} = MCP 다리(main.js 원문) → ok · 옛 그리드 하나`, async ({ page }) => {
    const errs = await boot(page, admin);
    await section(page);
    const sid = await page.evaluate(() => document.querySelector('#canvas .section-block').id);
    const r = await bridge(page)({ sectionId: sid });
    expect({ ok: r?.ok, code: r?.code ?? null }, `${n} MCP 다리 = ok(받은 것 ${JSON.stringify(r)})`).toEqual({ ok: true, code: null });
    expect(await count(page), `${n} MCP = 옛 그리드 하나`).toEqual({ old: 1, neu: 0 });
    expect(errs, '화면 오류 0').toEqual([]);
  });
}

test('A1 일반 = addGridBlock() 직접 불러도 옛 그리드 0 + 영어 토스트', async ({ page }) => {
  const errs = await boot(page, false);
  await section(page);
  const r = await page.evaluate(() => { const t = document.getElementById('editor-toast'); if (t) t.textContent = ''; let out; try { out = window.addGridBlock(); } catch (e) { out = 'throw ' + e.message; } return { out: out == null ? null : typeof out, toast: document.getElementById('editor-toast')?.textContent?.trim() || '' }; });
  expect(await count(page), 'A1 일반 = 옛 그리드 0').toEqual({ old: 0, neu: 0 });
  expect(r.toast, 'A1 토스트 = 영어 한 말(f3 9e365dcd7 글)').toBe('The old grid is admin-only — press D for the new grid.');
  expect(errs, '화면 오류 0').toEqual([]);
});

test('A2 관리자 = addGridBlock() → 옛 그리드 하나', async ({ page }) => {
  const errs = await boot(page, true);
  await section(page);
  await page.evaluate(() => window.addGridBlock()); await raf(page);
  expect(await count(page), 'A2 관리자 = 옛 그리드 하나').toEqual({ old: 1, neu: 0 });
  expect(errs, '화면 오류 0').toEqual([]);
});

test('A3 일반 = 툴바 #fp-grid-btn 안 보임', async ({ page }) => {
  const errs = await boot(page, false);
  await section(page);
  expect(await page.locator('#fp-grid-btn').count(), '[전제] #fp-grid-btn 문서에 있음').toBe(1);
  expect(await shown(page, '#fp-grid-btn'), 'A3 일반 = Grid 단추 안 보임(display·visibility)').toBe(false);
  expect(errs, '화면 오류 0').toEqual([]);
});

test('A4 관리자 = #fp-grid-btn 보임 · 진짜 클릭 → 옛 그리드 하나', async ({ page }) => {
  const errs = await boot(page, true);
  await section(page);
  expect(await shown(page, '#fp-grid-btn'), 'A4 관리자 = Grid 단추 보임').toBe(true);
  await page.locator('#fp-grid-btn').click(); await raf(page);
  expect(await count(page), 'A4 클릭 = 옛 그리드 하나').toEqual({ old: 1, neu: 0 });
  expect(errs, '화면 오류 0').toEqual([]);
});

for (const [n, admin] of [['A5', false], ['A6', true]]) {
  test(`${n} ${admin ? '관리자' : '일반'} = 맨 D → 새 그리드 하나 · 옛 0`, async ({ page }) => {
    const errs = await boot(page, admin);
    await section(page);
    await pressD(page);
    expect(await count(page), `${n} D = 새 그리드`).toEqual({ old: 0, neu: 1 });
    expect(errs, '화면 오류 0').toEqual([]);
  });
}

/* 옛 문서 열기 — 파일 가짜(flush-r21b 꼴) · 읽기·⌘S 쓰기 */
async function openOld(page) {
  await page.evaluate(([P, FIX]) => {
    const files = new Map([[P, { ...window.buildEmptyProject(P, P), ...JSON.parse(JSON.stringify(FIX)), id: P, name: P, updatedAt: '2026-11-01T00:00:00.000Z' }]]);
    localStorage.setItem('web-editor-ls-base__' + P, '2026-11-01T00:00:00.000Z');
    window.__files = files; window.__saves = 0;
    Object.assign(window.__fake, {
      loadProject: async (id) => JSON.parse(JSON.stringify(files.get(id) || null)),
      saveProject: async (p) => { files.set(p.id, JSON.parse(JSON.stringify(p))); window.__saves++; if (p.updatedAt != null) localStorage.setItem('web-editor-ls-base__' + p.id, String(p.updatedAt)); return { ok: true }; },
      saveProjectSync: (p) => { files.set(p.id, JSON.parse(JSON.stringify(p))); return { ok: true }; },
    });
    window.loadProjectForOpen = async (id) => JSON.parse(JSON.stringify(files.get(id)));
    window.openTabs = [{ id: P, name: P }]; window.activeProjectId = P;
    history.replaceState(null, '', '?project=' + P);
    window.applyProjectData(JSON.parse(JSON.stringify(files.get(P))));
  }, [P, FIX]);
  await raf(page);
  await page.waitForFunction(() => !window.hasUnsavedChanges());
  const lockInfo = () => page.evaluate(() => ({ locked: !!document.getElementById('canvas-wrap')?.classList.contains('main-locked'), branch: window.getCurrentBranch?.() ?? null, keys: Object.keys(localStorage).filter((k) => k.includes('branches')), banner: !!document.getElementById('main-lock-banner') }));
  /* 하네스는 window.activeProjectId 만 바꿈 — 브랜치 모듈은 제 id 를 읽어 부트 때 일반 키(main)가 남으면 main 잠금 배너가 선다(시험 차림 틈 · 잴 것 밖)
     → 사람처럼 배너 «임시 잠금 해제» 진짜 클릭 + confirm 받음 */
  const unlock = page.locator('#main-lock-banner .main-lock-unlock');
  if (await unlock.waitFor({ state: 'visible', timeout: 2000 }).then(() => true, () => false)) { page.once('dialog', (d) => d.accept()); await unlock.click(); }   // 잠금 판정 = 열고 100ms 뒤 타이머 — 배너가 서면 바로 감
  await expect.poll(async () => (await lockInfo()).locked, { message: '[전제] main 잠금 아님(열고 100ms 뒤 잠금 판정 경합이 풀릴 때까지)' }).toBe(false).catch(async (e) => { throw new Error(`${e.message} · 잠금 상태 ${JSON.stringify(await lockInfo())}`); });
}
const look = (page) => page.evaluate(() => { const g = document.querySelector('#canvas .grid-block'); if (!g) return null; const h = g.outerHTML;
  return { merges: window.gridMerges(g).length, img: g.querySelectorAll('img').length, bgImg: (g.dataset.cells || '').includes('bgImg'), bg: h.toLowerCase().includes('fde68a'), text: g.textContent.includes('끝 칸') }; });

test('A7 옛 문서 일반 계정 열기 → 칸 글 고침 → ⌘S → 다시 열기 = 바이트 같음', async ({ page }) => {
  const errs = await boot(page, false);
  await openOld(page);
  expect(await look(page), '[전제] 옛 그리드 = 합친 칸 1 · 그림 · 배경 그림 · 배경색 · 글').toEqual({ merges: 1, img: 1, bgImg: true, bg: true, text: true });
  const line = page.locator('#canvas .grid-block').getByText('끝 칸', { exact: true });
  await line.dblclick(); await page.keyboard.press('Meta+ArrowRight'); await page.keyboard.type(' 고침'); await page.keyboard.press('Escape');   // 맥 줄 끝 = Meta+ArrowRight(진짜 키 · End 는 맥 Chromium 에서 줄 끝 아님)
  await page.mouse.click(5, 600); await raf(page);
  expect(await page.evaluate(() => document.querySelector('#canvas .grid-block')?.textContent.includes('끝 칸 고침')), '[전제] 칸 글 고침이 캔버스에').toBe(true);
  const n0 = await page.evaluate(() => window.__saves);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+s');
  await page.waitForFunction((n0) => window.__saves > n0 && JSON.stringify(window.__files.get('proj_oldgrid_f4')).includes('끝 칸 고침'), n0);
  const saved = await page.evaluate((P) => window.__files.get(P).pages[0].canvas, P);
  await page.evaluate((P) => { document.getElementById('canvas').innerHTML = ''; window.applyProjectData(JSON.parse(JSON.stringify(window.__files.get(P)))); window.clearHistory?.(); }, P);
  await raf(page);
  const again = await page.evaluate(() => JSON.parse(window.serializeProject()).pages[0].canvas);
  const [sa, ag] = [saved.split('><'), again.split('><')], k = sa.findIndex((x, i) => x !== ag[i]);   // 첫 다른 태그 조각을 글에 보임
  expect({ same: again === saved, len: [saved.length, again.length] }, `A7 다시 열기 canvas 바이트 = 저장본(첫 다른 조각 #${k} «${sa[k] ?? ''}» ↔ «${ag[k] ?? ''}»)`).toEqual({ same: true, len: [saved.length, saved.length] });
  expect(await look(page), 'A7 다시 연 옛 그리드 = 합친 칸·그림·배경·글 그대로').toEqual({ merges: 1, img: 1, bgImg: true, bg: true, text: true });
  expect(await page.evaluate(() => document.querySelector('#canvas .grid-block')?.textContent.includes('끝 칸 고침')), 'A7 고친 글 남음').toBe(true);
  expect(errs, '화면 오류 0').toEqual([]);
});
