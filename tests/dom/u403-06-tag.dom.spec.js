/* U403 06 절 나눔 받는 자(지디 b36 ⓓ · 대성 blk38 · 탑) — 깃발 켬 · Component 탭
 *   T1 Tag 다섯 칸(label-shape-select · label-bg-hex|label-bg-color · label-bg-none · label-pill-height-number · txt-label-padx-*) = 한 절(Tag) 안 · 그 절 ≠ kind(Type) 절 · 보임
 *   T2 Tag 절 rest 보이는 덩이 0 · Type 절에 Tag 칸 0
 *   ★음성 = blk37(805280534 · Tag 다섯이 kind 절에 묶임) — T1 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));

test('T 06 Tag 절 나눔', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '06');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click()); await settle(page);
  const out = await page.evaluate(() => { const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    const P = document.getElementById('panel-right'); const pick = (sel) => P.querySelector(sel);
    const ids = { shape: '#label-shape-select', bg: '#label-bg-hex, #label-bg-color', none: '#label-bg-none', pill: '#label-pill-height-number', padx: '[id^="txt-label-padx"]' };
    const f = Object.fromEntries(Object.entries(ids).map(([k, s]) => { const e = pick(s); const sec = e?.closest('.prop-section'); return [k, { id: e?.id || '', vis: vis(e), sec: sec?.dataset.sec || '', secVis: vis(sec) }]; }));
    const tagSec = P.querySelector('#label-shape-select')?.closest('.prop-section'); const restVis = tagSec ? [...tagSec.querySelectorAll('.prop-std-rest')].flatMap((x) => [...x.children]).filter(vis).length : -1;
    const secs = [...P.querySelectorAll('.prop-section')].filter(vis).map((s) => s.dataset.sec || s.id || '?');
    return { f, tag: tagSec?.dataset.sec || '', restVis, secs }; });
  console.log(`[t06] ${JSON.stringify(out)}`);
  await page.locator('#panel-right').screenshot({ path: test.info().outputPath('t06-component.png') });
  const S = new Set(Object.values(out.f).map((x) => x.sec));
  expect.soft(S.size === 1 && out.tag && out.tag !== 'kind', `★T1 Tag 다섯 = 한 절(kind 아님) ${JSON.stringify(out.f)}`).toBe(true);
  expect.soft(Object.values(out.f).every((x) => x.vis && x.secVis), `★T1 다섯 보임 ${JSON.stringify(out.f)}`).toBe(true);
  expect.soft(out.restVis, `★T2 Tag 절 rest 보이는 덩이 0`).toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
