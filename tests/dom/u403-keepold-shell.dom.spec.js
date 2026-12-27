/* U403 keepOld 껍데기 받는 자(대성 blk42 apply · 탑 탐침 d54e93800) — 깃발 켬 · Component·Design 두 탭
 *   K1 [data-std-keep-old] 줄 안 «라벨만 있고 컨트롤 0» 인 .prop-row = 0 (칸이 표준 줄로 떠난 옛 껍데기)
 *   K2 30 tbl-rowh-toggle 줄 = 컨트롤(디스클로저 단추) 있음 · 라벨 «Column gap» 없음
 *   ★음성 = blk41(56223fd55 · 30 껍데기 일곱 · 21 «카테고리») — K1 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));

for (const n of ['30', '21']) test(`K ${n} keepOld 껍데기 0`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
  const shells = [];
  for (const tab of ['design', 'component']) {
    await page.evaluate((t) => document.querySelector(`#panel-right [data-rp-tab="${t}"]`)?.click(), tab); await settle(page);
    shells.push(...await page.evaluate((t) => [...document.querySelectorAll('#panel-right [data-std-keep-old]')].flatMap((r) => [...r.querySelectorAll('.prop-row')]
      .filter((p) => p.querySelector('.prop-label') && !p.querySelector('input,select,button,textarea,[contenteditable],[role="button"]'))
      .map((p) => `${t}:${r.dataset.rid}:${p.querySelector('.prop-label').textContent.trim()}`)), tab));
  }
  const k2 = n === '30' ? await page.evaluate(() => { const r = document.querySelector('#panel-right [data-rid="tbl-rowh-toggle"]'); return r ? { ctl: r.querySelectorAll('input,select,button,textarea,[role="button"]')   /* 디스클로저 = div[role=button](_helpers.js:922) · blk42 K2 헛빨 */.length, colgap: [...r.querySelectorAll('.prop-label')].some((e) => e.textContent.trim() === 'Column gap') } : null; }) : null;
  console.log(`[k${n}] shells ${JSON.stringify([...new Set(shells)])} · k2 ${JSON.stringify(k2)}`);
  expect.soft([...new Set(shells)], '★K1 keepOld 안 라벨만 껍데기 0').toEqual([]);
  if (n === '30') expect.soft(k2 && k2.ctl > 0 && !k2.colgap, `★K2 30 tbl-rowh-toggle ${JSON.stringify(k2)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
