/* html-export-admin — 100 HTML-EXPORT-ADMIN-ONLY-01 «HTML 내보내기는 관리자만» (렌더러 쪽)
 *   메뉴 = index.html #html-export-item(기본 숨김) · 노출·가드 = js/io/export-html.js(_htmlExportAdmin = animGifVisible(true, __admin.state())).
 *   진짜 문(main will-download htmlGate = _isAdminOrServerRole)은 유닛 html-export-admin-gate A1~A6 이 잰다(렌더러에서 불러도 막힘).
 * 칸:
 *   H1 일반 계정 — 클릭(노출 동기화 계기) 뒤 메뉴 숨김 · exportHTMLFile() 를 직접 불러도 «관리자만» 알림 · blob 받기 0
 *   H2 관리자 — 메뉴 보임 · exportHTMLFile() = 거절 알림 없음 · blob 받기 1(export.html)
 * 바닥(c726fbd7a) 대조: 메뉴 칸이 없어 H1·H2 빨강.
 * ⛔고정 대기 0(expect.poll).
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function setup(page, admin) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(async (admin) => {
    if (!document.querySelector('#canvas .section-block')) await window.addSection();
    window.__t = []; const o = window.showToast; window.showToast = (m, ...a) => { window.__t.push(String(m)); return o?.(m, ...a); };
    window.__dl = [];
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__dl.push(this.download); return; } return click.call(this); };
    window.__admin._forceState(admin ? { ok: true, isAdmin: true } : { ok: true, isAdmin: false, hasRoleField: true });
    document.body.click();
  }, admin);
  return errs;
}
const shown = (page) => page.evaluate(() => { const b = document.getElementById('html-export-item'); return b ? b.style.display !== 'none' : null; });

test('H1 일반 계정 — 메뉴 숨김 · 직접 불러도 막힘', async ({ page }) => {
  await setup(page, false);
  expect(await shown(page)).toBe(false);
  await page.evaluate(() => window.exportHTMLFile());
  await expect.poll(() => page.evaluate(() => window.__t.join(' | '))).toContain('관리자만');
  expect(await page.evaluate(() => window.__dl)).toEqual([]);
});

test('H2 관리자 — 메뉴 보임 · 내보내기 됨', async ({ page }) => {
  const errs = await setup(page, true);
  expect(await shown(page)).toBe(true);
  await page.evaluate(() => window.exportHTMLFile());
  await expect.poll(() => page.evaluate(() => window.__dl.length), { timeout: 20000 }).toBe(1);
  expect(await page.evaluate(() => window.__dl[0])).toMatch(/\.html?$/i);
  expect(await page.evaluate(() => window.__t.join(' | '))).not.toContain('관리자만');
  expect(errs).toEqual([]);
});
