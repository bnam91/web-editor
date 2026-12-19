/* rp-403-star-labels-en-f4.dom.spec.js — 범위 #403(0.9.15 작음 · 미카사3 259en 곁 «별 패널 Offset 절 위 «개수» 라벨 한글» · 시험 손 f4 · 고칠 손 f9 · 바탕 train 613e8c172 · 앱 0).
 * 낱말 = LABEL-DISAMBIG:173 shape-star-count-num «Star count» · :170 shape-star-num «Points»(같이 보이는지 대조).
 *   R1 [빨] 별 «개수» 줄(#shape-star-count-num) 보이는 라벨 = «Star count»
 *   R2 [빨] 별 줄 라벨 넷 = Points(:219 꼭짓점) · Ratio(:224 통통함) · Point radius(:226 둥글기 · 라벨 title «Point radius (%)») · Star count(:227 개수) — 탑 넓힘 261219(지디 판 기다림 · 다르면 좁힘)
 *   R3 [빨] 별 패널 Design·Component 탭 보이는 라벨(.prop-label · .prop-field-label) 한글 0
 * 덧(탑 확정 261219 · 지디 넓힘 둘째 · f9 목록): ① 원 «개수» → Count ② 별 체크 «별점» → Rating ③ 원 색 줄 «N번 원» → Circle N ④ «채운 별» → Filled star ⑤ «빈 별» → Empty star ⑥ «N번 별» → Star N
 *   ⑦~⑨ 가림막(지디 낱말): 체크 «블러로 가리기» → Obscure · «방식» → Style(단추 Blur / Pixelate) · «강도» → Strength
 *   R4 [빨] ①·③ 원 · R5 [빨] ②·④·⑤ 별점 · R6 [빨] ⑥ 고른 별(enterStarMode 문 = 장면만 · 들어가는 길은 이 줄 밖) · R7 [빨] ⑦~⑨ 사각 가림막 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const HAN = /[\u3131-\u318E\uAC00-\uD7A3]/;
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
async function scene(page, type = 'star') {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (type) => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const b0 = new Set(c.querySelectorAll('.shape-block')); window.addShapeBlock(type); const s = [...c.querySelectorAll('.shape-block')].find((e) => !b0.has(e)); s.id = 'sS'; window.deselectAll(); s.scrollIntoView({ block: 'center', behavior: 'instant' }); }, type);
  await f2(page);
  for (let i = 0; i < 3 && !(await page.evaluate(() => !!document.querySelector('#panel-right #shape-w-num'))); i++) {
    const p = await page.evaluate(() => { const r = document.getElementById('sS').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await page.mouse.click(p[0], p[1]); await f2(page);
  }
  expect(await page.evaluate(() => !!document.querySelector('#panel-right #shape-w-num')), `[전제] ${type} 고름(진짜 클릭) → 도형 패널(#shape-w-num)`).toBe(true);
  return errs;
}
const rowLabel = (page, id) => page.evaluate((id) => { const i = document.getElementById(id); const l = i && i.closest('.prop-row')?.querySelector(':scope > .prop-label'); return l ? l.textContent.trim() : null; }, id);
const showRow = async (page, id) => { for (const k of ['component', 'design']) { if (await page.evaluate((id) => !!document.getElementById(id)?.getClientRects().length, id)) return; await rpTab(page, k); await f2(page); } };
const hanLabels = (page) => page.evaluate((src) => { const re = new RegExp(src); return [...document.querySelectorAll('#panel-right .prop-label, #panel-right .prop-field-label')].filter((e) => e.getClientRects().length && re.test(e.textContent)).map((e) => e.textContent.trim()); }, HAN.source);

test('R1 [빨] 별 «개수» 줄 라벨 = Star count', async ({ page }) => {
  const errs = await scene(page); await showRow(page, 'shape-star-count-num');
  expect(await rowLabel(page, 'shape-star-count-num')).toBe('Star count');
  expect(errs).toEqual([]);
});
test('R2 [빨] 별 줄 라벨 넷 = Points · Ratio · Point radius(title «Point radius (%)») · Star count', async ({ page }) => {
  const errs = await scene(page);
  const got = {};
  for (const id of ['shape-star-num', 'shape-star-inner-num', 'shape-star-round-num', 'shape-star-count-num']) { await showRow(page, id); got[id] = await rowLabel(page, id); }
  await showRow(page, 'shape-star-round-num');
  got.roundTitle = await page.evaluate(() => document.getElementById('shape-star-round-num')?.closest('.prop-row')?.querySelector(':scope > .prop-label')?.getAttribute('title') ?? null);
  expect(got, '#403 별 라벨(LABEL-DISAMBIG 지디 261212 · 골든 pos-shape 낱말)').toEqual({ 'shape-star-num': 'Points', 'shape-star-inner-num': 'Ratio', 'shape-star-round-num': 'Point radius', 'shape-star-count-num': 'Star count', roundTitle: 'Point radius (%)' });
  const aria = await page.evaluate((src) => { const re = new RegExp(src); const o = {};
    for (const id of ['shape-star-num', 'shape-star-inner-num', 'shape-star-round-num', 'shape-star-count-num']) { const i = document.getElementById(id), sc = document.getElementById(id + '-scrub');
      o[id] = [i?.getAttribute('aria-label'), i?.getAttribute('title'), sc?.getAttribute('title')].filter((x) => x && re.test(x)); }
    return o; }, HAN.source);
  expect(aria, '#403 별 칸 aria-label·title·끌개 title 한글 0(지디 «title·aria 영어»)').toEqual({ 'shape-star-num': [], 'shape-star-inner-num': [], 'shape-star-round-num': [], 'shape-star-count-num': [] });
  expect(errs).toEqual([]);
});
test('R3 [빨] 별 패널 두 탭 보이는 라벨 한글 0', async ({ page }) => {
  const errs = await scene(page);
  const out = {};
  for (const k of ['design', 'component']) { await rpTab(page, k); await f2(page); out[k] = await hanLabels(page); }
  expect(out, '#403 별 패널 보이는 라벨 한글').toEqual({ design: [], component: [] });
  expect(errs).toEqual([]);
});

const lab = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); if (!e) return null; if (e.matches('input[type=checkbox]')) return e.closest('label')?.querySelector('.ui-check-label')?.textContent.trim() ?? null;
  if (e.matches('.prop-label')) return e.textContent.trim(); return e.closest('.prop-row, .prop-color-row')?.querySelector(':scope > .prop-label')?.textContent.trim() ?? null; }, id);
test('R4 [빨] 원 Count · 색 줄 Circle N', async ({ page }) => {
  const errs = await scene(page, 'ellipse'); await showRow(page, 'shape-ellipse-count-num');
  const count = await lab(page, 'shape-ellipse-count-num');
  const f = page.locator('#panel-right #shape-ellipse-count-num'); await f.fill('2'); await f.press('Tab'); await f2(page);
  for (const k of ['design', 'component']) { if (await page.evaluate(() => !!document.getElementById('shape-ellipse-c1-row'))) break; await rpTab(page, k); await f2(page); }
  expect(await page.evaluate(() => !!document.getElementById('shape-ellipse-c1-row')), '[전제] 원 개수 2 → 색 줄 둘').toBe(true);
  const rows = await page.evaluate(() => [0, 1].map((i) => document.querySelector(`#shape-ellipse-c${i}-row > .prop-label`)?.textContent.trim() ?? null));
  expect({ count, rows }).toEqual({ count: 'Count', rows: ['Circle 1', 'Circle 2'] });
  expect(errs).toEqual([]);
});
test('R5 [빨] 별점 체크 Rating · 켜면 Filled star · Empty star', async ({ page }) => {
  const errs = await scene(page, 'star'); await showRow(page, 'shape-star-rating-toggle');
  const rating = await lab(page, 'shape-star-rating-toggle');
  await page.locator('#panel-right label:has(#shape-star-rating-toggle)').click(); await f2(page);
  for (const k of ['design', 'component']) { if (await page.evaluate(() => !!document.getElementById('shape-star-fill-on-label'))) break; await rpTab(page, k); await f2(page); }
  expect(await page.evaluate(() => !!document.getElementById('shape-star-fill-on-label')), '[전제] 별점 켬 → 두 색 줄').toBe(true);
  expect({ rating, on: await lab(page, 'shape-star-fill-on-label'), off: await lab(page, 'shape-star-fill-off-label') }).toEqual({ rating: 'Rating', on: 'Filled star', off: 'Empty star' });
  expect(errs).toEqual([]);
});
test('R6 [빨] 고른 별 줄 Star N', async ({ page }) => {
  const errs = await scene(page, 'star'); await showRow(page, 'shape-star-count-num');
  const f = page.locator('#panel-right #shape-star-count-num'); await f.fill('2'); await f.press('Tab'); await f2(page);   // 고른 별 모드 = 별 개수 2 이상(starModeEligible · 1판 전제 빨)
  expect(await page.evaluate(() => window.enterStarMode(document.getElementById('sS'), 1)), '[전제] 별 개수 2 → 고른 별 모드 들어감').toBe(true); await f2(page);
  /* 2판: 탭 누름 = 별 밖 mousedown = 모드 나감(star-select onDown) → 탭 안 바꾸고 DOM 에서 바로 읽음 */
  expect(await page.evaluate(() => !!document.getElementById('shape-star-one-label')), '[전제] 별 고름 모드 → 이 별 색 줄').toBe(true);
  expect(await lab(page, 'shape-star-one-label')).toBe('Star 2');
  expect(errs).toEqual([]);
});
test('R7 [빨] 사각 가림막 Obscure · Style(Blur / Pixelate) · Strength', async ({ page }) => {
  const errs = await scene(page, 'rectangle'); await showRow(page, 'shape-redact-toggle');
  const obscure = await lab(page, 'shape-redact-toggle');
  await page.locator('#panel-right label:has(#shape-redact-toggle)').click(); await f2(page);
  for (const k of ['design', 'component']) { if (await page.evaluate(() => !!document.getElementById('shape-redact-mode-seg')?.getClientRects().length)) break; await rpTab(page, k); await f2(page); }
  expect(await page.evaluate(() => !!document.getElementById('shape-redact-mode-seg')?.getClientRects().length), '[전제] 가림막 켬 → 방식 줄 보임').toBe(true);
  const r = await page.evaluate(() => ({ style: document.getElementById('shape-redact-mode-seg').closest('.prop-row').querySelector(':scope > .prop-label')?.textContent.trim(),
    btns: [...document.querySelectorAll('#shape-redact-mode-seg [data-mode]')].map((b) => b.textContent.trim()),
    strength: document.getElementById('shape-redact-blur-num')?.closest('.prop-row')?.querySelector(':scope > .prop-label')?.textContent.trim() ?? null }));
  expect({ obscure, ...r }).toEqual({ obscure: 'Obscure', style: 'Style', btns: ['Blur', 'Pixelate'], strength: 'Strength' });
  expect(errs).toEqual([]);
});
