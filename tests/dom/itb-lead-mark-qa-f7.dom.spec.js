/* itb-lead-mark-qa-f7.dom.spec.js — #234 현빈 QA ①②③(지디 GO · 0.9.15 · lead-mark 가지) · 시험 = f7(고친 손과 같음 — 보기용 가지 · 탑 알림)
 *   Q1 ① Shape 머리표 = 아이콘 칸 빈 점선(편집 안내) 0 · 아이콘(양성대조) = 점선 그대로
 *   Q2 ② Shape 머리표 칸 진짜 더블클릭 = 아이콘 고르기 팝오버(#grd-ifg-iconpop) 안 뜸 · 아이콘 칸 = 뜸(양성대조)
 *   Q3 ③ 칩 «Bar» = 가로 좁은 직사각형(leadShape bar · rect 폭 < 높이)
 *   ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const bytes = (page) => page.evaluate(() => document.getElementById('iL').outerHTML.replace(/\sclass="[^"]*"/g, ''));
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const icon0 = await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addIconTextBlock(); const b = [...c.querySelectorAll('.icon-text-block')].pop(); b.id = 'iL'; window.deselectAll(); b.scrollIntoView({ block: 'center' }); return b.querySelector('.itb-icon').innerHTML; });
  await f2(page);
  const b0 = await bytes(page);
  const p = await page.evaluate(() => { const r = document.getElementById('iL').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(p[0], p[1]); await f2(page);
  return { errs, icon0, b0 };
}
const btn = (page, name) => page.evaluate((name) => { const b = [...document.querySelectorAll('#panel-right button, #panel-right [role="radio"]')].find((e) => e.getClientRects().length && e.textContent.trim().toLowerCase() === name.toLowerCase()); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, name);
async function press(page, name) {
  let at = await btn(page, name);
  for (const k of ['component', 'design']) { if (at) break; await rpTab(page, k); await f2(page); at = await btn(page, name); }
  if (!at) return false;
  await page.mouse.click(at[0], at[1]); await f2(page); return true;
}
const ds = (page) => page.evaluate(() => { const d = document.getElementById('iL').dataset; return { kind: d.leadKind ?? null, shape: d.leadShape ?? null, keys: Object.keys(d).filter((k) => k.startsWith('lead')), icon: document.querySelector('#iL .itb-icon')?.innerHTML ?? null }; });
const border = (page) => page.evaluate(() => getComputedStyle(document.querySelector('#iL .itb-icon')).borderTopStyle);
async function dblIcon(page) {
  const b = await page.locator('#iL .itb-icon').boundingBox();
  await page.mouse.dblclick(b.x + b.width / 2, b.y + b.height / 2); await f2(page); await f2(page);
  return page.evaluate(() => !!document.getElementById('grd-ifg-iconpop')?.getClientRects().length);
}
test('Q1 ① Shape 머리표 = 아이콘 칸 점선 0 (아이콘 = 점선)', async ({ page }) => {
  const { errs } = await scene(page);
  const icon = await border(page);
  expect(await press(page, 'Shape'), '[전제] Shape 칩').toBe(true);
  expect({ icon, shape: await border(page) }, '#234 ① 점선 잔상').toEqual({ icon: 'dashed', shape: 'none' });
  expect(errs).toEqual([]);
});
test('Q2 ② Shape 머리표 칸 더블클릭 = 아이콘 팝오버 0 (아이콘 칸 = 뜸)', async ({ page }) => {
  const { errs } = await scene(page);
  const iconPop = await dblIcon(page);
  await page.keyboard.press('Escape'); await page.evaluate(() => document.getElementById('grd-ifg-iconpop')?.remove());
  const { x, y } = await page.evaluate(() => { const r = document.getElementById('iL').getBoundingClientRect(); return { x: r.right - 8, y: r.top + r.height / 2 }; });
  await page.mouse.click(x, y); await f2(page);
  expect(await press(page, 'Shape'), '[전제] Shape 칩').toBe(true);
  expect({ iconPop, shapePop: await dblIcon(page) }, '#234 ② 도형 칸 더블클릭').toEqual({ iconPop: true, shapePop: false });
  expect(errs).toEqual([]);
});
test('Q3 ③ Bar 칩 = 가로 좁은 직사각형', async ({ page }) => {
  const { errs } = await scene(page);
  expect(await press(page, 'Shape'), '[전제] Shape 칩').toBe(true);
  const ok = await press(page, 'Bar');
  const r = await page.evaluate(() => { const e = document.querySelector('#iL .lead-mark rect'); return { shape: document.getElementById('iL').dataset.leadShape ?? null, narrow: !!e && +e.getAttribute('width') < +e.getAttribute('height') }; });
  expect({ chip: ok, ...r }, '#234 ③ Bar').toEqual({ chip: true, shape: 'bar', narrow: true });
  expect(errs).toEqual([]);
});
