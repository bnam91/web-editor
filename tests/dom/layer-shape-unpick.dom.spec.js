/* layer-shape-unpick.dom.spec.js — 0.9.14 295 다시(미카사 31판 ◑ 2·3 · 곁 8 · 지디 261130)
 * ① 도형을 빼면(레이어 ⌘ · 레이어 ⇧ 줄이기 · 캔버스 ⌘) 그 래퍼(frame-block)도 풀린다 — 옛: 래퍼 .selected 가 남아 Delete 가 뺀 도형까지 지웠다(옛 판 ⌘ 빼기도 같음).
 * ② 레이어 ⇧ 기준 = 마지막 홑 고름(캔버스 클릭도 · Figma). 옛: 캔버스 클릭은 기준을 안 바꿨다.
 * 장면: 섹션 sA 에 도형 S1 · S2 · S3(섹션 직속 · 각자 래퍼)
 * U1 [양성] 레이어 S1 → ⌘S2 → ⌘S3 → ⌘S3 = S3 래퍼 풀림 · Delete = S3 만 남음 · U2 [양성] 레이어 S1 → ⇧S3 → ⇧S2 = S3 래퍼 풀림 · Delete = S3 만 남음
 * U3 [양성] 캔버스 S1 → ⌘S2 → ⌘S2 = S2 래퍼 풀림 · Delete = S2·S3 남음 · U4 [양성] 캔버스 S1 → 레이어 ⇧S3 = S1·S2·S3
 * U5 [양성] 레이어 S3 홑 → 캔버스 S1 → 레이어 ⇧S2 = S1·S2(기준 = 캔버스 S1) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const IDS = ['S1', 'S2', 'S3'];

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); sec.id = 'sA'; window.applyZoom?.(50);
    for (const id of ['S1', 'S2', 'S3']) { window.deselectAll(); window.selectSection(sec); const b = new Set(sec.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle'); const x = [...sec.querySelectorAll('.shape-block')].find((q) => !b.has(q)); x.id = id; x.parentElement.id = 'w' + id; }
    window.deselectAll(); window._activeFrame = null; window._selAnchor = null; window.clearHistory?.(); window.buildLayerPanel();
  });
  await waitZoomSettled(page, 50);
  return errs;
}
const st = (page) => page.evaluate((ids) => ({
  shapes: ids.filter((i) => document.getElementById(i)?.classList.contains('selected')),
  wraps: ids.filter((i) => document.getElementById('w' + i)?.classList.contains('selected')),
  alive: ids.filter((i) => document.getElementById(i)),
}), IDS);
async function row(page, id, mod) {
  const b = await page.evaluate((id) => { const w = document.getElementById('w' + id); const r = [...document.querySelectorAll('#layer-panel-body *')].find((x) => x._dragTarget === w && x.getAttribute('draggable') === 'true'); if (!r) return null; r.scrollIntoView({ block: 'center' }); const q = r.getBoundingClientRect(); return [q.left + 30, q.top + Math.min(10, q.height / 2)]; }, id);
  expect(b, `레이어 줄 ${id}`).not.toBe(null);
  if (mod) await page.keyboard.down(mod); await page.mouse.click(b[0], b[1]); if (mod) await page.keyboard.up(mod); await raf(page);
}
async function cv(page, id, mod) {
  const b = await page.evaluate((id) => { const el = document.getElementById(id); el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
  if (mod) await page.keyboard.down(mod); await page.mouse.click(b[0], b[1]); if (mod) await page.keyboard.up(mod); await raf(page);
}
async function del(page) { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Delete'); await raf(page); }

test('U1 [양성] 레이어 ⌘ 빼기 = 래퍼도 풀림 · Delete = 뺀 S3 남음', async ({ page }) => {
  const errs = await scene(page);
  await row(page, 'S1'); await row(page, 'S2', 'Meta'); await row(page, 'S3', 'Meta');
  expect((await st(page)).shapes, '[전제] 셋 골림').toEqual(IDS);
  await row(page, 'S3', 'Meta');
  const s = await st(page);
  expect(s.shapes).toEqual(['S1', 'S2']);
  expect(s.wraps, '★S3 래퍼 안 남음').not.toContain('S3');
  await del(page);
  expect((await st(page)).alive, '★Delete = 고른 둘만 지움').toEqual(['S3']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('U2 [양성] 레이어 ⇧ 줄이기 = 래퍼도 풀림 · Delete = S3 남음', async ({ page }) => {
  const errs = await scene(page);
  await row(page, 'S1'); await row(page, 'S3', 'Shift');
  expect((await st(page)).shapes, '[전제] 범위 셋').toEqual(IDS);
  await row(page, 'S2', 'Shift');
  const s = await st(page);
  expect(s.shapes).toEqual(['S1', 'S2']);
  expect(s.wraps, '★S3 래퍼 안 남음').not.toContain('S3');
  await del(page);
  expect((await st(page)).alive, '★Delete = S1·S2 만').toEqual(['S3']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('U3 [양성] 캔버스 ⌘ 빼기 = 래퍼도 풀림 · Delete = S2·S3 남음', async ({ page }) => {
  const errs = await scene(page);
  await cv(page, 'S1'); await cv(page, 'S2', 'Meta');
  expect((await st(page)).shapes, '[전제] 둘 골림').toEqual(['S1', 'S2']);
  await cv(page, 'S2', 'Meta');
  const s = await st(page);
  expect(s.shapes).toEqual(['S1']);
  expect(s.wraps, '★S2 래퍼 안 남음').not.toContain('S2');
  await del(page);
  expect((await st(page)).alive, '★Delete = S1 만').toEqual(['S2', 'S3']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('U4 [양성] 캔버스 S1 클릭 → 레이어 ⇧S3 = S1~S3 범위', async ({ page }) => {
  const errs = await scene(page);
  await cv(page, 'S1');
  expect((await st(page)).shapes, '[전제] 캔버스 S1').toEqual(['S1']);
  await row(page, 'S3', 'Shift');
  expect((await st(page)).shapes, '★기준 = 캔버스로 고른 S1').toEqual(IDS);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('U5 [양성] 레이어 S3 홑 → 캔버스 S1 → 레이어 ⇧S2 = S1·S2', async ({ page }) => {
  const errs = await scene(page);
  await row(page, 'S3'); await cv(page, 'S1');
  expect((await st(page)).shapes, '[전제] 캔버스 S1 만').toEqual(['S1']);
  await row(page, 'S2', 'Shift');
  expect((await st(page)).shapes, '★기준 = 마지막 고름(캔버스 S1) · 옛 레이어 S3 아님').toEqual(['S1', 'S2']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
