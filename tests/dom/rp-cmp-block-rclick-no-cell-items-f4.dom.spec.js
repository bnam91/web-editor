/* rp-cmp-block-rclick-no-cell-items-f4.dom.spec.js — #425(지디 · 미카사3 199chk · 바탕 train 8eae5b842 · 고칠 손 s0fill)
 *   ★기대 바뀜(#425 지디 (가) 261220 · 옛 R «블럭 통째 = 칸 줄 0» → 칸 위 우클릭 = 그 칸 고름)
 *   R1 비교표(43) «블럭 통째» 고른 채(한 번 누름 · 칸 고름 0) 칸 위 진짜 우클릭 → 그 칸 골라짐(모델 cmpGetSelCells · 칸 표식 · 패널 칸) + 칸 메뉴
 *      글 칸 = «Add image» · 그림 칸 = «Make text cell»·«Replace image»·«Remove image»
 *   R2 칸 밖(블럭 테두리 안쪽 모서리) 진짜 우클릭 → 메뉴 뜸 · 칸 줄(bcm-cmp-*) 0(블럭 메뉴)
 *   K  [대조] 칸을 고른 뒤(두 번 누름) 그 칸 안 우클릭 → 고름 무변 + 칸 메뉴 보임
 *   ⛔앱 손 0 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const IDS = ['bcm-cmp-img', 'bcm-cmp-text', 'bcm-cmp-img-replace', 'bcm-cmp-img-del'];
const raf = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (png) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addComparisonBlock({}); const el = [...sec.querySelectorAll('.comparison-block')].pop(); el.id = 'C43';
    window.updateComparisonBlock(el.id, { cols: [{ title: 'A', rows: [{ type: 'text', text: 'a0' }, { type: 'image', imgSrc: png, text: '' }] }, { title: 'B', rows: [{ type: 'text', text: 'b0' }, { type: 'text', text: 'b1' }] }] });
    el.scrollIntoView({ block: 'center' }); window.deselectAll();
  }, PNG);
  return errs;
}
const cellSel = (r) => `#C43 .cmp-row[data-col-idx="0"][data-row-idx="${r}"]`;
async function menuAt(page, r) {
  const b = await page.locator(cellSel(r)).boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2, { button: 'right' });
  return page.evaluate((ids) => { const m = document.getElementById('block-context-menu');
    const vis = ids.filter((id) => { const e = document.getElementById(id); return e && getComputedStyle(e).display !== 'none'; }).map((id) => document.getElementById(id).textContent.replace(/\s+/g, ' ').trim());
    const r = { open: !!m && getComputedStyle(m).display !== 'none', vis }; if (m) m.style.display = 'none'; return r; }, IDS);
}
const selState = (page) => page.evaluate(() => { const b = document.getElementById('C43');
  return { cells: (window.cmpGetSelCells?.(b) || []).map((x) => `${x.colIdx}:${x.rowIdx}`), marks: b.querySelectorAll('.ln-cell-selected, .cmp-cell-selected').length, panelCell: !!document.querySelector('#panel-right #cmp-cell-img-add, #panel-right #cmpc-text-color, #panel-right #cmp-cell-img-del') }; });
const WANT_ITEMS = { 0: ['Add image'], 1: ['Make text cell', 'Remove image', 'Replace image'] };
test('R1 #425 블럭 통째 고른 채 칸 위 우클릭 = 그 칸 고름 + 칸 메뉴(글 칸 · 그림 칸)', async ({ page }) => {
  const errs = await scene(page);
  const out = {};
  for (const r of [0, 1]) {
    await page.evaluate(() => window.deselectAll());
    await page.locator(cellSel(r)).click(); await raf(page);
    const st = await page.evaluate(() => ({ sel: document.getElementById('C43').classList.contains('selected'), cells: (window.cmpGetSelCells?.(document.getElementById('C43')) || []).length }));
    expect(st, `[전제] 행 ${r} 한 번 누름 = 블럭 통째(칸 고름 0)`).toEqual({ sel: true, cells: 0 });
    const m = await menuAt(page, r); await raf(page);
    out[r] = { menu: m, sel: await selState(page) };
  }
  console.log('[R1]', JSON.stringify(out));
  for (const r of [0, 1]) expect(out[r].menu.open, `[전제] 행 ${r} 메뉴 뜸`).toBe(true);
  expect({ 0: out[0].sel, 1: out[1].sel }, 'R1 ★칸 위 우클릭 = 그 칸 골라짐(모델 · 표식 · 패널 칸)').toEqual({ 0: { cells: ['0:0'], marks: 1, panelCell: true }, 1: { cells: ['0:1'], marks: 1, panelCell: true } });
  expect({ 0: out[0].menu.vis, 1: [...out[1].menu.vis].sort() }, 'R1 ★칸 메뉴 보임').toEqual(WANT_ITEMS);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('R2 #425 칸 밖(블럭 모서리) 우클릭 = 칸 줄 0', async ({ page }) => {
  const errs = await scene(page);
  await page.locator(cellSel(0)).click(); await raf(page);
  const b = await page.locator('#C43').boundingBox(); const p = { x: b.x + 3, y: b.y + 3 };
  expect(await page.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y); return !!e?.closest('#C43') && !e.closest('.cmp-row'); }, p), '[전제] 누를 점 = 비교표 안 · 칸 밖').toBe(true);
  await page.mouse.click(p.x, p.y, { button: 'right' });
  const m = await page.evaluate((ids) => { const mm = document.getElementById('block-context-menu');
    const vis = ids.filter((id) => { const e = document.getElementById(id); return e && getComputedStyle(e).display !== 'none'; });
    const r = { open: !!mm && getComputedStyle(mm).display !== 'none', vis }; if (mm) mm.style.display = 'none'; return r; }, IDS);
  console.log('[R2]', JSON.stringify(m));
  expect(m.open, '[전제] 블럭 메뉴 뜸').toBe(true);
  expect(m.vis, 'R2 ★칸 밖 우클릭 = 칸 줄 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('K [대조] 칸 고른 뒤 그 칸 안 우클릭 = 고름 무변 + 칸 줄 보임', async ({ page }) => {
  const errs = await scene(page);
  const out = {};
  for (const r of [0, 1]) {
    await page.evaluate(() => window.deselectAll());
    await page.locator(cellSel(r)).click(); await raf(page);
    await page.locator(cellSel(r)).click(); await raf(page);
    await page.waitForFunction(() => (window.cmpGetSelCells?.(document.getElementById('C43')) || []).length > 0, null, { timeout: 3000 });
    const before = await selState(page);
    out[r] = await menuAt(page, r); await raf(page);
    expect(await selState(page), `K 행 ${r} 고른 칸 안 우클릭 = 고름 무변`).toEqual(before);
  }
  console.log('[K]', JSON.stringify(out));
  expect(out[0].vis, 'K 글 칸 = Add image').toEqual(['Add image']);
  expect(out[1].vis.sort(), 'K 그림 칸 = Make text cell · Replace image · Remove image').toEqual(['Make text cell', 'Remove image', 'Replace image']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
