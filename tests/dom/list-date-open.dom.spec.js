/* list-date-open.dom.spec.js — 408 LIST-DATE-BUMP-ON-OPEN-01 (지디 261205 판정)
 * 병: 열기만 해도 proj_meta.json updatedAt 이 «지금»이 돼 목록 «최근» 1위 · 카드 날짜 = 방금 고침처럼.
 *   실측(r204 · 열차 8d60908a8 격리 실앱 c52/c53): 열기만에 meta 를 쓴 손 = 하나 = initBranchStore 기본 저장소(meta 에 branches 없을 때 첫 열기)
 *   → saveBranchStore → _persistBranchesToFile 이 updatedAt: 지금 을 같이 씀. (시트가 짚은 8초 쉴 때 썸네일은 OPEN-NOSAVE 로 열기만엔 안 닿음.)
 * 판정: ① 첫 기본값 쓰기만 updatedAt 을 안 건드린다(있으면 그대로 · 없으면 없음 그대로) — 사람이 브랜치 만들기·바꾸기·지우기 = 편집 → 올림.
 *       ② 쉴 때 썸네일(_runIdleThumbnail)도 updatedAt 안 올림 — 카드 날짜 = 고친 때. 편집 저장은 main _refreshListMeta 가 proj.updatedAt 으로 올린다
 *          (그 양성대조는 실 main 이 있어야 해서 tests/e2e/list-date-open-electron.spec.js).
 * 가짜 IPC = _fake-meta.js 한 벌(main save-meta 와 같은 { ...cur, ...metaData }). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { INSTALL_FAKE_META_SRC } = require('./_fake-meta.js');

const OLD = '2026-01-02T00:00:00.000Z';
async function setup(page, seed) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  await bootApp(page);
  await page.evaluate(([src, seed]) => {
    (new Function(src))();
    window.activeProjectId = 'pLD';
    window.__meta.pLD = seed;
    localStorage.removeItem('web-editor-branches-pLD');   // 이 프로필에서 처음 여는 판 — 로컬 브랜치 저장소 없음
  }, [INSTALL_FAKE_META_SRC, seed]);
}
const meta = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__meta.pLD || null)));
const firstOpenBranches = (page) => page.evaluate(async () => {
  await window.initBranchStore();
  await new Promise((r) => setTimeout(r, 0));
});

test('L1 첫 열기 기본 브랜치 쓰기 — meta updatedAt 그대로', async ({ page }) => {
  await setup(page, { name: 'n', listMetaV: 1, updatedAt: OLD });
  await firstOpenBranches(page);
  await expect.poll(async () => !!(await meta(page)).branches, { message: '전제 — 기본 저장소가 meta 에 써졌다(쓰기는 남는다)' }).toBe(true);
  expect((await meta(page)).updatedAt).toBe(OLD);
});

test('L2 옛 판 꼴(F·G · updatedAt 없음) 첫 열기 — updatedAt 없음 그대로', async ({ page }) => {
  await setup(page, { listMetaV: 1, createdAt: null, type: null });
  await firstOpenBranches(page);
  await expect.poll(async () => !!(await meta(page)).branches, { message: '전제 — 기본 저장소가 meta 에 써졌다' }).toBe(true);
  expect('updatedAt' in (await meta(page)), 'updatedAt 이 새로 생기면 안 된다').toBe(false);
});

test('L3 양성대조 — 브랜치 하나 만들기는 편집 → updatedAt 올림', async ({ page }) => {
  await setup(page, { name: 'n', listMetaV: 1, updatedAt: OLD });
  await firstOpenBranches(page);
  await expect.poll(async () => !!(await meta(page)).branches).toBe(true);
  await page.evaluate(() => window.createBranch('ld-feat'));
  await expect.poll(async () => (await meta(page)).updatedAt).not.toBe(OLD);
  const m = await meta(page);
  expect(Object.keys(m.branches)).toContain('ld-feat');
  expect(Date.parse(m.updatedAt)).toBeGreaterThan(Date.parse(OLD));
});

test('L4 쉴 때 썸네일 — thumbnail 만 쓰고 updatedAt 안 올림', async ({ page }) => {
  test.setTimeout(60000);
  await setup(page, { name: 'n', listMetaV: 1, updatedAt: OLD, branches: { main: {} }, currentBranch: 'main' });
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="sLD" data-section="1"><div class="section-inner"><div class="gap-block" data-type="gap" style="height:120px"></div></div></div>');
    window.scheduleIdleThumbnail();
  });
  await page.waitForFunction(() => !!(window.__meta.pLD && window.__meta.pLD.thumbnail), null, { timeout: 40000, polling: 200 });
  expect((await meta(page)).updatedAt).toBe(OLD);
});
