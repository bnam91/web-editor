/* table-review1-fix.dom.spec.js — 0.9.14 표 가지 독립 리뷰 1차(지디 261128 · 746d59e65..987a1783a) 높음 둘.
 *   R1-1 [①] 헤더 3 · 본문 4(옛 유령 colspan 꼴) 표에서 ＋행 = 본문 4열 그대로 · 행만 +1(첫 행만 세면 4열째가 잘렸다)
 *   R1-2 [①] MCP updateTableBlock 헤더만 3개 → 4열 본문 = 거절(ok:false) · 표 무변
 *   R2-1 [②] 옛 문서 칸 클릭 → Esc → 저장 HTML 바이트 = 클릭 전과 같음(<td class=""> 안 남음)
 *   R2-2 [②] 칸 골라진 채 저장 = 클릭 전과 같음(세척이 빈 class 를 안 남김)
 *   R2-3 [②] 옛 문서(class 없는 칸) 다시 열기 → 클릭·Esc → 저장 = 연 바이트 그대로(지디 261129 · 빈 class 판정 = 속성 글)
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js table-review1-fix --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const DATA4 = { headers: ['가', '나', '다', '라'], rows: [['A', '1', 'x', 'p'], ['B', '2', 'y', 'q']] };
async function setup(page, data = DATA4) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (d) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    window.addTableBlock(d);
    window.__b = sec.querySelector('.table-block'); window.__sec = sec;
    window.selectBlock(window.__b.id);
  }, data);
  return errs;
}
const shape = (page) => page.evaluate(() => ({ head: window.__b.querySelectorAll('thead th').length, rows: window.__b.querySelectorAll('tbody tr').length, body: [...window.__b.querySelectorAll('tbody tr')].map((tr) => tr.children.length), last: [...window.__b.querySelectorAll('tbody tr')].map((tr) => tr.children[3]?.textContent ?? null) }));

test('R1-1 [①] 헤더 3 · 본문 4 표에서 ＋행 → 본문 4열 그대로 · 행만 +1', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.__b.querySelector('thead th:last-child').remove());   // 옛 문서 꼴(헤더 칸 수 ≠ 본문)
  expect(await shape(page), '[전제] 헤더 3 · 본문 4').toEqual({ head: 3, rows: 2, body: [4, 4], last: ['p', 'q'] });
  expect(await page.evaluate(() => window.tblAddAtEnd(window.__b, 'row'))).toBe(true);
  const s = await shape(page);
  expect([s.rows, s.body, s.last.slice(0, 2)]).toEqual([3, [4, 4, 4], ['p', 'q']]);
  expect(errs).toEqual([]);
});

test('R1-2 [①] updateTableBlock 헤더만 3개 → 4열 본문 = 거절 · 표 무변', async ({ page }) => {
  const errs = await setup(page);
  const r = await page.evaluate(() => window.updateTableBlock(window.__b.id, { headers: ['a', 'b', 'c'] }));
  expect(r.ok).toBe(false);
  expect(await shape(page)).toEqual({ head: 4, rows: 2, body: [4, 4], last: ['p', 'q'] });
  expect(errs).toEqual([]);
});

const ser = (page) => page.evaluate(() => window.serializeSectionClone(window.__sec));
const td = (page, r, c) => page.locator(`.table-block tbody tr:nth-child(${r}) td:nth-child(${c})`);

test('R2-1 [②] 칸 클릭 → Esc → 저장 HTML = 클릭 전과 같음', async ({ page }) => {
  const errs = await setup(page);
  const h0 = await ser(page);
  await td(page, 1, 2).click();
  expect(await page.evaluate(() => window.__b.querySelectorAll('td.cell-selected').length), '[전제] 칸 하나 골라짐').toBe(1);
  await page.keyboard.press('Escape');
  await expect.poll(() => page.evaluate(() => window.__b.querySelectorAll('td.cell-selected').length), '[전제] 칸 표식 풀림').toBe(0);
  expect(await page.evaluate(() => window.__b.querySelectorAll('td[class=""], th[class=""]').length)).toBe(0);
  expect(await ser(page)).toBe(h0);
  expect(errs).toEqual([]);
});

test('R2-2 [②] 칸 골라진 채 저장 = 클릭 전과 같음', async ({ page }) => {
  const errs = await setup(page);
  const h0 = await ser(page);
  await td(page, 2, 3).click();
  expect(await page.evaluate(() => window.__b.querySelectorAll('td.cell-selected').length), '[전제] 칸 하나 골라짐').toBe(1);
  expect(await ser(page)).toBe(h0);
  expect(errs).toEqual([]);
});

test('R2-3 [②] 옛 문서(class 없는 칸) 다시 열기 → 칸 클릭 → Esc → 저장 = 연 바이트 그대로', async ({ page }) => {
  const errs = await setup(page);
  const reopen = (html) => page.evaluate((h) => { document.getElementById('canvas').innerHTML = h; window.rebindAll(); window.__b = document.querySelector('#canvas .table-block'); window.selectBlock(window.__b.id); }, html);   // setup 과 같게 표 먼저 고름(안 고르면 첫 클릭 = 블록 고르기)
  const saved = await page.evaluate(() => window.getSerializedCanvas());
  expect(/<td(?![^>]*\bclass=)[^>]*>/.test(saved), '[전제] 저장본 칸에 class 속성 없음').toBe(true);
  await reopen(saved);
  expect(await page.evaluate(() => window.getSerializedCanvas()), '열기만 = 바이트 0').toBe(saved);
  await td(page, 1, 2).click();
  await expect.poll(() => page.evaluate(() => window.__b.querySelectorAll('td.cell-selected').length), '[전제] 칸 골라짐').toBe(1);
  await page.keyboard.press('Escape');
  await expect.poll(() => page.evaluate(() => window.__b.querySelectorAll('td.cell-selected').length)).toBe(0);
  const after = await page.evaluate(() => window.getSerializedCanvas());
  expect(after.includes('class=""'), '빈 class 0').toBe(false);
  expect(after).toBe(saved);
  expect(errs).toEqual([]);
});
