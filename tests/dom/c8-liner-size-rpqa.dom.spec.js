/* c8-liner-size-rpqa.dom.spec.js — C8 C 짝 빨강(시트 506 ㉯ · 현빈 12821·13073 T1 · 고친 손 typo bff4d4127 · 짠 손 fill · 탑 261208) — 앱 손 0 · 시험만 · 바탕 C7c ce86d12d8
 *   13 라이너 글자 크기 = Design Typography 표준 Font 줄 크기 자리(8910 typography_v1.13 «13 lnr-fontsize = 표준 크기 칸 자리» · 12777 R14 Component Curve 맨 위 거둠)
 *   Z1 #lnr-fontsize = Typography 절(Design) 안 · 표준 크기 칸([id$=-size-number]) 바로 뒤 · Component Curve(#liner-controls-section) 안 0 · 하나 · Design 보기에서 보임
 *   Z2 끌기 손잡이 #lnr-fontsize-scrub 그대로(12595 · 같은 상자) · 칸 id 그대로
 *   Z3 미카사 107 좁은 상자 — 상자 flex 2 1 0 · 크기 칸 숫자 안 잘림(칸 폭 ≥ 글 폭 · scrollWidth ≤ clientWidth)
 *   Z4 크기 바꾸면 라이너 글(곡선 글) 크기 바뀜(렌더러 읽음)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/c8-liner-size-rpqa.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');

const LINER = ["addLinerBlock('arc-up')", 'text-block'];
const where = (page) => page.evaluate(() => {
  const f = document.getElementById('lnr-fontsize'), all = document.querySelectorAll('#lnr-fontsize').length;
  if (!f) return { all };
  const ty = f.closest('.prop-section[data-sec="typography"]'), box = f.closest('.prop-icon-input'), prev = box && box.previousElementSibling;
  const cs = box ? getComputedStyle(box) : null;
  return { all, inTypo: !!ty, inCurve: !!f.closest('#liner-controls-section'), vis: f.getClientRects().length > 0,
    afterStd: !!prev && (prev.matches('[id$="-size-number"]') || !!prev.querySelector?.('[id$="-size-number"]')),
    scrub: !!box && !!box.querySelector('#lnr-fontsize-scrub'),
    flex: cs ? [cs.flexGrow, cs.flexShrink, cs.flexBasis] : null,
    clip: f.scrollWidth > f.clientWidth + 1, w: Math.round(f.clientWidth) };
});
/* 라이너 글(곡선 textPath · 거울 .tb-liner) computed font-size 지문 */
const linerFont = (page) => page.evaluate(() => { const b = window.__ccT; return [...b.querySelectorAll('svg text, svg textPath, .tb-liner')].map((e) => getComputedStyle(e).fontSize + '|' + (e.getAttribute('font-size') || '')).join(';'); });

test('Z1·Z2·Z3 라이너 글자 크기 = Typography Font 줄 크기 자리 · 끌기 그대로 · 좁은 상자 숫자 안 잘림', async ({ page }) => {
  const errs = await openBlock(page, ...LINER);
  const r = await where(page);
  console.log('Z', JSON.stringify(r));
  expect.soft(r.all, '★#lnr-fontsize 하나').toBe(1);
  expect.soft({ inTypo: r.inTypo, inCurve: r.inCurve, vis: r.vis, afterStd: r.afterStd }, '★Typography(Design) 표준 크기 칸 바로 뒤 · Curve 0 · 보임').toEqual({ inTypo: true, inCurve: false, vis: true, afterStd: true });
  expect.soft(r.scrub, '[지킴] 끌기 손잡이 #lnr-fontsize-scrub 같은 상자').toBe(true);
  expect.soft(r.flex, '★상자 flex 2 1 0(미카사 107)').toEqual(['2', '1', '0px']);
  expect.soft(r.clip, '★크기 칸 숫자 안 잘림').toBe(false);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('Z4 크기 바꾸면 라이너 글 크기 바뀜(Design 칸에서)', async ({ page }) => {
  const errs = await openBlock(page, ...LINER);
  const f = page.locator('#lnr-fontsize');
  await expect(f, '★Design 보기에서 크기 칸 보임').toBeVisible({ timeout: 5000 });
  const a = await linerFont(page), v = Number(await f.inputValue()) || 24;
  await f.fill(String(v + 8)); await f.press('Enter');
  await expect.poll(() => linerFont(page), { message: '[지킴] 크기 바꾸면 라이너 글 computed 바뀜' }).not.toBe(a);
  expect(errs, errs.join(' | ')).toEqual([]);
});
