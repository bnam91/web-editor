/* liner-circle-size-181 — 0.9.13 181 t13F-05(현빈 261122 · 166 후속 · 블럭 lnr_svlkp_9uzl6im): 라이너 원형 «원 크기» 100 에서 바닥.
 * 고침: js/liner-transform.js — 원형만 «원 크기» 0~200(200 = 최대 반지름 × 0.2) · 0~100 은 옛 식(옛 저장본 그림 무변) · 아치·물결 0~100 그대로.
 * S1 원형 패널 «원 크기» 슬라이더 max 200 · 100 → 200 으로 올리면 반지름이 1/3 남짓(0.2/0.6) · dataset curvature 200 · 글자 상자 안(잘림 0)
 * S2 프리셋 원형 → 아치(위로) = 슬라이더 max 100 · dataset curvature ≤ 100 · 다시 원형 = max 200
 * S3 [지킴] 원 크기 50(기본) 반지름 = 옛 식 (W−2P)/2 − ascent 의 0.8 배
 * 양성대조: 고침 전 판(0e3657ad1) = S1 빨강(max 100) · S2 초록 · S3 초록.
 * ⛔이 기계(아이맥 부하)에선 안 돎 — 탑 srv 가 돌림.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
/* ★기대 바뀜(366 C 차례 5 · Component 몸 ③~⑥ · 현빈 13086 짝 빨강 · 근거 _panel-frame.js:150 · 지디 12455 · 현빈 12829) — comp 절(content·kind·special) 칸은 Component 탭에서만 보임 ⇒ 누르기 전 탭을 연다 */
const compTab = async (page) => { await page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]').click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); };

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.applyZoom?.(100);
    const sec = c.querySelector('.section-block'); sec.id = 'sL'; window.deselectAll(); window.selectSection(sec); window.addLinerBlock('circle');
    const blk = sec.querySelector('.liner-block'); blk.id = 'lnL'; const m = blk.querySelector('.tb-liner'); m.textContent = 'GODITOR CIRCLE'; delete m.dataset.isPlaceholder;
    blk.style.width = '400px'; window.applyLinerText?.(blk); window.applyLiner(blk); window.clearHistory?.();
  });
  await waitZoomSettled(page, 100);
  const xy = await page.evaluate(() => { const e = document.getElementById('lnL'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + 10]; });
  await page.mouse.click(xy[0], xy[1]); await raf(page);
  await page.evaluate(() => { if (!document.getElementById('lnr-preset')) window.showTextProperties?.(document.getElementById('lnL')); });
  await page.waitForFunction(() => !!document.getElementById('lnr-curvature'), null, { timeout: 5000 });
  return errs;
}
const geo = (page) => page.evaluate(() => {
  const blk = document.getElementById('lnL'), svg = blk.querySelector('svg.lnr-svg'), te = svg.querySelector('text'), bb = te.getBBox();
  const r = +(/A ([\d.]+),/.exec(svg.querySelector('path').getAttribute('d')) || [])[1];
  return { ds: JSON.parse(blk.dataset.liner), r, W: +svg.getAttribute('width'), H: +svg.getAttribute('height'), fs: +te.getAttribute('font-size'), box: [bb.x, bb.y, bb.x + bb.width, bb.y + bb.height],
    max: document.getElementById('lnr-curvature').max };
});
const setCurv = (page, v) => page.evaluate((v) => { const s = document.getElementById('lnr-curvature'); s.value = String(v); s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); }, v);
const inside = (g) => g.box[0] >= -0.5 && g.box[2] <= g.W + 0.5 && g.box[1] >= -0.5 && g.box[3] <= g.H + 0.5;

test('S1 원형 원 크기 max 200 · 200 이면 반지름 ≈ 100 때의 1/3', async ({ page }) => {
  const errs = await scene(page);
  expect((await geo(page)).max).toBe('200');
  await setCurv(page, 100); await raf(page); const g100 = await geo(page);
  await setCurv(page, 200); await raf(page); const g200 = await geo(page);
  expect(g200.ds.curvature).toBe(200);
  expect(g200.r).toBeLessThan(g100.r * 0.45);
  expect(g200.r).toBeGreaterThan(g100.r * 0.2);
  expect(inside(g200)).toBe(true);
  expect(errs).toEqual([]);
});

test('S2 원형 → 아치 = max 100 · curvature ≤ 100 · 다시 원형 = max 200', async ({ page }) => {
  const errs = await scene(page);
  await compTab(page);   // ★기대 바뀜(366 C 차례 5) — comp 칸은 Component 탭
  await setCurv(page, 180); await raf(page);
  await page.selectOption('#lnr-preset', 'arc-up'); await raf(page);
  let g = await geo(page); expect(g.max).toBe('100'); expect(g.ds.curvature).toBeLessThanOrEqual(100);
  await page.selectOption('#lnr-preset', 'circle'); await raf(page);
  g = await geo(page); expect(g.max).toBe('200');
  expect(errs).toEqual([]);
});

test('S3 [지킴] 원 크기 50 = 옛 식 0.8 배', async ({ page }) => {
  const errs = await scene(page);
  await setCurv(page, 50); await raf(page);
  const g = await geo(page);
  const ascent = g.fs * 0.78, maxR = (g.W - 2 * 12) / 2 - ascent;
  expect(Math.abs(g.r - maxR * 0.8)).toBeLessThan(1);
  expect(errs).toEqual([]);
});
