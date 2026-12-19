/* rp-cmp-block-rclick-no-cell-items-f4.dom.spec.js — 새 줄(지디 · 대성 번호 곧 · 미카사3 199chk · 바탕 train 8eae5b842 · 고칠 손 s0fill)
 *   R  비교표(43) «블럭 통째» 고른 채(한 번 누름 · 칸 고름 0) 칸 자리 진짜 우클릭 → 칸 줄(bcm-cmp-img · -text · -img-replace · -img-del) 0
 *      글 칸 자리 · 그림 칸 자리 둘 다
 *   K  [대조] 칸을 고른 뒤(두 번 누름) 같은 자리 우클릭 → 글 칸 = «Add image» · 그림 칸 = «Make text cell»·«Replace image»·«Remove image» 보임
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
test('R 비교표 블럭 통째 고름 → 칸 자리 우클릭 = 칸 줄 0(글 칸 · 그림 칸)', async ({ page }) => {
  const errs = await scene(page);
  const out = {};
  for (const r of [0, 1]) {
    await page.evaluate(() => window.deselectAll());
    await page.locator(cellSel(r)).click(); await raf(page);
    const st = await page.evaluate(() => ({ sel: document.getElementById('C43').classList.contains('selected'), cells: (window.cmpGetSelCells?.(document.getElementById('C43')) || []).length }));
    expect(st, `[전제] 행 ${r} 한 번 누름 = 블럭 통째(칸 고름 0)`).toEqual({ sel: true, cells: 0 });
    out[r] = await menuAt(page, r);
  }
  console.log('[R]', JSON.stringify(out));
  for (const r of [0, 1]) expect(out[r].open, `[전제] 행 ${r} 메뉴 뜸`).toBe(true);
  expect({ text: out[0].vis, image: out[1].vis }, 'R ★블럭 통째 고름 = 칸 줄 0').toEqual({ text: [], image: [] });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('K [대조] 칸 고른 뒤 우클릭 = 칸 줄 보임', async ({ page }) => {
  const errs = await scene(page);
  const out = {};
  for (const r of [0, 1]) {
    await page.evaluate(() => window.deselectAll());
    await page.locator(cellSel(r)).click(); await raf(page);
    await page.locator(cellSel(r)).click(); await raf(page);
    await page.waitForFunction(() => (window.cmpGetSelCells?.(document.getElementById('C43')) || []).length > 0, null, { timeout: 3000 });
    out[r] = await menuAt(page, r);
  }
  console.log('[K]', JSON.stringify(out));
  expect(out[0].vis, 'K 글 칸 = Add image').toEqual(['Add image']);
  expect(out[1].vis.sort(), 'K 그림 칸 = Make text cell · Replace image · Remove image').toEqual(['Make text cell', 'Remove image', 'Replace image']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
