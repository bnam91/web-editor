/* frame-grid-9470-colfr.dom.spec.js — 현빈 12895 ③ · 0.9.15 시트 80 · 지디 판정 261207(두 갈래 다)
 *   QA 사본(proj_1796356983227 · ss_y2kfj_rro747o) 저장값: 열 = 357.97fr 334.03fr 1fr ×6 → 새 열 ≈ 너비/698 ≈ 1px(«새 열 너비 0»)
 *   뿌리 둘: ⓐ [+]/피커가 새 열에 «1fr» 를 붙임(frameGridResize) · ⓑ 경계 끌기가 모든 열을 «px 숫자 fr» 로 다시 씀(_onGutterDown)
 *   V1 ⓐ 옛 저장본(357.97fr 334.03fr) [+] 열 = 새 열 너비 ≈ 옛 열 평균(±1px) · 옛 열 글자 그대로
 *   V2 ⓐ [지킴] 옛 저장본 열기 = 바이트 0(읽을 때 다시 쓰기 0 — 넣을 때만)
 *   V3 ⓑ 새 3열(1fr ×3) 경계 0 끌기 +40 = 두 열만 바뀜 · 셋째 열 글자 '1fr' 그대로 · 두 열 fr 합 = 2(px 숫자 아님) · 너비 +40
 *   V4 ⓑ 옛 저장본(357.97fr 334.03fr 1fr) 경계 0 끌기 = 셋째 '1fr' 그대로 · 두 열 합 692 그대로 · 너비 +40
 *   ── 지디 적대 리뷰 ff34bcfc1 덧(261207) ──
 *   V5 짝에 px 열(200px 1fr 1fr · 경계 0) = 모두 fr · 합 = 열 수 · 첫 열 +40 · 셋째 너비 그대로
 *   V6 짝 밖 px 열(1fr 1fr 200px · 경계 0) = 셋째 '200px' 그대로 · 두 열 fr 합 2
 *   V7 작은 합(0.004fr ×3 · 경계 0) = 열 셋 그대로(0fr·음수 0 → _colTrack 거절 0) · 셋째 '0.004fr' 그대로 · 칸 순서 그대로 · 셋째 너비 그대로
 *   V8 작은 평균(0.004fr ×2) [+] 열 = 열 셋 · 새 열 ≈ 옛 평균 너비
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-colfr.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
/* 사본 rro747o 꼴 그대로(열 글자 · 간격 24 · 너비 860 · 안쪽 20/30) — 칸 = 행 1 */
const QA_COLS = ['357.97fr', '334.03fr'];

async function scene(page, cols) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async (cols) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: cols.length, rows: 1, colGap: 24, rowGap: 24, cellPad: 0 }); const h = document.getElementById(id);
    h.dataset.gridCols = JSON.stringify(cols.map((s) => ({ s }))); window.applyFrameGrid(h);
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window.clearHistory?.();
    return id;
  }, cols);
  await settle(page);
  return { errs, host };
}
async function pickHost(page, host) {
  await page.evaluate((host) => { const h = document.getElementById(host); h.scrollIntoView({ block: 'center' });
    window.deselectAll(); h.closest('.section-block')?.classList.add('selected'); h.classList.add('selected'); window._activeFrame = h; window.showFrameHandles(h); }, host);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-add[data-axis="col"]'));
  await settle(page);
}
const widths = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => k.dataset.gridCell === 'true' && k.dataset.gr === '0')
  .sort((a, b) => a.dataset.gc - b.dataset.gc).map((k) => k.getBoundingClientRect().width), host);
const cols = (page, host) => page.evaluate((host) => window.readFrameGrid(document.getElementById(host)).cols, host);
async function dragGutter(page, i, dx, { alt = false } = {}) {
  const r = await waitStableRect(page, `#ss-handles-overlay .fg-gutter[data-axis="col"][data-i="${i}"]`);
  if (alt) await page.keyboard.down('Alt');
  await page.mouse.move(r.cx, r.cy); await page.mouse.down();
  for (let s = 1; s <= 4; s++) await page.mouse.move(r.cx + (dx * s) / 4, r.cy);
  await page.mouse.up(); if (alt) await page.keyboard.up('Alt'); await frames2(page);
}

