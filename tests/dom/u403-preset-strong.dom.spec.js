/* U403 프리셋 Strong 잘림 받는 자(지디 261227 판 · 탑) — 깃발 켬 · 38(모달)·50(이너카드) Effects shadow-preset 줄
 *   S1 None/Soft/Strong 셋 보임 · 글 안 잘림(scrollWidth ≤ clientWidth) — 낱말 그대로(Strong)
 *   S2 누름 산: 지금 아닌 단추 누르면 active 옮김
 *   ★음성 = blk38(d8e3ea3be · 단추 29 고정에 Strong 32) — S1 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));

for (const n of ['38', '50']) test(`S ${n} 프리셋 Strong 안 잘림`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const look = () => page.evaluate(() => { const row = document.querySelector('#panel-right [data-rid="shadow-preset"]');
    const bs = row ? [...row.querySelectorAll('button')].filter((b) => /^(None|Soft|Strong)$/.test(b.textContent.trim())) : [];
    bs.forEach((b, i) => b.setAttribute('data-u3p', String(i)));
    return { row: !!row, btns: bs.map((b) => ({ t: b.textContent.trim(), sw: b.scrollWidth, cw: b.clientWidth, vis: b.getBoundingClientRect().width > 0, on: b.classList.contains('active') || b.getAttribute('aria-pressed') === 'true', cls: String(b.className) })) }; });
  const a = await look(); console.log(`[s${n} 앞] ${JSON.stringify(a)}`);
  expect(a.row && a.btns.length === 3, `shadow-preset 줄 · 단추 셋 ${JSON.stringify(a)}`).toBe(true);
  expect.soft(a.btns.every((b) => b.vis && b.sw <= b.cw), `★S1 안 잘림 ${JSON.stringify(a.btns.map((b) => `${b.t} ${b.sw}/${b.cw}`))}`).toBe(true);
  const i = a.btns.findIndex((b) => !b.on && b.t !== 'None'); await page.locator(`#panel-right [data-u3p="${i}"]`).click(); await settle(page);
  const b = await look(); console.log(`[s${n} 뒤] ${JSON.stringify(b.btns.map((x) => `${x.t}${x.on ? '*' : ''}`))}`);
  expect.soft(b.btns[i]?.on, `★S2 누름 = ${a.btns[i]?.t} active`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
