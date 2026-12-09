/* frame-grid-9470-keep.dom.spec.js — 현빈 12895 ② · 0.9.15 시트 79 · 대성 261207
 *   칸 안 콘텐츠를 골라도 그 그리드 열·행 손잡이(머리띠·경계·끝 ＋) 유지 — 옛 그리드 결: 칸 안 줄을 골라도 그리드 블럭이 고름이라 showGridGutters 가 늘 섬
 *   (prop-grid.js:4500 · overlay-handles.js:2115-2219 · rAF 가 고름 풀릴 때만 걷음)
 *   S1 칸 안 글 고름(같은 점 두 번 · 9470 ①) = 머리띠 열 2 행 1 · 경계 열 1 · 끝 ＋ 2 · 열 머리띠 0 = 칸 1·1 위
 *   S2 칸 안 사각형 고름 = 같은 손잡이
 *   S3 [지킴] 고름 풀면 손잡이 0
 *   S4 칸 안 그림 에셋 고름(진짜 클릭 두 번) = 같은 손잡이 — 현빈 13038 79 «실앱에서 안 됨» · 격리 실앱 실측(nk-qa12895 r1b): 글·더블클릭·레이어 줄 = 손잡이 있음 · 에셋 = 0
 *      ★S1~S3 이 초록이던 까닭: 고름은 진짜 클릭이었으나 «에셋»을 안 잼 — 에셋 클릭 길(block-drag.js:1716)은 showHandlesFor 를 안 타고 제 손잡이만 단다
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-keep.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 24, rowGap: 24, cellPad: 16 }); const h = document.getElementById(id);
    const KIND = '.shape-block, .text-block';
    const put = (k, fn, nid) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = h.children[k];
      const before = new Set(c.querySelectorAll(KIND)); fn(); const n = [...c.querySelectorAll(KIND)].find((e) => !before.has(e)); if (n) n.id = nid; };
    put(0, () => window.addTextBlock('body', { content: '칸 글' }), 'kT');
    put(1, () => window.addShapeBlock('rectangle'), 'kR');
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    return id;
  });
  await page.evaluate((h) => document.getElementById(h).scrollIntoView({ block: 'center', behavior: 'instant' }), host);
  await settle(page);
  return { errs, host };
}
async function pickInner(page, host, id) {
  const r = await waitStableRect(page, `#${id}`);
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 9470 ① 첫 = 그리드
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 첫 클릭 = 그리드').toBe(true);
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), `[전제] 둘째 클릭 = ${id}`).toBe(true);
  await frames2(page);
}
const handles = (page, host) => page.evaluate((host) => {
  const ov = document.getElementById('ss-handles-overlay'), q = (s) => ov ? ov.querySelectorAll(s).length : 0;
  const b0 = ov?.querySelector('.fg-band[data-axis="col"][data-i="0"]')?.getBoundingClientRect();
  const k0 = [...document.getElementById(host).children].find((k) => k.dataset.gr === '0' && k.dataset.gc === '0').getBoundingClientRect();
  return { colBand: q('.fg-band[data-axis="col"]'), rowBand: q('.fg-band[data-axis="row"]'), gut: q('.fg-gutter[data-axis="col"]'), add: q('.fg-add'),
    over: b0 ? Math.abs((b0.left + b0.width / 2) - (k0.left + k0.width / 2)) <= 1 : null };
}, host);
const WANT = { colBand: 2, rowBand: 1, gut: 1, add: 2, over: true };

test('S1 칸 안 글 고름 = 그 그리드 열·행 손잡이 유지', async ({ page }) => {
  const s = await scene(page);
  await pickInner(page, s.host, 'kT');
  expect(await handles(page, s.host), '★손잡이 유지').toEqual(WANT);
  expect(s.errs).toEqual([]);
});

test('S2 칸 안 사각형 고름 = 같은 손잡이', async ({ page }) => {
  const s = await scene(page);
  await pickInner(page, s.host, 'kR');
  expect(await handles(page, s.host), '★손잡이 유지').toEqual(WANT);
  expect(s.errs).toEqual([]);
});

test('S3 [지킴] 고름 풀면 손잡이 0', async ({ page }) => {
  const s = await scene(page);
  await pickInner(page, s.host, 'kT');
  await page.evaluate(() => window.deselectAll()); await frames2(page);
  const h = await handles(page, s.host);
  expect({ colBand: h.colBand, rowBand: h.rowBand, gut: h.gut, add: h.add }).toEqual({ colBand: 0, rowBand: 0, gut: 0, add: 0 });
  expect(s.errs).toEqual([]);
});

test('S4 칸 안 그림 에셋 고름(진짜 클릭) = 그 그리드 열·행 손잡이 유지', async ({ page }) => {
  const s = await scene(page);
  /* 에셋은 제 칸에(사각형과 한 칸이면 칸이 길어져 누를 점이 화면 밖 · 인텔 첫 판 [전제] 빨강) — 칸 0 의 글을 걷고 그 자리에 */
  await page.evaluate((host) => { const h = document.getElementById(host), c = document.getElementById('canvas'), k = h.children[0];
    k.querySelectorAll(':scope > *').forEach((x) => x.remove()); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = k;
    const cv = document.createElement('canvas'); cv.width = 120; cv.height = 80; cv.getContext('2d').fillRect(0, 0, 120, 80);
    window.addAssetBlock(null, { imgSrc: cv.toDataURL('image/png') }); k.querySelector('.asset-block').id = 'kA';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; h.scrollIntoView({ block: 'center', behavior: 'instant' }); }, s.host);
  await settle(page);
  await pickInner(page, s.host, 'kA');
  expect(await handles(page, s.host), '★손잡이 유지(에셋 길)').toEqual(WANT);
  expect(s.errs).toEqual([]);
});