test('V1 ⓐ 옛 저장본(357.97fr 334.03fr) [+] 열 = 새 열 ≈ 옛 열 평균 · 옛 열 글자 그대로', async ({ page }) => {
  const s = await scene(page, QA_COLS);
  await pickHost(page, s.host);
  await page.evaluate(() => document.querySelector('#ss-handles-overlay .fg-add[data-axis="col"]').click()); await frames2(page);
  const c = await cols(page, s.host);
  expect(c.length, '[전제] 열 셋').toBe(3);
  expect(c.slice(0, 2), '옛 열 글자 그대로(다시 쓰기 0)').toEqual(QA_COLS);
  const w = await widths(page, s.host);
  expect(Math.abs(w[2] - (w[0] + w[1]) / 2), `★새 열 너비 ${w[2].toFixed(1)} ≈ 옛 평균 ${((w[0] + w[1]) / 2).toFixed(1)}`).toBeLessThanOrEqual(1);
  expect(s.errs).toEqual([]);
});

test('V2 ⓐ [지킴] 옛 저장본 열기 = 바이트 0', async ({ page }) => {
  const s = await scene(page, [...QA_COLS, '1fr']);
  const r = await page.evaluate((host) => {
    const h = document.getElementById(host), sec = h.closest('.section-block'), html = h.outerHTML;
    h.remove(); sec.insertAdjacentHTML('beforeend', html); window.rebindAll({ preserveHistory: true });
    return { same: document.getElementById(host).outerHTML === html, cols: document.getElementById(host).dataset.gridCols };
  }, s.host);
  expect(r.same, '옛 저장본 바이트 그대로').toBe(true);
  expect(JSON.parse(r.cols).map((x) => x.s)).toEqual([...QA_COLS, '1fr']);
  expect(s.errs).toEqual([]);
});

test('V3 ⓑ 새 3열 경계 끌기 = 두 열만 · 셋째 1fr 그대로 · 두 열 fr 합 2(px 숫자 아님) · 너비 +40', async ({ page }) => {
  const s = await scene(page, ['1fr', '1fr', '1fr']);
  await pickHost(page, s.host);
  const w0 = await widths(page, s.host);
  await dragGutter(page, 0, 40);
  const c = await cols(page, s.host), w = await widths(page, s.host);
  expect(c[2], '★셋째 열 글자 그대로').toBe('1fr');
  const f = c.slice(0, 2).map((x) => parseFloat(x));
  expect(Math.abs(f[0] + f[1] - 2), `★두 열 fr 합 = 2(받음 ${c.slice(0, 2).join(' ')})`).toBeLessThanOrEqual(0.011);
  expect(Math.abs(w[0] - w0[0] - 40), `첫 열 +40(${w0[0].toFixed(1)}→${w[0].toFixed(1)})`).toBeLessThanOrEqual(1);
  expect(Math.abs(w[2] - w0[2]), '셋째 열 너비 그대로').toBeLessThanOrEqual(0.5);
  expect(s.errs).toEqual([]);
});

test('V4 ⓑ 옛 저장본 경계 끌기 = 셋째 1fr 그대로 · 두 열 합 692 그대로 · 너비 +40', async ({ page }) => {
  const s = await scene(page, [...QA_COLS, '1fr']);
  await pickHost(page, s.host);
  const w0 = await widths(page, s.host);
  await dragGutter(page, 0, 40);
  const c = await cols(page, s.host), w = await widths(page, s.host);
  expect(c[2], '★셋째 열 글자 그대로').toBe('1fr');
  const f = c.slice(0, 2).map((x) => parseFloat(x));
  expect(Math.abs(f[0] + f[1] - 692), `★두 열 합 692 그대로(받음 ${c.slice(0, 2).join(' ')})`).toBeLessThanOrEqual(0.011);
  expect(Math.abs(w[0] - w0[0] - 40), `첫 열 +40(${w0[0].toFixed(1)}→${w[0].toFixed(1)})`).toBeLessThanOrEqual(1);
  expect(s.errs).toEqual([]);
});

const valid = (c) => c.every((x) => /^\d+(\.\d+)?(fr|px)$/.test(x) && parseFloat(x) > 0);

