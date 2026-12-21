/* rp-cmp-rclick-out-clears-cell-f4.dom.spec.js — #444 CMP-CELL-MARK-STAYS-AFTER-BLOCK-RCLICK-01 · 비교표 칸 고름 뒤 칸 밖 우클릭 = 칸 고름 풀림(지디 · 0.9.15 작음 · 곁 #425 · 바탕 train 9026ea90a · 고칠 손 f9 · 시험만)
 *   장면 = rp-cmp-block-rclick-no-cell-items-f4(#425) 그대로 · 한 번 누름(블럭 통째) → 칸 0:0 위 진짜 우클릭 = 칸 고름(#425)
 *   R1 [빨] 이어 칸 밖(블럭 안쪽 모서리) 진짜 우클릭 → 앞 칸 표식(.cmp-cell-selected) 0 · 모델 칸 고름 0 · 패널 칸 절(칸 그림·글자색 칸) 0 · 머리 = 블럭만 고른 머리
 *      ⓘ train 9026ea90a: 머리 글(.prop-block-label) 은 칸 고름 때도 «Comparison C43» 같음 = 머리 단언은 지킴 · 칸 꼴 차이는 panelCell 로 잼
 *   R2 [빨] 같은데 칸 밖 = 칼럼 머리띠(.cmp-hd) 우클릭
 *   [전제] 칸 우클릭 뒤 칸 표식 1 · 누를 점 = 비교표 안 · 칸(.cmp-row) 밖
 *   진짜 마우스 · ⛔앱 손 0 · 고정 대기 0 */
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
const { rpTab } = require('./_comp-tab.js');
const head = async (page) => { await rpTab(page, 'component'); await raf(page); return page.evaluate(() => document.querySelector('#panel-right .prop-block-label')?.innerText.replace(/\s+/g, ' ').trim() ?? null); };
const closeMenu = (page) => page.evaluate(() => { const m = document.getElementById('block-context-menu'); if (m) m.style.display = 'none'; });
async function run(page, outPoint) {
  const errs = await scene(page);
  await page.locator(cellSel(0)).click(); await raf(page);
  const ref = await head(page);
  const c = await page.locator(cellSel(0)).boundingBox();
  await page.mouse.click(c.x + c.width / 2, c.y + c.height / 2, { button: 'right' }); await raf(page); await closeMenu(page);
  const mid = await selState(page);
  expect(mid.marks, '[전제] 칸 우클릭 = 칸 표식 1(#425)').toBe(1);
  const p = await outPoint(page);
  expect(await page.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y); return !!e?.closest('#C43') && !e.closest('.cmp-row'); }, p), '[전제] 누를 점 = 비교표 안 · 칸 밖').toBe(true);
  await page.mouse.click(p.x, p.y, { button: 'right' }); await raf(page); await closeMenu(page);
  const after = await selState(page), hd = await head(page);
  return { errs, ref, mid, after, hd };
}
const corner = async (page) => { const b = await page.locator('#C43').boundingBox(); return { x: b.x + 3, y: b.y + 3 }; };
const band = async (page) => { const b = await page.locator('#C43 .cmp-hd').first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
for (const [name, pt] of [['R1 블럭 모서리', corner], ['R2 칼럼 머리띠', band]]) {
  test(`${name} — 칸 우클릭 뒤 칸 밖 우클릭 = 앞 칸 표식 0 · 칸 고름 0 · 머리 블럭 꼴`, async ({ page }) => {
    const r = await run(page, pt);
    console.log(`[${name.slice(0, 2)}]`, JSON.stringify(r));
    expect({ cells: r.after.cells, marks: r.after.marks, panelCell: r.after.panelCell }, `${name} ★칸 밖 우클릭 = 앞 칸 고름·표식·패널 칸 절 남음`).toEqual({ cells: [], marks: 0, panelCell: false });
    expect(r.hd, `${name} ★Component 머리 = 블럭 꼴(블럭만 고른 머리)`).toBe(r.ref);
    expect(r.errs, r.errs.join(' | ')).toEqual([]);
  });
}
