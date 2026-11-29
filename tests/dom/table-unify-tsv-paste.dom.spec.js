/* table-unify-tsv-paste.dom.spec.js — 0.9.14 테이블 리팩터 S3 «엑셀 TSV → 표 붙여넣기»(PLAN-0914-table-unify-261124 · 대성).
 * 자: 본문 칸을 고른 채(편집 중 아님) paste 사건의 text/plain 에 탭 또는 줄바꿈이 있으면 고른 사각의 왼위 칸부터 채운다.
 *   글은 textContent 로만(HTML 0) · 쓴 칸은 placeholder 표식을 걷는다 · ⌘Z 한 번 · 표보다 크면 행은 늘림(≤500) · 열은 자르고 알림 ·
 *   대상 안에 병합 칸 = 거절 + 알림(바꾸는 것 0) · 그림 행 칸은 건너뜀.
 * 헤드리스는 OS 클립보드를 못 쓴다 → 앱이 받는 «그 사건»(ClipboardEvent paste + DataTransfer)을 document 에 쏜다.
 * [음성] 칸 범위가 없으면 손 0(옛 붙이기 길) · 칸 편집 중(contenteditable)이면 손 0. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function setup(page, opts) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (o) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec); window.addTableBlock(o);
    window.__id = sec.querySelector('.table-block').id; window.selectBlock(window.__id);
  }, opts);
  return errs;
}
const td = (page, r, c) => page.locator(`.table-block tbody tr:nth-child(${r}) td:nth-child(${c})`);
const pick = async (page, a, b = a) => { await td(page, ...a).click({ modifiers: ['Shift'] }); if (b !== a) await td(page, ...b).click({ modifiers: ['Shift'] }); };
const paste = (page, text) => page.evaluate((t) => {
  const dt = new DataTransfer(); dt.setData('text/plain', t);
  const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
  document.dispatchEvent(ev); return ev.defaultPrevented;
}, text);
const body = (page) => page.evaluate(() => [...document.getElementById(window.__id).querySelectorAll('tbody tr')].map((tr) => [...tr.children].filter((c) => c.tagName === 'TD').map((c) => c.textContent)));
const toast = (page) => page.evaluate(() => { const t = document.getElementById('editor-toast'); return t && t.classList.contains('show') ? t.textContent : null; });
const DATA = { headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y'], ['C', '3', 'z']] };

test('P1 B1 고르고 2×2 TSV → B1:C2 채움 · 나머지 무변 · ⌘Z 한 번에 원래대로', async ({ page }) => {
  const errs = await setup(page, DATA);
  await pick(page, [1, 2]);
  const before = await body(page);
  expect(await paste(page, '가\t나\r\n다\t라\r\n')).toBe(true);
  await expect.poll(() => body(page)).toEqual([['A', '가', '나'], ['B', '다', '라'], ['C', '3', 'z']]);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => body(page)).toEqual(before);
  expect(errs).toEqual([]);
});

test('P2 표보다 크면 행은 늘리고 열은 자르고 알림', async ({ page }) => {
  const errs = await setup(page, DATA);
  await pick(page, [3, 2]);   // B3 — 아래로 2행 · 오른쪽 3열이 필요
  expect(await paste(page, 'a\tb\tc\nd\te\tf')).toBe(true);
  await expect.poll(() => body(page)).toEqual([['A', '1', 'x'], ['B', '2', 'y'], ['C', 'a', 'b'], ['', 'd', 'e']]);
  await expect.poll(() => toast(page)).toContain('1열');
  expect(errs).toEqual([]);
});

test('P3 대상 안 병합 칸 = 거절 + 알림 · 표 무변', async ({ page }) => {
  const errs = await setup(page, DATA);
  await pick(page, [1, 2], [2, 3]);
  await page.evaluate(() => window.mergeSelectedCells());
  await page.evaluate(() => window.tableClearCellSelection());
  await pick(page, [1, 1]);
  const before = await body(page);
  expect(await paste(page, 'p\tq\nr\ts')).toBe(true);   // A1:B2 — B1 병합 칸이 걸린다
  await expect.poll(() => toast(page)).toContain('병합');
  expect(await body(page)).toEqual(before);
  expect(errs).toEqual([]);
});

test('P4 placeholder 칸에 쓰면 표식이 걷힌다 · 글은 HTML 이 아니라 글자', async ({ page }) => {
  const errs = await setup(page, {});   // 기본 표: 첫 열 placeholder
  await pick(page, [1, 1]);
  expect(await paste(page, '<b>굵게</b>\t둘\n')).toBe(true);
  const c = await page.evaluate(() => { const t = document.querySelector('.table-block tbody td'); return { html: t.innerHTML, ph: t.dataset.isPlaceholder ?? null }; });
  expect(c).toEqual({ html: '&lt;b&gt;굵게&lt;/b&gt;', ph: null });
  expect(errs).toEqual([]);
});

test('[음성] P5 칸 범위 없이(블럭만 고름) paste → 손 0', async ({ page }) => {
  const errs = await setup(page, DATA);
  const before = await body(page);
  expect(await paste(page, '가\t나')).toBe(false);
  expect(await body(page)).toEqual(before);
  expect(errs).toEqual([]);
});