test('V5 짝에 px 열 낀 끌기 = 모두 fr · 합 = 열 수 · 첫 열 +40 · 셋째 너비 그대로', async ({ page }) => {
  const s = await scene(page, ['200px', '1fr', '1fr']);
  await pickHost(page, s.host);
  const w0 = await widths(page, s.host);
  await dragGutter(page, 0, 40, { alt: true });   // ⌥ = 13145 같은 너비 자석 끔 · V5 뜻 = px 짝 fr 바꿈 · 자석은 13145 시험 몫(COLFR-V5-SORT: +40 = 짝 반 237 자석 안)
  const c = await cols(page, s.host), w = await widths(page, s.host);
  expect(c.length, '열 셋').toBe(3);
  expect(c.every((x) => x.endsWith('fr')), `모두 fr(받음 ${c.join(' ')})`).toBe(true);
  expect(Math.abs(c.reduce((a, x) => a + parseFloat(x), 0) - 3), `★합 = 열 수 3(받음 ${c.join(' ')})`).toBeLessThanOrEqual(0.001);
  expect(Math.abs(w[0] - w0[0] - 40), `첫 열 +40(${w0[0].toFixed(1)}→${w[0].toFixed(1)})`).toBeLessThanOrEqual(1);
  expect(Math.abs(w[2] - w0[2]), '셋째 열 너비 그대로').toBeLessThanOrEqual(1);
  expect(s.errs).toEqual([]);
});

test('V6 짝 밖 px 열 = 그대로 · 두 열 fr 합 2', async ({ page }) => {
  const s = await scene(page, ['1fr', '1fr', '200px']);
  await pickHost(page, s.host);
  const w0 = await widths(page, s.host);
  await dragGutter(page, 0, 40);
  const c = await cols(page, s.host), w = await widths(page, s.host);
  expect(c[2], '★짝 밖 px 열 글자 그대로').toBe('200px');
  expect(Math.abs(parseFloat(c[0]) + parseFloat(c[1]) - 2), `두 열 fr 합 2(받음 ${c.join(' ')})`).toBeLessThanOrEqual(0.001);
  expect(Math.abs(w[0] - w0[0] - 40), '첫 열 +40').toBeLessThanOrEqual(1);
  expect(s.errs).toEqual([]);
});

test('V7 작은 합(0.004fr ×3) 끌기 = 열 셋 그대로 · 0fr·음수 0 · 셋째 그대로 · 밀림 0', async ({ page }) => {
  const s = await scene(page, ['0.004fr', '0.004fr', '0.004fr']);
  await pickHost(page, s.host);
  const w0 = await widths(page, s.host);
  await dragGutter(page, 0, 40);
  const c = await cols(page, s.host), w = await widths(page, s.host);
  expect(c.length, '★열 셋 그대로(못 읽는 열 0)').toBe(3);
  expect(valid(c), `★모든 열 양수(받음 ${c.join(' ')})`).toBe(true);
  expect(c[2], '셋째 글자 그대로').toBe('0.004fr');
  /* fr 합 < 1 이면 CSS 가 남는 자리의 그 몫만 나눔(0.004fr = 약 3px · 인텔 실측 3.0) → 짝이 끌기 최소 20 보다 좁아 +40 은 못 감(첫 판 «+40» 은 될 수 없는 전제 · 인텔 4199dc129 V7)
     ⇒ 잴 것 = 리뷰 ②의 뜻 «열 빠지고 뒤 칸 밀림 0»: 칸 셋이 제 열 순서 그대로 · 셋째 너비 그대로 */
  const at = await page.evaluate((host) => [...document.getElementById(host).children].filter((k) => k.dataset.gridCell === 'true' && k.dataset.gr === '0')
    .sort((a, b) => a.dataset.gc - b.dataset.gc).map((k) => Math.round(k.getBoundingClientRect().left * 10) / 10), s.host);
  expect(at.length, '칸 셋').toBe(3);
  expect(at[0] < at[1] && at[1] < at[2], `★칸 순서 = 열 순서(왼쪽 ${at.join(' ')})`).toBe(true);
  expect(Math.abs(w[2] - w0[2]), '셋째 너비 그대로(밀림 0)').toBeLessThanOrEqual(0.5);
  expect(s.errs).toEqual([]);
});

test('V8 작은 평균(0.004fr ×2) [+] 열 = 열 셋 · 새 열 ≈ 옛 평균', async ({ page }) => {
  const s = await scene(page, ['0.004fr', '0.004fr']);
  await pickHost(page, s.host);
  await page.evaluate(() => document.querySelector('#ss-handles-overlay .fg-add[data-axis="col"]').click()); await frames2(page);
  const c = await cols(page, s.host);
  expect(c.length, '★열 셋').toBe(3);
  expect(valid(c), `모든 열 양수(받음 ${c.join(' ')})`).toBe(true);
  const w = await widths(page, s.host);
  expect(Math.abs(w[2] - (w[0] + w[1]) / 2), '새 열 ≈ 옛 평균').toBeLessThanOrEqual(1);
  expect(s.errs).toEqual([]);
});
