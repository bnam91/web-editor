/* frame-grid-9470-gutter-equal-145.dom.spec.js — 현빈 13145 · 시트 0.9.15 NEWGRID-GUTTER-EQUAL-SNAP-01 · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   거터 끌어 열 비율 바꿀 때 균등 자리(두 칸 50:50 · 전 열 균등)에서 자석 턱 + 가이드(Figma 같은 크기 힌트 꼴 · smart-guides) · ⌥ 끔 · 94·96 같은 모듈
 *   저장 = 붙은 fr 값(③ 규칙 그대로 소수 넷째 · 바닥 FR_EPS) · 다른 열 글자 손 0 · 거리 = 화면 8px ÷ scale
 *   Q1 2열: 먼저 +60 끌어 어긋냄 → 50:50 에서 화면 4px 모자란 자리로 거터 진짜 끌기 = 두 열 같음(±0.5px) · 끄는 동안 가이드 · 저장 fr 짝 합 그대로 · 소수 넷째 이하
 *   Q2 3열: 거터 0 을 +60 어긋냄 → 전 열 균등 자리 화면 4px 모자람 = 세 열 같음 · 셋째 열 fr 글자 손 0
 *   Q3 ⌥ 누른 채 4px 모자람 = 안 붙음(≈4px 어긋남 남음)
 *   Q4 줌 40% · 200%: 화면 14px = 안 붙음 · 화면 4px = 붙음
 *   Q5 이웃 하나와 같은 너비(전 열 균등 아님): 1fr 2fr 1fr 에서 가운데 거터(1) 끌어 둘째가 첫째 너비 화면 4px 모자람 = 둘째 = 첫째(±0.5) · 셋째는 다름 · 가이드 · 첫째 fr 글자 손 0
 *   고름 = 진짜 클릭 두 번(호스트 → 칸 · 칸 고른 채 거터 섬 · gutter-12690 G1 꼴) · ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
async function scene(page, { cols = 2, zoom = 100, fr = null } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((z) => window.applyZoom(z), zoom); await waitZoomSettled(page, zoom);
  const host = await page.evaluate(async ({ cols, fr }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols, rows: 1 }); window.deselectAll(); window._activeFrame = null;
    if (fr) { const h = document.getElementById(id); h.dataset.gridCols = JSON.stringify(fr.map((v) => ({ s: v }))); window.applyFrameGrid(h); }   // 준비: 열 비율
    document.getElementById(id).scrollIntoView({ block: 'center' }); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return id;
  }, { cols, fr });
  /* 줌 200% 에서도 누를 점이 화면 안 — 첫 칸을 화면 가운데로 뒤 그 칸 가운데(srv e4fd7fdbf Q4 200% [전제] 빨강 · 옛: 호스트 왼 +12 = 화면 밖) */
  const b = await page.evaluate((host) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gc === 0); k.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); const r = k.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, host);
  await frames2(page);
  await page.mouse.click(b.x, b.y); await frames2(page); await page.mouse.click(b.x, b.y); await frames2(page);
  expect(await page.evaluate((host) => window._activeFrame?.dataset.gridCell === 'true' && window._activeFrame.parentElement.id === host, host), '[전제] 진짜 클릭 두 번 = 칸 고름(거터 섬)').toBe(true);
  return { errs, host };
}
const tracks = (page, host) => page.evaluate((host) => { const h = document.getElementById(host), cs = getComputedStyle(h), k = h.getBoundingClientRect().width / h.offsetWidth;
  return { px: cs.gridTemplateColumns.split(/\s+/).map((v) => parseFloat(v) * k), fr: (h.style.gridTemplateColumns || '').split(/\s+/).filter(Boolean) }; }, host);
const gutter = (page, i) => page.evaluate((i) => { const g = document.querySelector(`#ss-handles-overlay .fg-gutter[data-axis="col"][data-i="${i}"]:not(.fg-gutter-end)`); if (!g) return null; const r = g.getBoundingClientRect(); return { x: (r.left + r.right) / 2, y: r.top + Math.min(20, r.height / 3) }; }, i);
/* 거터 i 를 dx 화면 px 끌고 누른 채 가이드 셈 → 놓음 */
async function pull(page, i, dx, { alt = false } = {}) {
  const g = await gutter(page, i); expect(g, `[전제] 열 거터 ${i}`).toBeTruthy();
  if (alt) await page.keyboard.down('Alt');
  await page.mouse.move(g.x, g.y); await page.mouse.down(); await page.mouse.move(g.x + dx / 2, g.y, { steps: 4 }); await page.mouse.move(g.x + dx, g.y, { steps: 6 }); await frames2(page);
  const guide = await page.evaluate(() => document.querySelectorAll('.smart-guide, .smart-guide-label').length);
  await page.mouse.up(); if (alt) await page.keyboard.up('Alt'); await frames2(page);
  return guide;
}
const frSum = (fr, a, b) => parseFloat(fr[a]) + parseFloat(fr[b]);
const dec4 = (fr) => fr.every((v) => /^\d+(\.\d{1,4})?fr$/.test(v));

