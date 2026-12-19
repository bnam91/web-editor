/* rp-297b-float-asset-bracket-layer-f8 — #297 덧 빨(미카사3 704621725 실앱 ✘ · 지디 판 ①②③ · 탑 261220 · 시험 손 f8 · 고칠 손 따로 · 바탕 train 704621725 · 앱 0)
 *   장면 = 섹션 + 떠 있는 에셋(enterFloat · z 80) + 섹션 덮는 그라데이션 → 그라데이션 ⌘] = 에셋 위(z 79 · 에셋 --ovz 78 · data-z-layer=A297 · rp-297 F2 가 잼)
 *   R1 ① 에셋 진짜 클릭으로 고름 → ⌘] 진짜 키 = 에셋이 다시 그라데이션 위(겹친 점 elementFromPoint 임자)
 *        탐침(261220 · 704621725): 에셋 골라짐 · ⌘] 뒤 z 78/79 무변 · 맨 위 = 그라데이션 = ★빨
 *   R2 ② 레이어 패널 차례 = 그려진 층(위 줄 = 앞) — 탐침: 층이 어떻든 늘 G 줄이 A 줄 위 = 처음 꼴(에셋 앞)에서 ★빨
 *   R3 ③ 그라데이션 ⌘] → ⌘Z → ⇧⌘Z = 그려진 층까지 돌아옴(계산된 z = ⌘] 뒤 값 79 · 다시 열기와 같은 값 · 맨 위 = 그라데이션)
 *        탐침: ⇧⌘Z 뒤 data-z-layer·에셋 --ovz 78 은 돌아오나 그라데이션 z 2 그대로 → 맨 위 = 에셋 = ★빨
 *   판정 = 화면 그리기 꼴(두 rect 겹친 곳 가운데 점 임자 · 계산된 z) · 고정 대기 0 · 진짜 키·진짜 클릭 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
test.use({ viewport: { width: 1440, height: 1000 } });
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  const errs = await bootApp(page);
  const ok = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    window.applyZoom?.(100);
    const sec = await window.addSection(); sec.id = 's297';
    window.deselectAll(); window._activeFrame = null; window.selectSection(sec);
    const b0 = new Set(c.querySelectorAll('.asset-block')); window.addAssetBlock();
    const A = [...c.querySelectorAll('.asset-block')].find((e) => !b0.has(e)); if (!A) return { fail: 'asset 없음' }; A.id = 'A297';
    window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(A) || A);
    window.deselectAll(); window.selectSection(sec);
    const g = window.addGradientBlock({ x: 0, y: 0, width: sec.offsetWidth, height: sec.offsetHeight }); if (!g) return { fail: 'gradient 없음' }; g.id = 'G297';
    window.deselectAll(); window.clearHistory?.(); sec.scrollIntoView({ block: 'start' });
    return { float: !!A.closest('[data-overlay-block="true"]') };
  });
  expect(ok, '[전제] 차림(떠 있는 에셋)').toEqual({ float: true });
  await raf(page);
  return errs;
}
/* 그려진 층 = 두 rect 겹친 곳 가운데 점 임자 · 레이어 패널 A·G 줄 위아래 · 그라데이션 계산된 z */
const st = (page) => page.evaluate(() => {
  const A = document.getElementById('A297'), G = document.getElementById('G297');
  const a = A.getBoundingClientRect(), g = G.getBoundingClientRect();
  const l = Math.max(a.left, g.left), r = Math.min(a.right, g.right), t = Math.max(a.top, g.top), b = Math.min(a.bottom, g.bottom);
  const h = document.elementFromPoint((l + r) / 2, (t + b) / 2);
  window.buildLayerPanel?.(); document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed'));
  const rows = [...document.querySelectorAll('#layer-panel-body *')].filter((el) => el._dragTarget && el.offsetParent && (el._dragTarget === G || el._dragTarget.contains(A)));
  const topOf = (pred) => Math.min(...rows.filter(pred).map((el) => el.getBoundingClientRect().top));
  const yG = topOf((el) => el._dragTarget === G), yA = topOf((el) => el._dragTarget !== G);
  return { both: r - l >= 2 && b - t >= 2, top: h?.closest('#G297') ? 'grad' : h?.closest('#A297') ? 'asset' : (h?.className || h?.tagName || 'none').toString().slice(0, 40),
    rowsOk: Number.isFinite(yG) && Number.isFinite(yA), firstRow: yA < yG ? 'asset' : 'grad', zG: getComputedStyle(G).zIndex, selA: A.classList.contains('selected'), selG: G.classList.contains('selected') };
});
async function gradUp(page) {
  await page.evaluate(() => { window._selectGradient?.(document.getElementById('G297')); document.activeElement?.blur?.(); });
  await raf(page);
  const s0 = await st(page);
  expect({ both: s0.both, selG: s0.selG, top: s0.top }, '[전제] 판정 점 = 둘 다 안 · 그라데이션 골라짐 · 처음 맨 위 = 떠 있는 에셋').toEqual({ both: true, selG: true, top: 'asset' });
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  const s1 = await st(page);
  expect(s1.top, '[전제] 그라데이션 ⌘] 뒤 맨 위 = 그라데이션(rp-297 F2 길)').toBe('grad');
  return { s0, s1 };
}

