/* rp-403-star-labels-en-f4.dom.spec.js — 범위 #403(0.9.15 작음 · 미카사3 259en 곁 «별 패널 Offset 절 위 «개수» 라벨 한글» · 시험 손 f4 · 고칠 손 f9 · 바탕 train 613e8c172 · 앱 0).
 * 낱말 = LABEL-DISAMBIG:173 shape-star-count-num «Star count» · :170 shape-star-num «Points»(같이 보이는지 대조).
 *   R1 [빨] 별 «개수» 줄(#shape-star-count-num) 보이는 라벨 = «Star count»
 *   R2 [빨] 별 줄 라벨 넷 = Points(:219 꼭짓점) · Ratio(:224 통통함) · Point radius(:226 둥글기 · 라벨 title «Point radius (%)») · Star count(:227 개수) — 탑 넓힘 261219(지디 판 기다림 · 다르면 좁힘)
 *   R3 [빨] 별 패널 Design·Component 탭 보이는 라벨(.prop-label · .prop-field-label) 한글 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const HAN = /[\u3131-\u318E\uAC00-\uD7A3]/;
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const b0 = new Set(c.querySelectorAll('.shape-block')); window.addShapeBlock('star'); const s = [...c.querySelectorAll('.shape-block')].find((e) => !b0.has(e)); s.id = 'sS'; window.deselectAll(); s.scrollIntoView({ block: 'center', behavior: 'instant' }); });
  await f2(page);
  for (let i = 0; i < 3 && !(await page.evaluate(() => !!document.querySelector('#panel-right #shape-star-num'))); i++) {
    const p = await page.evaluate(() => { const r = document.getElementById('sS').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await page.mouse.click(p[0], p[1]); await f2(page);
  }
  expect(await page.evaluate(() => !!document.querySelector('#panel-right #shape-star-num')), '[전제] 별 고름(진짜 클릭) → 별 칸 있음').toBe(true);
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
