/* grid-pill-radius-slider.dom.spec.js — 현빈QA GRID-PILL-RADIUS-SLIDER
 *   알약 둥글기 #grd-badge-radius → 「슬라이더 + 숫자」(구분선 너비 #grd-divider-w-slider 와 같은 bindSlider · 같은 꼴).
 *   R1 꼴 = 구분선 줄 · 빈 칸(기본 = 완전 둥근) → 슬라이더 끝 · 슬라이더 끝 ≥ 기본 알약 높이의 반(실측)
 *   R2 진짜 마우스로 끌면 숫자·모델·캔버스가 따라온다 · ⌘Z 한 번 = 끌기 전
 *   R3 999 를 치면 그대로(모델 999 · 슬라이더 끝) · R4 빈 칸 확정 = 미설정(완전 둥근) · 슬라이더 끝
 *   R5 저장→다시 열기 유지 · R6 PNG 내보내기 클론의 border-radius = 캔버스 · R7 배경 없으면 줄 자체가 없다
 * ★양성대조: prop-grid.js 를 8bb9ca390 판으로 되돌리면 R1~R4 빨강(슬라이더가 없다). */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect, ROOT } = require('./_root-harness.js');
/* all-off 판 = js/dstd/apply.js FAMILY 를 시험 때만 다 false 로 덮어씀(overlay · 앱 파일 손 0) */
const offOverlay = () => { const fs = require('fs'), path = require('path');
  return new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]); };
const { showAny } = require('./_grid-comp.js');   // ② f2 켬: 그 칸이 보이는 탭을 DOM 탐침으로 가려 보이게(Component·Grid 절로 옮긴 칸 · 기대만 바꿈)