test('R1 [빨] ① 떠 있는 에셋 고름 → ⌘] = 에셋이 그라데이션 위로', async ({ page }) => {
  const errs = await scene(page);
  await gradUp(page);
  /* 고름 = 진짜 클릭 · 점 = 에셋 중 그라데이션 밖(그 점 임자 = 에셋) */
  const pt = await page.evaluate(() => { const a = document.getElementById('A297').getBoundingClientRect(), g = document.getElementById('G297').getBoundingClientRect();
    const x = Math.round(a.left + a.width / 2), y = Math.round(Math.min(a.bottom - 10, Math.max(g.bottom + 30, a.top + 10))); const h = document.elementFromPoint(x, y); return { x, y, own: !!h?.closest('#A297') }; });
  expect(pt.own, '[전제] 누를 점 임자 = 에셋(그라데이션 밖)').toBe(true);
  await page.mouse.click(pt.x, pt.y); await raf(page);
  await page.evaluate(() => document.activeElement?.blur?.());
  expect((await st(page)).selA, '[전제] 에셋 골라짐').toBe(true);
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  expect((await st(page)).top, '★#297 ① 에셋 고름 ⌘] 뒤 맨 위 = 에셋(지금 무변 = 그라데이션)').toBe('asset');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R2 [빨] ② 레이어 패널 차례 = 그려진 층(위 줄 = 앞)', async ({ page }) => {
  const errs = await scene(page);
  const { s0, s1 } = await gradUp(page);
  expect(s0.rowsOk && s1.rowsOk, '[전제] 레이어 패널에 A·G 줄 보임').toBe(true);
  expect([{ top: s0.top, firstRow: s0.firstRow }, { top: s1.top, firstRow: s1.firstRow }], '★#297 ② 층마다 패널 위 줄 = 맨 위에 그려진 블럭(처음 = 에셋 · ⌘] 뒤 = 그라데이션)')
    .toEqual([{ top: 'asset', firstRow: 'asset' }, { top: 'grad', firstRow: 'grad' }]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R3 [빨] ③ 그라데이션 ⌘] → ⌘Z → ⇧⌘Z = 그려진 층·계산된 z 까지 돌아옴', async ({ page }) => {
  const errs = await scene(page);
  const { s1 } = await gradUp(page);
  await page.keyboard.press('Meta+z'); await raf(page);
  expect((await st(page)).top, '[전제] ⌘Z 뒤 맨 위 = 에셋').toBe('asset');
  await page.keyboard.press('Meta+Shift+z'); await raf(page);
  const s3 = await st(page);
  expect({ top: s3.top, zG: s3.zG }, `★#297 ③ ⇧⌘Z 뒤 = ⌘] 뒤와 같음(맨 위 그라데이션 · 계산된 z ${s1.zG})`).toEqual({ top: 'grad', zG: s1.zG });
  expect(errs, errs.join(' | ')).toEqual([]);
});
