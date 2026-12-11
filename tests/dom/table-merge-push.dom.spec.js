/* table-merge-push.dom.spec.js — 표 칸 수 바꿀 때 합친 칸 밀어주기(0.9.14 jj/0914-table-merge-push · 대성 ⑵)
 * ★현빈 17:36 B 결정으로 뜻 바뀜 — 옛: 열 수가 바뀌면 헤더 병합을 통째로 풀었고(«열 수가 바뀌어 헤더 병합을 풀었어요») ·
 *   본문 병합이 있으면 열 바꿈·행 줄임을 거절했다(«셀 병합을 해제한 뒤 칸 수를 바꾸세요»).
 *   새: 구글 스프레드시트 규칙(block-factory.js _shiftMergeSpan) — 이 입구(패널 그리드 피커)는 끝에만 더함/뺌이라
 *   · 끝에 더함 = 합친 칸 오른끝 뒤(바깥) = 무변 · 끝에서 뺌 = 걸친 칸만큼 줄어듦(한 칸 남으면 풀림) + 알림 한 줄 · ⌘Z 한 번 = 옛 꼴.
 * 유닛 짝: tests/unit/table-merge-push.test.mjs(규칙·가짜 DOM). 이 자 = 진짜 앱 길(피커 클릭 → _tblResizeTo → 렌더·토스트·이력).
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/table-merge-push.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { rpTabFor } = require('./_comp-tab.js');
const { bootApp } = require('./_root-harness.js');

async function setup(page, opts) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (opts) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    window.addTableBlock({ headers: opts.headers, rows: opts.rows });
    window.__b = sec.querySelector('.table-block');
    if (opts.merge) window.updateTableBlock(window.__b.id, { headers: opts.merge.headers, mergedHeaderCols: opts.merge.cols });   // 합친 헤더 = 보이는 th 글 + 범위(패널 #tbl-merge-headers 와 같은 문)
    window.selectBlock(window.__b.id);
  }, opts);
  await expect(page.locator('#tbl-grid-picker')).toHaveCount(1);
  return errs;
}
const pick = async (page, c, r) => { await rpTabFor(page, '#tbl-grid-picker', 'component'); await page.locator(`#tbl-grid-picker .grid-picker-cell[data-r="${r}"][data-c="${c}"]`).click(); };   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — 격자 고르개 = Content(Component 탭)
const head = (page) => page.evaluate(() => [...document.getElementById(window.__b.id).querySelectorAll('.tb-table thead th')].map((th) => [th.textContent.trim(), Number(th.getAttribute('colspan') || 1)]));
const key = (page) => page.evaluate(() => document.getElementById(window.__b.id).dataset.mergedHeaderCols ?? null);   // ⌘Z 복원은 블럭 DOM 을 갈아 끼운다 — 잡아 둔 노드 말고 id 로 다시 찾는다
const toast = (page) => page.evaluate(() => { const t = document.getElementById('editor-toast'); return t && t.classList.contains('show') ? t.textContent : null; });
const FIVE = { headers: ['A', 'B', 'C', 'D', 'E'], rows: [['a', 'b', 'c', 'd', 'e'], ['f', 'g', 'h', 'i', 'j']] };

test('MP1 헤더 B~D 합침(1:3) → 4열 = 무변 · 3열 = 줄어듦(1:2) + 알림 · ⌘Z = 1:3', async ({ page }) => {
  const errs = await setup(page, { ...FIVE, merge: { headers: ['A', 'B', 'E'], cols: [[1, 3]] } });
  expect([await head(page), await key(page)], '[전제] 합침').toEqual([[['A', 1], ['B', 3], ['E', 1]], '[[1,3]]']);
  await pick(page, 4, 2);
  expect([await head(page), await key(page)]).toEqual([[['A', 1], ['B', 3]], '[[1,3]]'], '끝 E 열만 뺌 = 합친 칸 바깥');
  await pick(page, 3, 2);
  expect([await head(page), await key(page)]).toEqual([[['A', 1], ['B', 2]], '[[1,2]]']);
  await expect.poll(() => toast(page), { timeout: 2500 }).toContain('헤더 병합');
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => key(page)).toBe('[[1,3]]');
  expect(await head(page), '⌘Z 한 칸 = 3열로 줄이기 전(4열 · B~D 합침)').toEqual([['A', 1], ['B', 3]]);
  expect(errs).toEqual([]);
});

test('MP2 끝에 열 더함 = 합친 칸 오른끝 뒤 = 무변(옛 = 통째 풀림)', async ({ page }) => {
  const errs = await setup(page, { ...FIVE, merge: { headers: ['A', 'B'], cols: [[1, 4]] } });
  await pick(page, 6, 2);
  expect([await head(page), await key(page)]).toEqual([[['A', 1], ['B', 4], ['항목', 1]], '[[1,4]]']);
  expect(errs).toEqual([]);
});

test('MP3 2열로 = 한 칸만 남음 → 풀림(키 없음) + 알림', async ({ page }) => {
  const errs = await setup(page, { ...FIVE, merge: { headers: ['A', 'B', 'E'], cols: [[1, 3]] } });
  await pick(page, 2, 2);
  expect([await head(page), await key(page)]).toEqual([[['A', 1], ['B', 1]], null]);
  await expect.poll(() => toast(page), { timeout: 2500 }).toContain('헤더 병합');
  expect(errs).toEqual([]);
});

test('MP4 본문 합친 칸(행 rowspan 3) → 2행 = rowspan 2 · 옛 «해제한 뒤» 거절 없음', async ({ page }) => {
  const errs = await setup(page, { headers: ['A', 'B'], rows: [['m', 'n'], ['o', 'p'], ['q', 'r']] });
  await page.evaluate(() => {   // 본문 병합 꼴(table-cell-select 합치기가 만드는 그대로: 앵커 rowspan + 덮인 칸 없음)
    const trs = [...window.__b.querySelectorAll('.tb-table tbody > tr')];
    trs[0].children[0].setAttribute('rowspan', '3'); trs[1].children[0].remove(); trs[2].children[0].remove();
    window.showTableProperties(window.__b);
  });
  await pick(page, 2, 2);
  const r = await page.evaluate(() => [...window.__b.querySelectorAll('.tb-table tbody > tr')].map((tr) => [...tr.children].map((td) => [td.textContent.trim(), Number(td.getAttribute('rowspan') || 1)])));
  expect(r).toEqual([[['m', 2], ['n', 1]], [['p', 1]]]);
  expect(await toast(page) || '').not.toContain('해제한 뒤');
  expect(errs).toEqual([]);
});
