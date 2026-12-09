/* frame-grid-9470-fit.dom.spec.js — 현빈 12895 ④ · 0.9.15 시트 81 · 대성 261207
 *   칸에 에셋·사각형을 넣으면 칸 너비 기준 비율 크기 — 옛 그리드 칸 그림 = 칸 안 너비 100%(grid-block.js:2448-2450 widthPct 100) · 높이 = 그림 비율(:2584 width:100%;height:auto)
 *   · 빈 그림 자리 = 최소 180(GRID_IMG_EMPTY_MIN_H :245) · 사각형 = 옛 그리드엔 칸 도형이 없어 «칸 너비 · 제 비율(100×100 = 1:1)»
 *   지금: 에셋 = 프리셋 780 높이(칸보다 훨씬 큼) · 사각형 = 100×100 고정
 *   T1 사각형 → 칸 안 너비 × 같은 높이(1:1)
 *   T2 그림 에셋(120×80) → 칸 안 너비 × 너비·80/120
 *   T3 빈 에셋 → 칸 안 너비 × Standard 780:860(현빈 13038 81 — 옛 기대 180 고정 뒤집음)
 *   T4 [지킴] 그리드 밖 사각형 = 100×100 그대로
 *   T5 [지킴 · 지디 C26 판정 261207] «패딩 제외(꽉 채움)» 에셋 = 저장 너비 calc(100% + …) 그대로 · 넣은 뒤 칸 너비를 바꾸면 따라감(고정 px 로 굳지 않음 · 칸 안)
 *      (④ 칸 너비 맞춤은 «고정 px 폭» 블럭에만 — 빈 폭·%·calc 폭은 너비 저장값 손 0)
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-fit.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 24, rowGap: 24, cellPad: 16 });
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.();
    return { host: id };
  });
  /* T5 [전제] 빨강(인텔 r2run · 칸 154 → 1:3 뒤 184): applyZoom 애니메이션 도중에 getBoundingClientRect 를 재 a.cw 가 축소 화면 값(그리드 318 ↔ 트랙 386px) · zz-dbg-t5c 실측 → 줌 애니메이션 끝까지 기다림(단언 손 0) */
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
    Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
  return { errs, ...ids };
}
/* 칸 k 에 넣기 = 칸을 활성 프레임으로(넣기 문 · 앱 길 그대로) · 새로 생긴 것 = 넣기 전후 차 */
const putIn = (page, host, k, kind) => page.evaluate(({ host, k, kind }) => {
  const c = document.getElementById('canvas'), sec = c.querySelector('.section-block'), cell = document.getElementById(host).children[k];
  const SEL = kind === 'rect' ? '.frame-block' : '.asset-block'; const before = new Set(c.querySelectorAll(SEL));
  window.deselectAll(); window.selectSection(sec); window._activeFrame = cell;
  if (kind === 'rect') window.addShapeBlock('rectangle');
  else if (kind === 'img') { const cv = document.createElement('canvas'); cv.width = 120; cv.height = 80; cv.getContext('2d').fillRect(0, 0, 120, 80); window.addAssetBlock(null, { imgSrc: cv.toDataURL('image/png') }); }
  else window.addAssetBlock(null, {});
  const n = [...c.querySelectorAll(SEL)].find((e) => !before.has(e) && e.dataset.gridCell !== 'true' && e.dataset.layout !== 'grid');
  n.id = 'NEW'; const cs = getComputedStyle(cell);
  return { inCell: cell.contains(n), cw: cell.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) };
}, { host, k, kind });
const size = (page) => page.evaluate(() => { const n = document.getElementById('NEW'); return { w: n.offsetWidth, h: n.offsetHeight }; });

test('T1 사각형 → 칸 안 너비 × 1:1', async ({ page }) => {
  const s = await scene(page);
  const p = await putIn(page, s.host, 1, 'rect');
  expect(p.inCell, '[전제] 칸 안').toBe(true);
  const z = await size(page);
  expect(Math.abs(z.w - p.cw), `★너비 ${z.w} = 칸 안 너비 ${p.cw}`).toBeLessThanOrEqual(1);
  expect(Math.abs(z.h - z.w), `★높이 ${z.h} = 너비(1:1)`).toBeLessThanOrEqual(1);
  expect(s.errs).toEqual([]);
});

