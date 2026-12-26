/* U403 ⓒ 70 export 머리 받는 자(지디 261227 (가) · 탑-b 89a23e2d1 frame.js 'head:end-0': 'sec-export-toggle' · 탑)
 *   H1 #sec-export-toggle = 표준 머리 끝 자리(data-part=end-slot) · 하나 · 보임
 *   H2 누름 = aria-expanded 뒤집힘 + Export 몸 보임 바뀜(접기 산 칸)
 *   ★음성 = blk37(805280534 · 열쇠 전) — H1 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));

test('H 70 export 머리 = 표준 끝 자리', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '70');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const look = () => page.evaluate(() => { const P = document.getElementById('panel-right'); const all = P.querySelectorAll('#sec-export-toggle'); const b = all[0]; const s = b?.closest('.prop-section');
    const body = s ? [...s.children].filter((c) => !c.contains(b)) : []; const r = b?.getBoundingClientRect();
    return { n: all.length, part: b?.dataset.part || '', vis: !!r && r.width > 0, exp: b?.getAttribute('aria-expanded'), bodyVis: body.filter((c) => c.getBoundingClientRect().height > 0).length }; });
  const a = await look(); console.log(`[h70 앞] ${JSON.stringify(a)}`);
  expect.soft(a.n === 1 && a.vis && a.part === 'end-slot', `★H1 표준 끝 자리 ${JSON.stringify(a)}`).toBe(true);
  if (a.n) { await page.locator('#panel-right #sec-export-toggle').first().click(); await settle(page); }
  const b = await look(); console.log(`[h70 뒤] ${JSON.stringify(b)}`);
  expect.soft(a.exp !== b.exp && a.bodyVis !== b.bodyVis, `★H2 누름 = 접기 산 칸 (앞 ${a.exp}/${a.bodyVis} · 뒤 ${b.exp}/${b.bodyVis})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
