/* cmp-unify-m5-cellimg.dom.spec.js — M5 비교 칸 그림 = 그림 위 + 글 아래(ds/0914-cmp-unify · 261125).
 * 저장 = 이미 있는 row.type='image' + row.text(새 키 0) · 글이 있으면 칸 아래 띠(.cmp-img-txt)에 글 · 글이 없으면 옛 그림 그대로(띠·clip 0) ·
 * 띠 더블클릭 = 글 고치기(그림 무변) · 패널 Special «Cell» = 고른 칸 그림 넣기/빼기(우클릭 «이미지 칸으로/텍스트 칸으로»와 같은 길).
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/cmp-unify-m5-cellimg.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { setup, COLS, pickCell, clickCell, cols, cellSel } = require('./_cmpu-harness.js');
// QA 261125 M⑴ — 아래 글은 row.cap 1 인 칸만 그린다(키 없는 글 = 옛 문서 남은 글 · cmp-unify-m5-capkey) ⇒ E1·E2 는 «아래 글을 쓴» 칸 픽스처
const CAPPED = JSON.parse(JSON.stringify(COLS)); CAPPED[1].rows[0].cap = 1;
const { waitStableRect } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');

test('E1 글 있는 그림 칸 = 그림 위 + 글 아래 띠 · 글 없는 그림 칸 = 옛 그림(띠·clip 0)', async ({ page }) => {
  const errs = await setup(page, { cols: CAPPED });
  const g = await page.evaluate((s) => { const c = document.querySelector(s); const t = c.querySelector('.cmp-img-txt'); const cs = getComputedStyle(c);
    return { txt: t && t.textContent, bg: cs.backgroundImage.startsWith('url('), clip: cs.backgroundClip, tBelow: t ? t.getBoundingClientRect().top >= c.getBoundingClientRect().top + c.getBoundingClientRect().height / 2 : null }; }, cellSel(1, 0));
  expect(g).toEqual({ txt: 'b0', bg: true, clip: 'content-box', tBelow: true });
  await page.evaluate(() => { const b = document.getElementById(window.__bid); const cs = JSON.parse(b.dataset.cols); cs[1].rows[0].text = ''; b.dataset.cols = JSON.stringify(cs); window.renderComparison(b); });
  const e = await page.evaluate((s) => { const c = document.querySelector(s); return { n: c.querySelectorAll('.cmp-img-txt').length, style: c.getAttribute('style') }; }, cellSel(1, 0));
  expect(e.n, '글 없으면 띠 0').toBe(0);
  expect(e.style, '옛 그림 — clip·padding 0').not.toMatch(/background-clip|padding-bottom/);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('E2 띠 더블클릭 = 그림 아래 글 고치기 · 그림(imgSrc) 그대로', async ({ page }) => {
  const errs = await setup(page, { cols: CAPPED });
  await pickCell(page, 0, 0);
  const t = await waitStableRect(page, `${cellSel(1, 0)} .cmp-img-txt`);
  await page.mouse.dblclick(t.cx, t.cy);
  await page.waitForFunction(() => document.activeElement?.classList?.contains('cmp-img-txt'), null, { timeout: 3000 });
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('새 글');
  await page.evaluate(() => document.activeElement.blur());
  await expect.poll(async () => (await cols(page))[1].rows[0]).toMatchObject({ type: 'image', text: '새 글' });
  expect((await cols(page))[1].rows[0].imgSrc).toMatch(/^data:image/);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('E3 패널 Special «Cell» — 고른 글 칸 3개 그림 넣기(글 남음) · 그림 빼기(글 칸으로)', async ({ page }) => {
  const errs = await setup(page);
  await pickCell(page, 0, 1);
  await clickCell(page, 2, 1, ['Shift']);
  await page.waitForFunction(() => (window.cmpGetSelCells?.(document.getElementById(window.__bid)) || []).length === 3, null, { timeout: 3000 });
  await rpTabFor(page, '#cmp-cell-img-pick', 'component');   // ★기대 바뀜(⑥ ea9db622a · «Cell» = Special 절 머리(prop-comparison.js:158) · tabmove-⑥ `comparison … special → component` · 13590)
  await page.waitForSelector('#cmp-cell-img-pick', { timeout: 3000 });
  await page.click('#cmp-cell-img-pick');
  await expect.poll(async () => (await cols(page)).map(c => c.rows[1].type)).toEqual(['image', 'image', 'image']);
  expect((await cols(page)).map(c => c.rows[1].text), '글은 남는다').toEqual(['a1', 'b1', 'c1']);
  await rpTabFor(page, '#cmp-cell-img-del', 'component');
  await page.waitForSelector('#cmp-cell-img-del:not([disabled])', { timeout: 3000 });
  await page.click('#cmp-cell-img-del');
  await expect.poll(async () => (await cols(page)).map(c => c.rows[1].type)).toEqual(['text', 'text', 'text']);
  expect(errs, errs.join('\n')).toEqual([]);
});