const COND_MS = 15000;
const BG = '#2f3d57';
async function setup(page, { bg = BG, radius, off = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  await bootApp(page, off ? { overlay: offOverlay() } : undefined);
  await page.evaluate(({ bg, radius }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="gS" data-section="1" style="background:#ffffff"><div class="section-hitzone"></div><div class="section-inner">
      <div class="gap-block" data-type="gap" style="height:60px"></div><div class="row" id="gR" data-layout="stack"></div><div class="gap-block" data-type="gap" style="height:400px"></div></div></div>`);
    const pill = { type: 'body', text: 'Pill' }; if (bg) pill.bg = bg; if (radius !== undefined) pill.radius = radius;
    const { block: g } = window.makeGridBlock({ cols: [{ width: 1, lines: [pill, { type: 'body', text: 'A' }] }, { width: 1, lines: [{ type: 'body', text: 'B' }] }], rows: [{ height: 'auto' }] });
    g.id = 'gG'; document.getElementById('gR').appendChild(g); window.rebindAll?.(); window.renderGridBlock(g); window.deselectAll?.();
    window.selectBlock(g); window.showGridProperties(g, { r: 0, c: 0, li: 0 }); window.clearHistory?.();
  }, { bg, radius });
  await openLineSec(page, bg ? '#grd-badge-radius' : '#grd-badge-hex');
  if (bg) await page.waitForFunction(() => !!document.getElementById('grd-badge-radius-slider'), null, { timeout: COND_MS });
}
// body 줄의 「줄 꾸미기」 절은 접혀서 열린다 — 사람처럼 머리를 눌러 편다(끔만)
// 켬(FAMILY.chart): 다리 chart.js:98 이 접기 머리를 걷고 줄 칸을 표준 줄로 옮김 → 칸 id 로 바로 그 칸이 보이는 탭(찾는 자리만 · 결과 R17H 92cf79f1 본 뒤 고침)
async function openLineSec(page, probe = '#grd-badge-radius') {
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: COND_MS });
  if (await page.evaluate(() => !!window.dstdApply.FAMILY?.chart)) { await showAny(page, probe); return; }
  await page.waitForFunction(() => !!document.getElementById('grd-line-body'), null, { timeout: COND_MS });
  await showAny(page, '#grd-line-toggle');
  if (await page.locator('#grd-line-body').isHidden()) await page.locator('#grd-line-toggle').click();
  await expect(page.locator('#grd-line-body')).toBeVisible();
}
/* 켬 짝 판 = 블럭 29·37·55 × all-on·only-chart(지디 판 ②) — FAMILY overlay(앱 파일 손 0) · 장면 = add*Block(_c7-scene 추가식) 뒤 그 블럭 칸을 이 시험 줄로 갈음
 *   37·55 에 같은 줄이 안 닿으면 [전제](칸 id 있음)가 빨로 드러난다 */
const ON_BLOCKS = [['29', 'addGridBlock()'], ['37', 'addInfographicBlock()'], ['55', 'addDuoBlock()']];
const ON_MODES = ['all-on', 'only-chart'];
const famOverlay = (mode) => { const fs = require('fs'), path = require('path');
  return new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m,
    (m) => m.replace(/(\w+)\s*:\s*(true|false)/g, (_, k) => `${k}: ${mode === 'all-on' || k === 'chart'}`))]]); };
async function setupOn(page, { add, mode, cols, li, probe }) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  await bootApp(page, { overlay: famOverlay(mode) });
  const fam = await page.evaluate(() => ({ ...(window.dstdApply?.FAMILY || {}) }));
  expect(Object.keys(fam).length, '[전제] FAMILY 읽힘').toBeGreaterThan(0);
  expect(Object.entries(fam).filter(([k, v]) => v !== (mode === 'all-on' || k === 'chart')).map(([k]) => k), `[전제] ${mode} 판`).toEqual([]);
  const got = await page.evaluate(({ add, cols, li }) => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove());
    window.deselectAll?.(); window.addSection(); const before = new Set(document.querySelectorAll('.grid-block'));
    (0, eval)(add);
    const g = [...document.querySelectorAll('#canvas .grid-block')].find((e) => !before.has(e)); if (!g) return { grid: false };
    g.id = 'gG'; g.dataset.cols = JSON.stringify(cols); if (g.dataset.rows) g.dataset.rows = JSON.stringify([{ height: 'auto' }]);
    window.renderGridBlock(g); window.deselectAll?.(); window.selectBlock(g); window.showGridProperties(g, { r: 0, c: 0, li }); window.clearHistory?.();
    return { grid: true };
  }, { add, cols, li });
  expect(got, `[전제] ${add} 가 grid-block 을 만듦`).toEqual({ grid: true });
  await expect.poll(() => page.evaluate((p) => !!document.querySelector(p), probe), { timeout: COND_MS, message: `[전제] ${add} · ${mode} 패널에 ${probe}(같은 줄 닿음)` }).toBe(true);
  await showAny(page, probe);
}
const st = (page) => page.evaluate(() => ({
  slider: document.getElementById('grd-badge-radius-slider')?.value, number: document.getElementById('grd-badge-radius')?.value,
  radius: JSON.parse(document.getElementById('gG').dataset.cols)[0].lines[0].radius ?? null,
  css: document.querySelector('#gG .grd-badge')?.style.borderRadius ?? null,
}));

test('R1 구분선 줄과 같은 꼴 · 빈 칸 = 슬라이더 끝 · 끝 ≥ 기본 알약 높이의 반', async ({ page }) => {
  await setup(page, { off: true });   /* 꼴 = all-off 판에서 그대로(기대 손 0) */
  expect(await page.evaluate(() => !!window.dstdApply?.FAMILY?.chart), '[전제] all-off 판').toBe(false);
  const shape = await page.evaluate(() => [...document.getElementById('grd-badge-radius').closest('.prop-row').children].map(e => e.tagName + '.' + e.className + (e.type ? ':' + e.type : '')));
  expect(shape).toEqual(['SPAN.prop-label', 'INPUT.prop-slider:range', 'INPUT.prop-number:number']);
  const sl = await page.evaluate(() => { const s = document.getElementById('grd-badge-radius-slider'); return { min: s.min, max: s.max, step: s.step }; });
  expect(sl).toEqual({ min: '0', max: '40', step: '1' });
  expect(await st(page)).toEqual({ slider: '40', number: '', radius: null, css: '999px' });
  const h = await page.evaluate(() => document.querySelector('#gG .grd-badge').offsetHeight);
  console.log(`[measure] default body pill height = ${h}px · half = ${h / 2}px`);
  expect(Number(sl.max), '슬라이더 끝이 기본 알약 높이의 반보다 짧으면 끝에서도 완전 둥근 모양이 안 나온다').toBeGreaterThanOrEqual(h / 2);
});

/* R1 켬 짝(결과 R17H·GLFB4 본 뒤 · 켬 기대 갈음 · 근거 = 카탈로그 29 표준 줄 + 대성 산 화면 ③: 켬 다리 chart.js:75 가 슬라이더·숫자를 첫 칸 하나에
 *   같이 꽂아 막대가 손잡이만 남음 · 고침 = 숫자를 둘째 칸) — 늘 돎(빈 통과 0): 슬라이더·숫자 둘 다 보이고 «다른 .slot» · 막대 ≥ 제 .slot × 0.8(f8 꼴 · 날 40 걷음) · 블럭 29·37·55 × all-on·only-chart · 범위·빈 칸 값은 R1 과 같음 */
for (const [blk, add] of ON_BLOCKS) for (const mode of ON_MODES) test(`R1 켬 짝 ${blk} · ${mode} — 슬라이더·숫자 둘 다 보이고 다른 .slot · 막대 ≥ 제 .slot × 0.8 · 빈 칸 = 슬라이더 끝 · 끝 ≥ 기본 알약 높이의 반`, async ({ page }) => {
  await setupOn(page, { add, mode, cols: [{ width: 1, lines: [{ type: 'body', text: 'Pill', bg: BG }, { type: 'body', text: 'A' }] }, { width: 1, lines: [{ type: 'body', text: 'B' }] }], li: 0, probe: '#grd-badge-radius-slider' });
  const g = await page.evaluate(() => { const s = document.getElementById('grd-badge-radius-slider'), n = document.getElementById('grd-badge-radius');
    const vis = (e) => !!e && e.getClientRects().length > 0;
    const ss = s?.closest('.slot'), ns = n?.closest('.slot');
    return { slider: vis(s), number: vis(n), slots: !!ss && !!ns, sameSlot: !!ss && ss === ns, barOk: !!s && !!ss && s.offsetWidth >= ss.offsetWidth * 0.8 }; });
  /* 막대 ≥ 제 .slot offsetWidth × 0.8(f8 꼴 · 레이아웃 px = Z3) — 한 칸에 둘이면 막대가 손잡이만(대성 ③ 12px) */
  expect(g, '★켬 슬라이더·숫자 둘 다 보이고 서로 다른 .slot · 막대 ≥ 제 .slot × 0.8(대성 ③ · 막대 손잡이만)').toEqual({ slider: true, number: true, slots: true, sameSlot: false, barOk: true });
  const sl = await page.evaluate(() => { const s = document.getElementById('grd-badge-radius-slider'); return { min: s.min, max: s.max, step: s.step }; });
  expect(sl).toEqual({ min: '0', max: '40', step: '1' });
  expect(await st(page)).toEqual({ slider: '40', number: '', radius: null, css: '999px' });
  const h = await page.evaluate(() => document.querySelector('#gG .grd-badge').offsetHeight);
  expect(Number(sl.max), '슬라이더 끝이 기본 알약 높이의 반보다 짧으면 끝에서도 완전 둥근 모양이 안 나온다').toBeGreaterThanOrEqual(h / 2);
});

test('R2 끌면 숫자·모델·캔버스가 따라온다 · ⌘Z 한 번 = 끌기 전', async ({ page }) => {
  await setup(page);
  const r = await waitStableRect(page, '#grd-badge-radius-slider');
  await page.mouse.move(r.left + r.width - 2, r.cy); await page.mouse.down();
  await page.mouse.move(r.left + r.width * 0.6, r.cy, { steps: 4 });
  await page.mouse.move(r.left + r.width * 0.3, r.cy, { steps: 4 });
  await page.mouse.up();
  const s = await st(page);
  expect(Number(s.slider)).toBeGreaterThan(2); expect(Number(s.slider)).toBeLessThan(30);
  expect(s.number).toBe(s.slider); expect(s.radius).toBe(Number(s.slider)); expect(s.css).toBe(`${s.slider}px`);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => (await st(page)).css).toBe('999px');
  expect((await st(page)).radius, '⌘Z 한 번에 끌기 전체가 풀린다').toBeNull();
});

test('R3 999 를 치면 그대로 · 슬라이더는 끝', async ({ page }) => {
  await setup(page);
  await page.locator('#grd-badge-radius').fill('999');
  await page.locator('#grd-badge-radius').press('Enter');
  expect(await st(page)).toEqual({ slider: '40', number: '999', radius: 999, css: '999px' });
  await page.locator('#grd-badge-radius').fill('12');
  await page.locator('#grd-badge-radius').press('Enter');
  expect(await st(page)).toEqual({ slider: '12', number: '12', radius: 12, css: '12px' });
});

test('R4 빈 칸 확정 = 미설정(완전 둥근) · 슬라이더 끝', async ({ page }) => {
  await setup(page, { radius: 10 });
  expect(await st(page)).toEqual({ slider: '10', number: '10', radius: 10, css: '10px' });
  await page.locator('#grd-badge-radius').fill('');
  await page.locator('#grd-badge-radius').press('Enter');
  await page.locator('#grd-badge-radius').blur();
  await expect.poll(() => st(page)).toEqual({ slider: '40', number: '', radius: null, css: '999px' });
});

test('R5 저장 → 다시 열기 유지', async ({ page }) => {
  await setup(page);
  await page.locator('#grd-badge-radius').fill('7');
  await page.locator('#grd-badge-radius').press('Enter');
  const snap = await page.evaluate(() => window.serializeProject());
  await bootApp(page);
  await page.evaluate((d) => { document.getElementById('canvas').innerHTML = ''; window.applyProjectData(JSON.parse(d)); }, snap);
  await page.evaluate(() => { const g = document.getElementById('gG'); window.selectBlock(g); window.showGridProperties(g, { r: 0, c: 0, li: 0 }); });
  await openLineSec(page);
  await page.waitForFunction(() => !!document.getElementById('grd-badge-radius-slider'), null, { timeout: COND_MS });
  expect(await st(page)).toEqual({ slider: '7', number: '7', radius: 7, css: '7px' });
});

test('R6 PNG 내보내기 클론의 border-radius = 캔버스', async ({ page }) => {
  await setup(page, { radius: 9 });
  await page.evaluate(() => window.deselectAll?.());
  const got = await page.evaluate(async () => {
    const canvas = getComputedStyle(document.querySelector('#gG .grd-badge')).borderTopLeftRadius;
    const ex = await import('/js/io/export-image.js');
    const clone = await ex.prepareCloneForCapture(document.getElementById('gS'), 860, true);
    ex.renderComponentsInClone(clone);
    clone.id = '__clone'; Object.assign(clone.style, { position: 'fixed', top: '0px', left: '0px' });
    const b = clone.querySelector('.grd-badge');
    const out = { canvas, clone: b && getComputedStyle(b).borderTopLeftRadius };
    clone.remove();
    return out;
  });
  expect(got).toEqual({ canvas: '9px', clone: '9px' });
});

test('R7 배경 없으면 알약 둥글기 줄이 없다', async ({ page }) => {
  await setup(page, { bg: null });
  await page.waitForFunction(() => !!document.getElementById('grd-badge-hex'), null, { timeout: COND_MS });
  expect(await page.evaluate(() => [!!document.getElementById('grd-badge-radius-slider'), !!document.getElementById('grd-badge-radius')])).toEqual([false, false]);
});

/* R8 — 수지 d54d1d177(bindSlider number change 에서 clamp 값을 칸에 다시 씀)과 만나도 빈 칸이 0 으로 굳지 않는다 */
test('R8 빈 칸 확정 → 칸은 빈 채 · 모델 미설정 · 다음 끌기 ⌘Z 뒤에도 0 으로 안 굳는다', async ({ page }) => {
  await setup(page, { radius: 10 });
  await page.locator('#grd-badge-radius').fill('');
  await page.locator('#grd-badge-radius').press('Enter');
  await page.locator('#grd-badge-radius').blur();
  await expect.poll(() => st(page)).toEqual({ slider: '40', number: '', radius: null, css: '999px' });
  const r = await waitStableRect(page, '#grd-badge-radius-slider');
  await page.mouse.move(r.left + r.width - 2, r.cy); await page.mouse.down();
  await page.mouse.move(r.left + r.width * 0.3, r.cy, { steps: 6 });
  await page.mouse.up();
  expect((await st(page)).radius).toBeGreaterThan(0);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => (await st(page)).css).toBe('999px');
  expect((await st(page)).radius, '⌘Z 뒤 모델은 미설정(0 아님)').toBeNull();
  // 패널을 다시 그려도 칸은 비어 있다(0 아님)
  await page.evaluate(() => { const g = document.getElementById('gG'); window.showGridProperties(g, { r: 0, c: 0, li: 0 }); });
  await openLineSec(page);
  await expect.poll(() => st(page)).toEqual({ slider: '40', number: '', radius: null, css: '999px' });
});