test('T2 그림 에셋(120×80) → 칸 안 너비 × 그림 비율', async ({ page }) => {
  const s = await scene(page);
  const p = await putIn(page, s.host, 0, 'img');
  expect(p.inCell, '[전제] 칸 안').toBe(true);
  await expect.poll(() => size(page).then((z) => Math.abs(z.w - p.cw) <= 1 && Math.abs(z.h - Math.round(p.cw * 80 / 120)) <= 1), `★칸 안 너비 ${p.cw} × ${Math.round(p.cw * 80 / 120)}`).toBe(true);
  expect(s.errs).toEqual([]);
});

test('T3 빈 에셋 → 칸 안 너비 × Standard 비율', async ({ page }) => {
  const s = await scene(page);
  const p = await putIn(page, s.host, 0, 'empty');
  expect(p.inCell, '[전제] 칸 안').toBe(true);
  const z = await size(page);
  /* 기대 바꿈(현빈 13038 81 «프리셋 비율 그대로» — 옛 기대 = 빈 자리 180 고정(옛 그리드 GRID_IMG_EMPTY_MIN_H)) · 프리셋 없음 = Standard 780:860 */
  expect({ w: Math.abs(z.w - p.cw) <= 1, h: Math.abs(z.h - Math.round(p.cw * 780 / 860)) <= 1 }, `받음 ${z.w}×${z.h} · 칸 안 너비 ${p.cw}`).toEqual({ w: true, h: true });
  expect(s.errs).toEqual([]);
});

test('T4 [지킴] 그리드 밖 사각형 = 100×100', async ({ page }) => {
  const s = await scene(page);
  const z = await page.evaluate(() => { const c = document.getElementById('canvas'), sec = c.querySelector('.section-block'); const before = new Set(c.querySelectorAll('.frame-block'));
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.addShapeBlock('rectangle');
    const n = [...c.querySelectorAll('.frame-block')].find((e) => !before.has(e)); return { w: n.offsetWidth, h: n.offsetHeight, inGrid: !!n.closest('[data-layout="grid"]') }; });
  expect(z).toEqual({ w: 100, h: 100, inGrid: false });
  expect(s.errs).toEqual([]);
});

test('T5 [지킴] 패딩 제외 에셋 = 너비 calc 그대로 · 칸 너비 바꾸면 따라감', async ({ page }) => {
  const s = await scene(page);
  const a = await page.evaluate((host) => {
    window.state.pageSettings.padXExcludesAsset = true;   // 실앱 기본(꽉 채움) — frame-grid-cell-size C26 과 같게
    const c = document.getElementById('canvas'), sec = c.querySelector('.section-block'), cell = document.getElementById(host).children[0];
    const before = new Set(c.querySelectorAll('.asset-block')); window.deselectAll(); window.selectSection(sec); window._activeFrame = cell;
    window.addAssetBlock('wide'); const n = [...c.querySelectorAll('.asset-block')].find((e) => !before.has(e)); n.id = 'NEW';
    return { style: n.style.width, h: n.style.height, w: n.getBoundingClientRect().width, cw: cell.getBoundingClientRect().width };
  }, s.host);
  expect(a.style, '★저장 너비 calc 그대로').toMatch(/calc\(100% \+/);
  await page.evaluate((host) => window.frameGridSetColRatio(document.getElementById(host), '1:3'), s.host);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const b = await page.evaluate((host) => { const n = document.getElementById('NEW'), cell = document.getElementById(host).children[0], cr = cell.getBoundingClientRect(), br = n.getBoundingClientRect();
    return { style: n.style.width, h: n.style.height, w: br.width, cw: cr.width, inCell: br.left >= cr.left - 1 && br.right <= cr.right + 1 }; }, s.host);
  expect(b.cw, '[전제] 칸이 좁아짐').toBeLessThan(a.cw - 50);
  expect(b.style, '저장 너비 그대로').toBe(a.style);
  expect(b.w, `★에셋이 칸 따라 좁아짐(${a.w.toFixed(0)}→${b.w.toFixed(0)})`).toBeLessThan(a.w - 50);
  expect(b.inCell, '칸 안').toBe(true);
  expect(a.h, '[전제] 높이 = px').toMatch(/^\d+px$/);
  expect(b.h, '★칸 너비 바꾼 뒤 높이 = 그대로 px(뜻한 동작 · 칸 밖 일반 에셋과 같은 모델 — 지디 84ed0310e 덧 ②)').toBe(a.h);
  expect(s.errs).toEqual([]);
});
