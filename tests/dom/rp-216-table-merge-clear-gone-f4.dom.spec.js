/* rp-216-table-merge-clear-gone-f4 — #216 T1-15360-7-8 표 [병합 지우기] 빼기(⌘M 본문 한 칸 풀기 = 먼저 들어감 a7f72d068 · t1-78-f4 지킴)(탑 261216 · 고칠 손 f3 · 앱 0 · 바탕 train 9074159cd)
 *   R1 [빨] 표 패널(보기 탭 둘 다)에 병합 «지우기» 단추(#tbl-merge-headers-clear 또는 병합 줄 안 보이는 «지우기») 0
 *   RC [대조] 병합 줄 입력(#tbl-merge-headers)은 그대로 — «0:2» 넣고 change = 헤더 병합 저장 키 mergedHeaderCols 에 들어감(지금 초)
 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function find(page) {
  const out = [];
  for (const k of ['component', 'design']) {
    await rpTab(page, k); await f2(page);
    out.push(await page.evaluate((k) => { const P = document.getElementById('panel-right'), vis = (e) => !!e && e.getClientRects().length > 0, inp = P.querySelector('#tbl-merge-headers');
      const row = inp?.closest('.prop-row');
      return { k, input: vis(inp), clearBtn: vis(P.querySelector('#tbl-merge-headers-clear')), clearText: row ? [...row.querySelectorAll('button')].filter((b) => vis(b) && b.textContent.trim() === '지우기').length : 0 }; }, k));
  }
  return out;
}
test('R1 [빨] #216 표 패널 병합 «지우기» 단추 없음', async ({ page }) => {
  const errs = await openBlock(page, 'addTableBlock()', 'table-block'); await f2(page);
  const r = await find(page);
  expect(r.some((x) => x.input), `[전제] 병합 줄 입력 보임(${JSON.stringify(r)})`).toBe(true);
  expect(r.filter((x) => x.clearBtn || x.clearText).map((x) => x.k), `#216 R1 병합 «지우기» 남음(${JSON.stringify(r)})`).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('RC [대조] 병합 줄 입력 «0:2» = mergedHeaderCols 들어감', async ({ page }) => {
  const errs = await openBlock(page, 'addTableBlock()', 'table-block'); await f2(page);
  const r = await find(page); const k = r.find((x) => x.input)?.k;
  expect(k, '[전제] 병합 줄 입력 보이는 보기').toBeTruthy();
  await rpTab(page, k); await f2(page);
  const inp = page.locator('#panel-right #tbl-merge-headers'); await inp.fill('0:2'); await inp.press('Enter'); await inp.blur(); await f2(page);
  expect(await page.evaluate(() => (window.__gT || document.querySelector('#canvas .table-block')).dataset.mergedHeaderCols || ''), '[대조] 헤더 병합 저장 키').toContain('2');
  expect(errs, errs.join(' | ')).toEqual([]);
});
