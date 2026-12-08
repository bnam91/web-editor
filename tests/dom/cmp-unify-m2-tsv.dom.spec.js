/* cmp-unify-m2-tsv.dom.spec.js — M2 비교 칸 ⌘C/⌘V TSV(ds/0914-cmp-unify · 261125). 표 S2/S3(table-cell-select.js) 꼴을 본뜸.
 * 저장 = 칼럼 우선(cols[c].rows[r]) ↔ TSV = 엑셀 행 우선(줄 = 비교 행 · 탭 = 칼럼) · 그림 칸 = 그 아래 글(row.text) ·
 * 칼럼·행 밖 = 잘림+알림(늘리지 않음) · ⌘Z 한 번. 헤드리스는 OS 클립보드가 없다 → paste 사건(DataTransfer)을 쏜다 · 복사는 _internalClipboardText 로 잰다.
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js cmp-unify-m2 --workers=1 */
const { test, expect } = require('@playwright/test');
const { setup, pickCell, clickCell, cols } = require('./_cmpu-harness.js');

const paste = (page, text) => page.evaluate((t) => {
  const dt = new DataTransfer(); dt.setData('text/plain', t);
  const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
  document.dispatchEvent(ev); return ev.defaultPrevented;
}, text);
const texts = async (page) => (await cols(page)).map(c => c.rows.map(r => r.text));
const toast = (page) => page.evaluate(() => { const t = document.getElementById('editor-toast'); return t ? t.textContent : ''; });

test('T1 ⌘C — (0,0)~(1,1) 사각 → 행 우선 TSV · 그림 칸 = 보이는 아래 글만', async ({ page }) => {
  const errs = await setup(page);
  await pickCell(page, 0, 0);
  await clickCell(page, 1, 1, ['Shift']);
  await page.waitForFunction(() => (window.cmpGetSelCells?.(document.getElementById(window.__bid)) || []).length === 4, null, { timeout: 3000 });
  await page.evaluate(() => { window._internalClipboardText = null; });
  await page.keyboard.press('ControlOrMeta+c');
  await page.waitForFunction(() => window._internalClipboardText != null, null, { timeout: 3000 });
  // QA 261125 M⑴ 리뷰 ③ — 복사 = 보이는 것만: (1,0) 은 cap 없는 그림 칸(옛 문서 남은 글 b0 = 숨김) → 빈 글
  expect(await page.evaluate(() => window._internalClipboardText)).toBe('a0\t\na1\tb1');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('T2 ⌘V — (1,1) 에 2×2 → 칼럼1·2 × 행1·2 채움 · 나머지·그림 무변 · ⌘Z 한 번에 원래대로', async ({ page }) => {
  const errs = await setup(page);
  await pickCell(page, 1, 1);
  const before = await texts(page);
  expect(await paste(page, 'X\tY\r\nZ\tW\r\n'), 'paste 를 먹는다').toBe(true);
  await expect.poll(() => texts(page)).toEqual([['a0', 'a1', 'a2'], ['b0', 'X', 'Z'], ['c0', 'Y', 'W']]);
  expect((await cols(page))[1].rows[0].imgSrc, '그림 칸 그대로').toMatch(/^data:image/);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => page.evaluate(() => { const b = document.querySelector('#sB .comparison-block'); return JSON.parse(b.dataset.cols).map(c => c.rows.map(r => r.text)); })).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('T3 ⌘V 넘침 — (2,2) 에 3×3 → 한 칸만 · 8칸 잘림 알림 · 칼럼/행 수 그대로 · 그림 칸에 붙이면 그 아래 글', async ({ page }) => {
  const errs = await setup(page);
  await pickCell(page, 2, 2);
  expect(await paste(page, '1\t2\t3\n4\t5\t6\n7\t8\t9')).toBe(true);
  await expect.poll(async () => (await texts(page))[2][2]).toBe('1');
  const c = await cols(page);
  expect([c.length, c[0].rows.length], '늘리지 않음').toEqual([3, 3]);
  expect(await toast(page)).toContain('8칸 잘림');
  await clickCell(page, 1, 0);
  await page.waitForFunction(() => (window.cmpGetSelCells?.(document.getElementById(window.__bid)) || []).length === 1 && window.cmpGetSelCells(document.getElementById(window.__bid))[0].colIdx === 1, null, { timeout: 3000 });
  expect(await paste(page, '그림글\t')).toBe(true);
  await expect.poll(async () => (await cols(page))[1].rows[0]).toMatchObject({ type: 'image', text: '그림글' });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('[음성] T4 칸 안 고름(블럭만) → paste 손 0', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.selectBlock?.(window.__bid));
  await page.waitForFunction(() => document.getElementById(window.__bid).classList.contains('selected'), null, { timeout: 3000 });
  expect(await paste(page, 'p\tq')).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});
