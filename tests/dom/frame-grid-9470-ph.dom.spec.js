/* frame-grid-9470-ph.dom.spec.js — 현빈 12895 ① · 0.9.15 시트 78 · 대성 261207
 *   빈 칸 안내 글 «내용을 입력하세요.» = 플레이스홀더(옛 grid-block.js:2747-2748 data-is-placeholder + data-placeholder · 일반 글 블럭 block-factory.js:106 같은 표지)
 *   더블클릭 = 일반 글 블럭처럼 바로 입력(안내 글 전체 고름 → 치면 바뀜 · block-drag.js 글 dblclick 길) — 9470 ⓑ (가)(더블클릭 = 고름만)는 «안내 글 아닌 글»에 그대로(p1 G8 이 지킴)
 *   H1 단추로 넣은 그리드 = 칸마다 안내 글이 플레이스홀더 표지
 *   H2 넣은 뒤(그리드 고름) 안내 글 더블클릭 = 그 글 편집 · 안내 글 전체 고름 · 치면 «가나» · 표지 빠짐
 *   H3 고른 것 없음에서 안내 글 더블클릭 = 바로 편집(일반 글 블럭과 같음)
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-ph.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const PH = '내용을 입력하세요.';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid();   // 단추 길(opts 없음)
    document.getElementById(id).querySelector('[data-grid-cell] .text-block').id = 'tPh';
    return id;
  });
  await page.evaluate((h) => document.getElementById(h).scrollIntoView({ block: 'center', behavior: 'instant' }), host);
  await settle(page);
  return { errs, host };
}
const editState = (page) => page.evaluate(() => { const t = document.getElementById('tPh'), ce = t.querySelector('[class^="tb-"]');
  return { editing: t.classList.contains('editing'), focus: document.activeElement === ce, sel: String(window.getSelection()), ph: ce.dataset.isPlaceholder || null, text: ce.textContent.trim() }; });
async function dblPh(page) {
  const r = await waitStableRect(page, '#tPh');
  expect(await page.evaluate(({ x, y }) => { const b = document.getElementById('tPh').getBoundingClientRect(); return x > b.left && x < b.right && y > b.top && y < b.bottom; }, { x: r.cx, y: r.cy }), '[전제] 누를 점 = 안내 글 안').toBe(true);
  await page.mouse.dblclick(r.cx, r.cy);
}

test('H1 단추로 넣은 그리드 = 칸마다 안내 글 플레이스홀더 표지', async ({ page }) => {
  const s = await scene(page);
  const r = await page.evaluate((h) => [...document.getElementById(h).querySelectorAll(':scope > [data-grid-cell] .text-block [class^="tb-"]')]
    .map((e) => ({ t: e.textContent.trim(), ph: e.dataset.isPlaceholder || null, p: e.dataset.placeholder || null })), s.host);
  expect(r.length, '[전제] 칸 둘').toBe(2);
  expect(r, '★플레이스홀더').toEqual([{ t: PH, ph: 'true', p: PH }, { t: PH, ph: 'true', p: PH }]);
  expect(s.errs).toEqual([]);
});

test('H2 넣은 뒤(그리드 고름) 안내 글 더블클릭 = 바로 편집 · 전체 고름 · 치면 바뀜', async ({ page }) => {
  const s = await scene(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 넣은 뒤 그리드 고름').toBe(true);
  await dblPh(page);
  await expect.poll(() => editState(page).then((x) => x.editing), '★바로 편집').toBe(true);
  const e = await editState(page);
  expect({ focus: e.focus, sel: e.sel }, '안내 글 전체 고름').toEqual({ focus: true, sel: PH });
  await page.keyboard.type('가나');
  await expect.poll(() => editState(page).then((x) => ({ text: x.text, ph: x.ph })), '친 글로 바뀜 · 표지 빠짐').toEqual({ text: '가나', ph: null });
  expect(s.errs).toEqual([]);
});

test('H3 고른 것 없음에서 안내 글 더블클릭 = 바로 편집', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; });
  await settle(page);
  await dblPh(page);
  await expect.poll(() => editState(page).then((x) => x.editing), '★바로 편집').toBe(true);
  expect((await editState(page)).sel).toBe(PH);
  expect(s.errs).toEqual([]);
});
