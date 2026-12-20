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
    const { inSec, ...oo } = o; o = oo;   // inSec = 진짜 절 몸(.prop-section[data-sec] > .prop-sec-body) 안에 꽂음
    const host = document.createElement('div'); host.id = 'ip-host';
    const pr = document.getElementById('panel-right') || document.body;
    if (inSec) { const sec = document.createElement('div'); sec.className = 'prop-section'; sec.dataset.sec = 'content'; const body = document.createElement('div'); body.className = 'prop-sec-body'; sec.appendChild(body); body.appendChild(host); pr.appendChild(sec); } else { host.className = 'prop-section'; pr.appendChild(host); }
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
  { const r = await page.locator('#tp-img-del').boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); }   // ★기대 바뀜(탑 GO 261220): 막힌 − = aria-disabled 라 page.click 은 Playwright 가 «not enabled» 로 끝없이 기다림(처음부터 못 돈 꼴) → 진짜 사용자 누름(상자 가운데)
  expect(await page.evaluate(() => document.activeElement?.id), '막힌 − 초점').toBe('tp-img-del');
  await expect(page.locator('#tp-img-del')).toHaveAttribute('title', 'No image yet');
  expect(await calls(page)).toEqual(['pick']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('빈 show [양성대조] — 막힌 − 가 부름을 내게 흉내(− 에 onPick 덧) = 같은 진짜 누름 자가 잡는다(부름 ≠ [pick])', async ({ page }) => {   // 지디 261220 덧 — 위 «부름 0» 단언이 진짜 누름에서 살아 있다는 첫 근거
  const { errs, ok } = await mount(page, { delWhy: 'No image yet' });
  expect(ok, '[전제] _img-pick.js import').toBe(true);
  await page.click('#tp-img-pick');
  await expect(page.locator('#tp-img-del'), '[전제] − 막힘').toHaveAttribute('aria-disabled', 'true');
  await page.evaluate(() => document.getElementById('tp-img-del').addEventListener('click', () => window.__ip.push('pick')));   // 흉내 = 막힌 − 가 onPick 을 부르는 배선 틀림
  { const r = await page.locator('#tp-img-del').boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); }
  expect(await calls(page), '양성대조: 흉내 배선이면 부름이 늘어 위 단언이 빨이 된다').not.toEqual(['pick']);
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

for (const inSec of [false, true]) {
  test(`R① 빈 hide — 계산된 display none + 크기 0(hidden 속성만 X · ${inSec ? '절 몸 안' : '맨 줄'})`, async ({ page }) => {
    /* 지디 S1c 앱 리뷰 ①: hidden 속성만 달면 .prop-row display 가 이겨 안 숨음 → .ui-img-pick[hidden]{display:none} 거리 */
    const { errs, ok } = await mount(page, { empty: 'hide', inSec });
    expect(ok, '[전제] _img-pick.js import').toBe(true);
    const r = await page.evaluate(() => { const e = document.getElementById('tp-img-row'); const b = e.getBoundingClientRect(); return { hid: e.hasAttribute('hidden'), d: getComputedStyle(e).display, w: b.width, h: b.height }; });
    expect(r.hid, '[전제] hidden 속성').toBe(true);
    expect([r.d, r.w, r.h]).toEqual(['none', 0, 0]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
