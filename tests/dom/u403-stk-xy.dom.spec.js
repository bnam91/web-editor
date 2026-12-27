/* U403 스티커 꺼진 X/Y 칸 숨김 받는 자(지디 261227 ⓑ · 임자 탑-b prop-sticker.js:452-455 · 탑)
 *   깃발 켬: 59·60·61·66·73 = #stk-xy-x/y 상자 0 · Position 절에 보이는 disabled 숫자칸 0(«곧 지원» 꺼진 칸 0)
 *            62 코인 = Position 절에 보이는·켜진 숫자칸 ≥2(산 X/Y)
 *   끔 바이트 = 끔 탐침 몫 · ★음성 = blk52(68a9ee042 · disabled X/Y 보임) — X1 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const look = (page) => page.evaluate(() => { const vis = (e) => { const b = e?.getBoundingClientRect(); return !!b && b.width > 0 && b.height > 0; };
  const pos = [...document.querySelectorAll('#panel-right .prop-section[data-sec="position"]')].filter(vis);
  const nums = pos.flatMap((s) => [...s.querySelectorAll('input[type="number"], input.prop-number')]).filter(vis);
  return { xy: ['stk-xy-x', 'stk-xy-y'].map((id) => ({ id, vis: vis(document.getElementById(id)) })), posSecs: pos.length, numOn: nums.filter((i) => !i.disabled).length, numOff: nums.filter((i) => i.disabled).map((i) => i.id || i.className) }; });
for (const n of ['59', '60', '61', '66', '73']) test(`X ${n} 꺼진 X/Y 0`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const o = await look(page); console.log(`[xy${n}] ${JSON.stringify(o)}`);
  expect.soft(o.xy.every((x) => !x.vis), `★X1 #stk-xy-x/y 상자 0 ${JSON.stringify(o)}`).toBe(true);
  expect.soft(o.numOff, `★X1 Position 보이는 disabled 숫자칸 0 ${JSON.stringify(o)}`).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('X 62 코인 산 X/Y', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '62');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const o = await look(page); console.log(`[xy62] ${JSON.stringify(o)}`);
  expect.soft(o.numOn >= 2 && o.numOff.length === 0, `★X2 62 Position 산 숫자칸 ≥2 · disabled 0 ${JSON.stringify(o)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
