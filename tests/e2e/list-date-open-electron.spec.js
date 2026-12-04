/* list-date-open-electron.spec.js — 408 LIST-DATE-BUMP-ON-OPEN-01 격리 실앱(실 main 의 save-meta · _refreshListMeta · 목록)
 *   E1 첫 열기(meta 에 branches 없음) → meta updatedAt · 목록 순위 그대로   ← 고치기 전 빨강(initBranchStore 기본 저장소가 updatedAt: 지금)
 *   E2 옛 판 꼴 F·G(문서에 updatedAt·name 없음) 첫 열기 → meta updatedAt 없음 그대로 · 순위 그대로
 *   E3 양성대조 — 한 글자 편집 → 자동저장(썸네일 없이) 만으로 meta updatedAt = proj.json updatedAt(올림) · 목록 1위
 *   E4 E3 뒤 쉴 때 썸네일이 써져도 updatedAt 은 E3 값 그대로   ← 고치기 전 빨강(_runIdleThumbnail 이 updatedAt: 지금)
 *   E5 양성대조 — 브랜치 하나 만들기 → meta updatedAt 올림
 * 실행: E2E_LD_PORT=9446 E2E_MCP_PORT=9622 npx playwright test tests/e2e/list-date-open-electron.spec.js --retries=0 --workers=1 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { launchIsolated } = require('./helpers.js');
const { mkTmpRoot } = require('../unit/_tmproot.js');

const ROOT = path.join(__dirname, '..', '..');
const PORT = process.env.E2E_LD_PORT || '9446';
const MCP = process.env.E2E_MCP_PORT || '9622';
if (!(Number(PORT) >= 9440 && Number(PORT) <= 9449)) throw new Error(`CDP 포트는 9440~9449 (받음 ${PORT})`);
test.describe.configure({ mode: 'serial' });
test.setTimeout(120000);

const OLD = '2026-01-02T00:00:00.000Z';
const doc = (id, withDates) => ({
  version: 2, id, currentPageId: 'page_1',
  ...(withDates ? { name: id, updatedAt: OLD, createdAt: OLD } : {}),   // F·G 꼴 = name·updatedAt·createdAt 없음
  pages: [{ id: 'page_1', name: 'P', pageSettings: {}, canvas:
    `<div class="section-block" id="sec_ld"><div class="section-inner"><div class="text-block" id="tb_ld"><div class="tb-body">글</div></div></div></div>` }],
});
const A = 'proj_9400000000001', F = 'proj_9400000000002';

let app, page, dir;
test.beforeAll(async () => {
  const profile = path.join(mkTmpRoot('list-date-e2e-'), 'ud');
  app = await launchIsolated({ port: PORT, profile, mcpPort: MCP, cwd: ROOT });
  page = await app.firstWindow();
  await page.waitForLoadState('domcontentloaded');
  if (page.url().includes('projects.html')) {
    await page.click('#btn-new');
    await page.waitForURL(/index\.html\?project=/, { timeout: 30000 });
  }
  const id = new URL(page.url()).searchParams.get('project');
  const find = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name === id && fs.existsSync(path.join(p, 'proj.json'))) return d; const r = find(p); if (r) return r; } } return null; };
  await expect.poll(() => (dir = find(profile)), { timeout: 15000, message: 'PROJECTS_DIR' }).toBeTruthy();
  for (const [pid, dated] of [[A, true], [F, false]]) {
    fs.mkdirSync(path.join(dir, pid), { recursive: true });
    fs.writeFileSync(path.join(dir, pid, 'proj.json'), JSON.stringify(doc(pid, dated), null, 2));
  }
});
test.afterAll(async () => {
  if (!app) return;
  const shut = await Promise.race([app.close().then(() => true, () => true), new Promise((r) => setTimeout(() => r(false), 10000))]);
  if (!shut) try { app.process().kill(); } catch (_) {}
});

const metaOf = (pid) => { const f = path.join(dir, pid, 'proj_meta.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
const projOf = (pid) => JSON.parse(fs.readFileSync(path.join(dir, pid, 'proj.json'), 'utf8'));
const rankOf = async (pid) => (await page.evaluate(async () => (await window.electronAPI.listProjects() || []).map((p) => p.id))).indexOf(pid);
async function open(pid) {
  await page.goto(require('url').pathToFileURL(path.join(ROOT, 'index.html')).href + `?project=${pid}`);
  await page.waitForFunction((pid) => typeof window.applyProjectData === 'function' && window.activeProjectId === pid && !!document.getElementById('tb_ld'), pid, { timeout: 60000 });
}
const hasBranches = (pid) => !!(metaOf(pid) || {}).branches;

test('E1 첫 열기(meta branches 없음) — meta updatedAt · 목록 순위 그대로', async () => {
  const r0 = await rankOf(A);
  const u0 = (metaOf(A) || {}).updatedAt;
  expect(u0, '전제 — 목록이 문서 날짜로 meta 캐시를 만들었다').toBe(OLD);
  await open(A);
  await expect.poll(() => hasBranches(A), { timeout: 30000, message: '전제 — 첫 열기 기본 브랜치가 meta 에 써졌다' }).toBe(true);
  expect(metaOf(A).updatedAt).toBe(OLD);
  expect(await rankOf(A)).toBe(r0);
});

test('E2 옛 판 꼴 F·G 첫 열기 — meta updatedAt 없음 그대로 · 순위 그대로', async () => {
  const r0 = await rankOf(F);
  expect((metaOf(F) || {}).updatedAt ?? null, '전제 — 문서에 날짜 없음').toBe(null);
  await open(F);
  await expect.poll(() => hasBranches(F), { timeout: 30000, message: '전제 — 첫 열기 기본 브랜치가 meta 에 써졌다' }).toBe(true);
  expect(metaOf(F).updatedAt ?? null).toBe(null);
  expect(await rankOf(F)).toBe(r0);
});

let uEdit = null;
test('E3 양성대조 — 한 글자 편집 → 자동저장만으로 meta updatedAt 올림 · 목록 1위', async () => {
  await open(A);
  const p0 = projOf(A).updatedAt;
  await page.evaluate(() => { document.querySelector('#tb_ld .tb-body').append('x'); });
  await expect.poll(() => projOf(A).updatedAt, { timeout: 30000, message: '자동저장이 proj.json 을 썼다' }).not.toBe(p0);
  uEdit = projOf(A).updatedAt;
  expect(Date.parse(uEdit)).toBeGreaterThan(Date.parse(OLD));
  expect(metaOf(A).updatedAt, 'main _refreshListMeta 가 proj.updatedAt 을 meta 에 옮겼다(썸네일 없이)').toBe(uEdit);
  expect(await rankOf(A)).toBe(0);
});

test('E4 편집 뒤 쉴 때 썸네일 — thumbnail 은 써지고 updatedAt 은 편집 때 그대로', async () => {
  expect(uEdit, '전제 — E3').toBeTruthy();
  await expect.poll(() => !!(metaOf(A) || {}).thumbnail, { timeout: 60000, intervals: [500], message: '쉴 때 썸네일이 meta 에 써졌다' }).toBe(true);
  expect(metaOf(A).updatedAt).toBe(uEdit);
});

test('E5 양성대조 — 브랜치 하나 만들기 → meta updatedAt 올림', async () => {
  const u0 = metaOf(A).updatedAt;
  await page.evaluate(() => window.createBranch('ld-feat'));
  await expect.poll(() => metaOf(A).updatedAt, { timeout: 15000 }).not.toBe(u0);
  expect(Object.keys(metaOf(A).branches)).toContain('ld-feat');
});
