/* U403 60 눈 = 칠을 화면에서 끄나(지디 261227 판 3 «칠 빼기 = color:end 눈» 양성 · 탑 · 안 돎)
 *   켬 60: 칠 색 #3a7bd5 로 → 블럭 화면(스샷)에서 그 색 화소 셈(자 양성: 많아야) → 눈(stk-t-fill-eye) 누름 → 다시 셈(거의 0) → 다시 그린 뒤도 0 · 눈 다시 → 돌아옴 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 200)))));
const count = async (page, bid) => { const r = await page.evaluate((id) => { const b = document.getElementById(id).getBoundingClientRect(); return { x: b.left, y: b.top, width: b.width, height: b.height }; }, bid);
  const png = (await page.screenshot({ clip: r })).toString('base64');
  return page.evaluate(async (d) => { const im = new Image(); im.src = `data:image/png;base64,${d}`; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const a = g.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - 0x3a) < 12 && Math.abs(a[i + 1] - 0x7b) < 12 && Math.abs(a[i + 2] - 0xd5) < 12) n++; return n; }, png); };
test('EYE 켬 60 눈 = 칠 화면에서 꺼짐', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '60');
  const bid = await page.evaluate(() => document.querySelector('#canvas .selected[id]')?.id || '');
  const resel = async () => { await page.evaluate((id) => window.selectBlock(id), bid); await settle(page); await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page); };
  await resel();
  await page.evaluate(() => { const e = document.getElementById('stk-t-bg-hex'); e.value = '3a7bd5'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }); await settle(page); await resel();
  const n0 = await count(page, bid);
  await page.click('#stk-t-fill-eye'); await settle(page); const n1 = await count(page, bid);
  await resel(); const n2 = await count(page, bid);
  await page.click('#stk-t-fill-eye'); await settle(page); const n3 = await count(page, bid);
  const st = await page.evaluate((id) => { const b = document.getElementById(id); return { bg: b.dataset.bgColor, hid: Object.keys(b.dataset).filter((k) => /hid/i.test(k)).map((k) => `${k}=${b.dataset[k]}`) }; }, bid);
  console.log(`[eye60] 칠 화소 처음 ${n0} → 눈 ${n1} → 다시 그린 뒤 ${n2} → 눈 다시 ${n3} · ${JSON.stringify(st)}`);
  expect.soft(n0, '★E0 자 양성: 칠 색 화소가 보여야').toBeGreaterThan(200);
  expect.soft(n1 <= n0 * 0.05 && n2 <= n0 * 0.05, `★E1 눈 = 칠 화면에서 꺼짐·다시 그린 뒤도 ${n0}→${n1}→${n2}`).toBe(true);
  expect.soft(n3 >= n0 * 0.8, `★E2 눈 다시 = 칠 돌아옴 ${n3}/${n0}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