test('Q1 2열 — 50:50 화면 4px 모자란 자리 거터 진짜 끌기 = 두 열 같음 · 가이드 · 저장 fr 짝 합 그대로 · 소수 넷째', async ({ page }) => {
  const s = await scene(page);
  await pull(page, 0, 60);
  const t0 = await tracks(page, s.host);
  expect(Math.abs(t0.px[0] - t0.px[1]) > 40, `[전제] 어긋남 ${t0.px.map((v) => v.toFixed(0))}`).toBe(true);
  const need = (t0.px[1] - t0.px[0]) / 2;   // 같아지려면 거터를 이만큼
  const guide = await pull(page, 0, need - Math.sign(need) * 4);
  const t1 = await tracks(page, s.host);
  expect({ equal: Math.abs(t1.px[0] - t1.px[1]) <= 0.5, guide: guide > 0, sum: Math.abs(frSum(t1.fr, 0, 1) - frSum(t0.fr, 0, 1)) <= 0.0002, dec4: dec4(t1.fr) },
    `Q1 받음 ${t1.px.map((v) => v.toFixed(1))} · fr ${t1.fr.join(' ')} · 가이드 ${guide}`).toEqual({ equal: true, guide: true, sum: true, dec4: true });
  expect(s.errs).toEqual([]);
});
test('Q2 3열 — 전 열 균등 자리 화면 4px 모자람 = 세 열 같음 · 셋째 열 fr 글자 손 0', async ({ page }) => {
  const s = await scene(page, { cols: 3 });
  await pull(page, 0, 60);
  const t0 = await tracks(page, s.host);
  const need = (t0.px[2] - t0.px[0]);   // 첫 열 = 셋째 열 너비가 되면 셋 다 같음(가운데가 남은 몫)
  await pull(page, 0, need - Math.sign(need) * 4);
  const t1 = await tracks(page, s.host);
  expect({ eq01: Math.abs(t1.px[0] - t1.px[1]) <= 0.5, eq12: Math.abs(t1.px[1] - t1.px[2]) <= 0.5, third: t1.fr[2] === t0.fr[2] }, `Q2 받음 ${t1.px.map((v) => v.toFixed(1))} · fr ${t1.fr.join(' ')}`).toEqual({ eq01: true, eq12: true, third: true });
  expect(s.errs).toEqual([]);
});
test('Q3 ⌥ 누른 채 50:50 화면 4px 모자람 = 안 붙음', async ({ page }) => {
  const s = await scene(page);
  await pull(page, 0, 60);
  const t0 = await tracks(page, s.host), need = (t0.px[1] - t0.px[0]) / 2;
  await pull(page, 0, need - Math.sign(need) * 4, { alt: true });
  const t1 = await tracks(page, s.host);
  expect(Math.abs(t1.px[0] - t1.px[1]) > 4, `Q3 ⌥ 받음 ${t1.px.map((v) => v.toFixed(1))}(두 열 차이 ≈8 남아야)`).toBe(true);
  expect(s.errs).toEqual([]);
});
for (const zoom of [40, 200]) {
  test(`Q4 줌 ${zoom}% — 화면 14px = 안 붙음 · 화면 4px = 붙음`, async ({ page }) => {
    const s = await scene(page, { zoom });
    await pull(page, 0, 60);
    let t = await tracks(page, s.host), need = (t.px[1] - t.px[0]) / 2;
    await pull(page, 0, need - Math.sign(need) * 14);
    t = await tracks(page, s.host);
    expect(Math.abs(t.px[0] - t.px[1]) > 10, `Q4 ${zoom}% 14px 받음 ${t.px.map((v) => v.toFixed(1))}`).toBe(true);
    need = (t.px[1] - t.px[0]) / 2;
    await pull(page, 0, need - Math.sign(need) * 4);
    t = await tracks(page, s.host);
    expect(Math.abs(t.px[0] - t.px[1]) <= 0.5, `Q4 ${zoom}% 4px 받음 ${t.px.map((v) => v.toFixed(1))}`).toBe(true);
    expect(s.errs).toEqual([]);
  });
}
test('Q5 이웃 하나와 같은 너비 — 1fr 2fr 1fr · 가운데 거터 진짜 끌기로 둘째가 첫째 너비 화면 4px 모자람 = 둘째 = 첫째 · 셋째 다름 · 가이드', async ({ page }) => {
  const s = await scene(page, { cols: 3, fr: ['1fr', '2fr', '1fr'] });
  const t0 = await tracks(page, s.host);
  expect(Math.abs(t0.px[1] - 2 * t0.px[0]) <= 2, `[전제] 1:2:1 ${t0.px.map((v) => v.toFixed(0))}`).toBe(true);
  const need = t0.px[0] - t0.px[1];   // 거터 1 을 이만큼(왼쪽) = 둘째 = 첫째
  const guide = await pull(page, 1, need - Math.sign(need) * 4);
  const t1 = await tracks(page, s.host);
  expect({ eq01: Math.abs(t1.px[1] - t1.px[0]) <= 0.5, notAll: Math.abs(t1.px[2] - t1.px[1]) > 10, guide: guide > 0, first: t1.fr[0] === t0.fr[0] },
    `Q5 받음 ${t1.px.map((v) => v.toFixed(1))} · fr ${t1.fr.join(' ')} · 가이드 ${guide}`).toEqual({ eq01: true, notAll: true, guide: true, first: true });
  expect(s.errs).toEqual([]);
});
