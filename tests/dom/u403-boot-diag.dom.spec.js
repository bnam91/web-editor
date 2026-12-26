/* U403 부트 진단(탑) — G3 판에서 window.rebindAll 안 생김(탐침 20초 넘김) 까닭 찍기 · 판정 0 */
const { test } = require('@playwright/test');
const H = require('./_root-harness.js');
test('U403 부트 진단', async ({ page }) => {
  const out = { pageerror: [], console: [], reqfail: [] };
  page.on('pageerror', (e) => out.pageerror.push(String(e && e.stack || e).slice(0, 600)));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') out.console.push(m.type() + ' ' + m.text().slice(0, 400)); });
  page.on('requestfailed', (r) => out.reqfail.push(r.url() + ' ' + (r.failure() && r.failure().errorText)));
  page.on('response', (r) => { if (r.status() >= 400) out.reqfail.push(r.status() + ' ' + r.url()); });
  let ok = true;
  try { await H.bootApp(page); } catch (e) { ok = false; out.boot = String(e).slice(0, 300); }
  out.ok = ok;
  out.fns = await page.evaluate(() => ({ rebindAll: typeof window.rebindAll, group: typeof window.groupSelectedBlocks, dstdApply: typeof window.dstdApply })).catch((e) => String(e));
  console.log('[u403-boot-diag]', JSON.stringify(out));
});
