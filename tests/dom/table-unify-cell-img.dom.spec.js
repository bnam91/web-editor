/* table-unify-cell-img.dom.spec.js — 0.9.14 표 통일 5단계 «칸 그림»(PLAN S6 · BRIEF-T1).
 * 자: 칸 고르고 패널 «그림 넣기» → td[data-cell-img] > .tbl-img-cell 배경 = 그 그림 · 그 칸 글 남음(그림 위 · 글 아래).
 *   고른 칸 그림 끌기 = background-position · ⌘Z 한 번 = 끌기 전 · 휠 = 확대 · 아래 변 끌기 = 높이 · 원형 · 그림 빼기 = 글만.
 *   우클릭 «칸 그림 넣기» 가 고른 칸 위에서 보인다 · 붙여넣기(TSV)가 칸 그림을 안 지운다.
 * [음성] 그림 행(tr[data-row-img])은 손 0 · TSV 복사 = 그림 칸은 글만. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');   // ★⑥ ea9db622a f6 켬(0d3262457 · 현빈 13590) — 칸 그림 단추 = prop-table-cell.js special 절 = Component 탭 · FIX-QUEUE ⓐ·S

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg==', 'base64');
async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    window.applyZoom?.(100);
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    window.addTableBlock({ headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y'], ['C', '3', 'z']] });
    window.__b = sec.querySelector('.table-block'); window.selectBlock(window.__b.id);
    window.__b.scrollIntoView({ block: 'center' });
  });
  return errs;
}
const td = (page, r, c) => page.locator(`.table-block tbody tr:nth-child(${r}) td:nth-child(${c})`);
const IMG = '.table-block tbody td[data-cell-img="true"] > .tbl-img-cell';
const img = (page) => page.locator(IMG);
const imgBox = (page) => waitStableRect(page, IMG, { center: true }).then((r) => ({ x: r.left, y: r.top, width: r.width, height: r.height }));   // #39 누름 자리 = waitStableRect(center)
async function addImg(page) {
  await td(page, 2, 2).click();
  await page.waitForSelector('#tblc-img-add', { state: 'attached', timeout: 3000 });   // 칸 패널이 그려진 뒤 탭을 고른다
  await rpTabFor(page, '#tblc-img-add', 'component');
  const fc = page.waitForEvent('filechooser');
  await page.locator('#tblc-img-add').click();
  await (await fc).setFiles({ name: 'a.png', mimeType: 'image/png', buffer: PNG });
  await expect(img(page)).toHaveCount(1);
}

test('I1 그림 넣기 → td[data-cell-img] .tbl-img-cell 배경 그림 · 글 남음 · 패널 «그림 바꾸기»', async ({ page }) => {
  const errs = await setup(page);
  await addImg(page);
  expect(await img(page).evaluate((d) => d.style.backgroundImage)).toMatch(/^url\(/);
  await expect(td(page, 2, 2)).toHaveText('2');
  /* 뜻 바뀜 까닭: 표 패널 영어 머지 97915434e(d461a454f) — 칸 그림 단추 글 «그림 바꾸기…» → «Replace image» · 뜻(그림 든 칸 = 바꾸기) 같음 */
  await expect(page.locator('#tblc-img-add')).toHaveText('Replace image');
  expect(errs).toEqual([]);
});

test('I2 끌기 = 위치 · ⌘Z 한 번 = 끌기 전', async ({ page }) => {
  const errs = await setup(page);
  await addImg(page);
  await img(page).scrollIntoViewIfNeeded();   // 옛 빚 10 · OLD-DEBT-10-f5 · 지디 판 261216 — 그림 넣은 뒤 그림 가운데가 창 밖(y 1169 > 1100) → 끌기가 허공(장면 탓)
  const b = await imgBox(page);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + 20, b.y + b.height / 2 + 10, { steps: 4 });
  await page.mouse.up();
  const pos = await img(page).evaluate((d) => d.style.backgroundPosition);
  expect(pos).not.toBe('50% 50%');
  await expect(td(page, 2, 2)).toHaveClass(/cell-selected/);
  await page.keyboard.press('ControlOrMeta+z');
  expect(await img(page).evaluate((d) => d.style.backgroundPosition)).toBe('50% 50%');
  expect(errs).toEqual([]);
});

test('I3 휠 = 확대 · 아래 변 끌기 = 높이 · 원형 · 빼기 = 글만', async ({ page }) => {
  const errs = await setup(page);
  await addImg(page);
  await img(page).scrollIntoViewIfNeeded();   // 옛 빚 10 · OLD-DEBT-10-f5 · 지디 판 261216 — 위와 같음(휠이 허공)
  let b = await imgBox(page);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.wheel(0, -100);
  await expect.poll(() => img(page).evaluate((d) => d.style.backgroundSize)).toBe('110%');
  b = await imgBox(page);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height - 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height + 30, { steps: 3 });
  await page.mouse.up();
  const h = await img(page).evaluate((d) => parseInt(d.style.height));
  expect(h).toBeGreaterThan(Math.round(b.height) + 20);
  await rpTabFor(page, '#tblc-img-round', 'component'); await page.locator('#tblc-img-round').check();
  await expect(img(page)).toHaveClass(/tbl-img-round/);
  await rpTabFor(page, '#tblc-img-del', 'component'); await page.locator('#tblc-img-del').click();
  await expect(img(page)).toHaveCount(0);
  await expect(td(page, 2, 2)).toHaveText('2');
  expect(await td(page, 2, 2).getAttribute('data-cell-img')).toBeNull();
  expect(errs).toEqual([]);
});

test('I4 우클릭 «칸 그림 넣기» 보임 · TSV 붙여넣기가 칸 그림을 안 지움 · TSV 복사 = 글만', async ({ page }) => {
  const errs = await setup(page);
  await addImg(page);
  await td(page, 2, 2).click({ button: 'right' });
  await expect(page.locator('#bcm-cell-img')).toBeVisible();
  await page.keyboard.press('Escape');
  await td(page, 2, 2).click();
  await page.evaluate(() => {
    const dt = new DataTransfer(); dt.setData('text/plain', '가\t나\n다\t라');
    document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  });
  await expect(td(page, 2, 2)).toHaveText('가');
  await expect(img(page)).toHaveCount(1);
  await page.evaluate(() => { window.tblSelectRect(window.__b, 1, 1, 1, 1); window._internalClipboardText = null; });
  await page.keyboard.press('ControlOrMeta+c');
  expect(await page.evaluate(() => window._internalClipboardText)).toBe('가');
  expect(errs).toEqual([]);
});

test('[음성] I5 그림 행 칸 = 칸 그림 입구 손 0', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.__convertTableRowToImg(window.__b.querySelectorAll('tbody tr')[0]));
  const html0 = await page.evaluate((f) => { window.tblSelectRect(window.__b, 0, 0, 0, 1); window.tblClearSelection(); return window.__b.querySelector('tbody tr').outerHTML; });
  const html1 = await page.evaluate(() => { window.tblSelectRect(window.__b, 0, 0, 0, 1); const r = window.tblCellImgSet(window.__b, 'data:image/png;base64,AAAA'); window.tblClearSelection(); return [r, window.__b.querySelector('tbody tr').outerHTML]; });
  expect(html1).toEqual([false, html0]);
  expect(errs).toEqual([]);
});
