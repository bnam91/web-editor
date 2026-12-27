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
    inWS: !!f.closest('.lrow[data-rid="weight-size"]'), prevSlotW: !!f.closest('.slot')?.previousElementSibling?.querySelector('#txt-font-weight'),
    unit: box?.querySelector('.prop-unit')?.textContent.trim() || '',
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
  /* ★기대 바뀜(지디 261228 · 대성 근거): 켬 판(text 기본 켬) = 표준 Font 줄 lrow[rid=weight-size] 안 · 앞 칸 .slot 에 #txt-font-weight(굵기) — txt 크기 칸(-size-number)은 라이너면 꺼짐(text.js:66 weight-size:0-1 → lnr-fontsize) · 옛 «-size-number 바로 뒤» 는 «Z1 끔» 양성이 지킴 */
  expect.soft({ inTypo: r.inTypo, inCurve: r.inCurve, vis: r.vis, inWS: r.inWS, prevSlotW: r.prevSlotW }, '★Typography(Design) 표준 Font 줄(weight-size) 안 · 앞 칸 = 굵기 · Curve 0 · 보임').toEqual({ inTypo: true, inCurve: false, vis: true, inWS: true, prevSlotW: true });
  expect.soft(r.scrub, '[지킴] 끌기 손잡이 #lnr-fontsize-scrub 같은 상자').toBe(true);
  expect.soft(r.flex, '★상자 flex 2 1 0(미카사 107)').toEqual(['2', '1', '0px']);
  expect.soft(r.clip, '★크기 칸 숫자 안 잘림').toBe(false);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

/* 양성(지디 261228): text 깃발 끔 = 옛 패널 → 옛 기대(표준 크기 칸 바로 뒤 · 손잡이·px 같은 상자) */
test('Z1 끔 — text 깃발 끔이면 옛 꼴(크기 칸 바로 뒤 · 손잡이·px 같은 상자)', async ({ page }) => {
  const errs = await openBlock(page, ...LINER);
  await page.evaluate(() => { window.dstdApply.FAMILY.text = false; window.deselectAll?.(); window.showTextProperties(window.__ccT); });
  await page.waitForFunction(() => !!document.getElementById('lnr-fontsize') && !document.querySelector('#panel-right [data-std-doc]'), null, { timeout: 10000 });
  const r = await where(page);
  console.log('Z1off', JSON.stringify(r));
  expect.soft({ inTypo: r.inTypo, inCurve: r.inCurve, afterStd: r.afterStd, scrub: r.scrub, unit: r.unit }, '[양성] 끔 = 옛 꼴').toEqual({ inTypo: true, inCurve: false, afterStd: true, scrub: true, unit: 'px' });
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

/* Z5 라이너 📌 Hug(지디 261228 켬 36 (다) 1 · 대성 292e23c97): 켬 판 = Dimensions 끝 칸의 #txt-ratio 보임·안 막힘 · 누름 = aria-pressed true + 블럭 data-hug="true"(prop-text-wireup-position.js:31) — 음성 = blk64(노드 있으나 숨음 = 빨) · 끔 판 Hug 는 «Z5 끔» 이 지킴 */
const hug = async (page) => {
  const s0 = await page.evaluate(() => { const r = document.getElementById('txt-ratio'); return { n: document.querySelectorAll('#txt-ratio').length, vis: !!r?.getClientRects().length, dis: !!r && (r.disabled || r.getAttribute('aria-disabled') === 'true'), inStd: !!r?.closest('.prop-std') && !r?.closest('.prop-std-rest'), hug0: window.__ccT.dataset.hug ?? null }; });
  if (s0.vis && !s0.dis) { await page.locator('#txt-ratio').click(); }
  const s1 = await page.evaluate(() => ({ pressed: document.getElementById('txt-ratio')?.getAttribute('aria-pressed') ?? null, hug: window.__ccT.dataset.hug ?? null }));
  return { ...s0, ...s1 };
};
test('Z5 라이너 Hug — 켬 판 Dimensions 끝 칸 #txt-ratio 보임 · 누름 = data-hug true', async ({ page }) => {
  const errs = await openBlock(page, ...LINER);
  const r = await hug(page);
  console.log('Z5', JSON.stringify(r));
  expect({ n: r.n, vis: r.vis, dis: r.dis, inStd: r.inStd, hug0: r.hug0 }, '★#txt-ratio 하나 · 보임 · 안 막힘 · 표준 줄 안 · 처음 hug 없음').toEqual({ n: 1, vis: true, dis: false, inStd: true, hug0: null });
  expect({ pressed: r.pressed, hug: r.hug }, '★누름 = aria-pressed true · 블럭 data-hug="true"').toEqual({ pressed: 'true', hug: 'true' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('Z5 끔 — text 깃발 끔이면 옛 패널 Hug 산 칸 · 누름 = data-hug true [양성]', async ({ page }) => {
  const errs = await openBlock(page, ...LINER);
  await page.evaluate(() => { window.dstdApply.FAMILY.text = false; window.deselectAll?.(); window.showTextProperties(window.__ccT); });
  await page.waitForFunction(() => !!document.getElementById('txt-ratio') && !document.querySelector('#panel-right [data-std-doc]'), null, { timeout: 10000 });
  const r = await hug(page);
  console.log('Z5off', JSON.stringify(r));
  expect({ vis: r.vis, dis: r.dis, pressed: r.pressed, hug: r.hug }, '[양성] 끔 = 옛 Hug 산 칸').toEqual({ vis: true, dis: false, pressed: 'true', hug: 'true' });
  expect(errs, errs.join(' | ')).toEqual([]);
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
