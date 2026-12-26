/* U403 절 나눔 묶음1 받는 자(대성 blk44 · 탑-b 1cc822a · 탑) — 깃발 켬 · Component 탭
 *   D1 그 블럭 칸들 = 한 절 · 그 절 ≠ content/kind · 절 머리 글에 새 이름 · 보임
 *   D2 30 tbl-rowh-toggle = keepOld 그대로(data-std-keep-old) · Rows 절 안
 *   ★음성 = blk43(b6f388a7b · 칸이 content/kind 절) — D1 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));
const CASES = { '09': { name: 'Tag Group', rids: ['lg-apply-all-btn', 'lg-preset-save-btn', 'lg-preset-name-row'] }, '30': { name: 'Rows', rids: ['tbl-rowh-number', 'tbl-rowh-toggle'] }, '41': { name: 'Documents', rids: ['crt-grid-picker'] } };

for (const [n, c] of Object.entries(CASES)) test(`D ${n} ${c.name} 절`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click()); await settle(page);
  const o = await page.evaluate((rids) => { const vis = (e) => !!e && e.getBoundingClientRect().height > 0;
    const f = rids.map((rid) => { const e = document.querySelector(`#panel-right [data-rid="${rid}"]`) || document.getElementById(rid); const s = e?.closest('.prop-section');
      const head = s?.querySelector('.prop-sec-title, .prop-section-header, .prop-sec-head, .prop-section-title'); return { rid, found: !!e, vis: vis(e), sec: s?.dataset.sec || '', head: (head?.textContent || '').trim().slice(0, 30), keep: e?.hasAttribute?.('data-std-keep-old') || false }; });
    return f; }, c.rids);
  console.log(`[d${n}] ${JSON.stringify(o)}`);
  await page.locator('#panel-right').screenshot({ path: test.info().outputPath(`d${n}-component.png`) });
  const secs = new Set(o.map((x) => x.sec));
  expect.soft(o.every((x) => x.found) && o.some((x) => x.vis) && secs.size === 1   /* 09 lg-preset-name-row = 상태 줄(앞·뒤 판 다 안 보임) → 다 있음 + 하나 이상 보임 · blk44 헛빨 */ && !secs.has('content') && !secs.has('kind') && !secs.has(''), `★D1 한 절·content/kind 아님·보임 ${JSON.stringify(o)}`).toBe(true);
  expect.soft(o.every((x) => x.head.includes(c.name)), `★D1 절 머리 «${c.name}» ${JSON.stringify(o.map((x) => x.head))}`).toBe(true);
  if (n === '30') expect.soft(o.find((x) => x.rid === 'tbl-rowh-toggle')?.keep, '★D2 30 tbl-rowh-toggle keepOld 그대로').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
