/* U403 35 Badge 껍데기 걷음 받는 자(대성 blk48 98049a383 · 탑) — 깃발 켬 · Component 탭
 *   B1 [data-sec-state="special:Badge"] 상자 0 · 보이는 절 머리 = Type·Step·Content·Colors(그 밖 0)
 *   B2 #stb-start-number·#stb-badge-fmt-select = Step 절 안 · 보임 · Start 3 넣음 → 블럭 dataset.startNumber = 3(잃는 기능 0)
 *   ★음성 = blk47(e4ab1b742 · Badge 78px «시작» 보임) — B1 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));

test('B 35 Badge 껍데기 0 · Start 산', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '35');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click()); await settle(page);
  const o = await page.evaluate(() => { const vis = (e) => !!e && e.getBoundingClientRect().height > 0;
    const badge = [...document.querySelectorAll('#panel-right [data-sec-state="special:Badge"]')].filter(vis).map((s) => Math.round(s.getBoundingClientRect().height));
    const heads = [...document.querySelectorAll('#panel-right .prop-section')].filter(vis).map((s) => (s.querySelector('.prop-sec-title-text')?.textContent || '').trim()).filter(Boolean);
    const at = (id) => { const e = document.getElementById(id); return { id, vis: vis(e), state: e?.closest('.prop-section')?.dataset.secState || '' }; };
    return { badge, heads, ctl: [at('stb-start-number'), at('stb-badge-fmt-select')] }; });
  console.log(`[b35] ${JSON.stringify(o)}`);
  expect.soft(o.badge, `★B1 Badge 절 상자 ${JSON.stringify(o)}`).toEqual([]);
  expect.soft(o.heads.filter((h) => !['Type', 'Step', 'Content', 'Colors'].includes(h)), `★B1 그 밖 절 머리 ${JSON.stringify(o.heads)}`).toEqual([]);
  expect.soft(o.ctl.every((c) => c.vis && c.state === 'special:Step'), `★B2 Step 절 안·보임 ${JSON.stringify(o.ctl)}`).toBe(true);
  const n = page.locator('#stb-start-number'); await n.fill('3'); await n.press('Enter'); await settle(page);
  const sn = await page.evaluate(() => document.querySelector('.step-block.selected, .step-block')?.dataset.startNumber ?? null);
  console.log(`[b35 Start 3 뒤] startNumber=${sn}`);
  expect.soft(sn, '★B2 Start 3 → dataset.startNumber').toBe('3');
  expect(errs, errs.join(' | ')).toEqual([]);
});
