/* s1c-img-pick.dom — 0.9.15 S1c 이미지 고르기 공용 부품 배선(DOM · 샤샤 · 만든 손 = 네갭 · 고침 0 · 앱 = 현빈 GO 뒤)
 *   계약 = S1C-CONTRACT-DRAFT-네갭.md(f9d87a38) §4 · 그림 약속 = tests/unit/s1c-img-pick.test.mjs
 *   ⇄·빈 장면 «Choose image» = onPick · − = onRemove(막힘이면 부름 0 · 초점은 감) · Adjust = onAdjust · 부품 pushHistory 0 · 지우개
 *   ⛔waitForTimeout 0 · 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/s1c-img-pick.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function mount(page, o = {}) {
  const errs = await bootApp(page);
  const ok = await page.evaluate(async (o) => {
    let m; try { m = await import('/js/props/_img-pick.js'); } catch (e) { return String(e); }
    const host = document.createElement('div'); host.id = 'ip-host'; host.className = 'prop-section';
    (document.getElementById('panel-right') || document.body).appendChild(host);
    const opts = { prefix: 'tp', ...o };
    host.innerHTML = m.imgPickRowHTML(opts);
    window.__ip = []; window.__ipPush = 0; const ph = window.pushHistory; window.pushHistory = (...a) => { window.__ipPush++; return ph?.(...a); };
    window.__ipOff = m.wireImgPickRow(host, opts, { onPick: () => window.__ip.push('pick'), onRemove: () => window.__ip.push('remove'), onAdjust: () => window.__ip.push('adjust') });
    return true;
  }, o);
  return { errs, ok };
}
const calls = (page) => page.evaluate(() => window.__ip);
const FULL = { src: 'data:image/png;base64,iVBORw0KGgo=', name: 'photo.png', adjust: true };

test('있음 — ⇄ = onPick · − = onRemove · Adjust = onAdjust · pushHistory 0', async ({ page }) => {
  const { errs, ok } = await mount(page, FULL);
  expect(ok, '[전제] _img-pick.js import').toBe(true);
  await page.click('#tp-img-swap');
  await page.click('#tp-img-del');
  await page.click('#tp-img-adjust');
  expect(await calls(page)).toEqual(['pick', 'remove', 'adjust']);
  expect(await page.evaluate(() => window.__ipPush), '부품 = pushHistory 0').toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('빈 show — «Choose image» = onPick · 막힌 − = 부름 0 · 초점은 감 · title 보임', async ({ page }) => {
  const { errs, ok } = await mount(page, { delWhy: 'No image yet' });
  expect(ok, '[전제] _img-pick.js import').toBe(true);
  await page.click('#tp-img-pick');
  await expect(page.locator('#tp-img-del'), '[전제] − 막힘').toHaveAttribute('aria-disabled', 'true');
  await page.click('#tp-img-del');
  expect(await page.evaluate(() => document.activeElement?.id), '막힌 − 초점').toBe('tp-img-del');
  await expect(page.locator('#tp-img-del')).toHaveAttribute('title', 'No image yet');
  expect(await calls(page)).toEqual(['pick']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('빈 hide — 줄 안 보임 · DOM·id 남음', async ({ page }) => {
  const { errs, ok } = await mount(page, { empty: 'hide' });
  expect(ok, '[전제] _img-pick.js import').toBe(true);
  await expect(page.locator('#tp-img-row')).toHaveCount(1);
  await expect(page.locator('#tp-img-row')).toBeHidden();
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('지우개 — 부른 뒤 누름 = 부름 0', async ({ page }) => {
  const { errs, ok } = await mount(page, FULL);
  expect(ok, '[전제] _img-pick.js import').toBe(true);
  expect(await page.evaluate(() => typeof window.__ipOff), '[전제] 지우개 함수').toBe('function');
  await page.evaluate(() => window.__ipOff());
  await page.click('#tp-img-swap');
  await page.click('#tp-img-del');
  expect(await calls(page)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('ⓑ 썸네일 누름 = onPick(지디 261212 계약 덧)', async ({ page }) => {
  const { errs, ok } = await mount(page, FULL);
  expect(ok, '[전제] _img-pick.js import').toBe(true);
  await page.click('#tp-img-row .ui-img-thumb');
  expect(await calls(page)).toEqual(['pick']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
