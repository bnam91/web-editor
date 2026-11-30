/* page-layout-guide-306-307.dom.spec.js — 현빈 11388 · 시트 0.9.13 306·307(탑 실측 판 4689b2140 · 바닥 train 48ed1c272)
 *   306 PAGE-LAYOUT-GUIDE-COLS-DISABLED-WHY-01 — 칼럼·거터 줄이 «패딩 비주얼» 밑에 있어 패딩 것처럼 보였고, 그리드 가이드를 끄면 까닭 없이 잠김만
 *       ⇒ 그 줄 = 그리드 가이드 색 줄 «바로 밑» · 그리드 가이드 꺼짐이면 숨김
 *   307 PAGE-LAYOUT-GUIDE-SPACING-01 — 줄 틈 6·0·6·0 들쭉날쭉(색 칸이 .prop-row 밖이라 아래 여백 0) · 칼럼 줄만 211(다른 줄 183)
 *       ⇒ 모든 줄 틈 = 표준 6 · 칼럼 줄도 절 몸 폭(183)
 * 빨강 기대: 48ed1c272 = L1·L2·L3 빨강 3. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function openPage(page, on) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties(); });
  await page.waitForSelector('#page-grid-on', { state: 'attached' });
  await page.evaluate((on) => { const e = document.getElementById('page-grid-on'); e.checked = on; e.dispatchEvent(new Event('change', { bubbles: true })); }, on);
  return errs;
}
/* 절 몸의 «줄» = 보이는 .prop-row 와 .prop-row 밖 색 칸(둘 다 한 줄 높이) — 줄 안 색 칸은 그 줄로 센다 */
const rows = (page) => page.evaluate(() => {
  const body = document.querySelector('.prop-section[data-sec-state="special:Layout Guide"] > .prop-sec-body');
  const els = [...body.querySelectorAll('.prop-row, .prop-color-field')].filter((e) => e.getClientRects().length && !e.parentElement.closest('.prop-row'));
  return { bodyW: body.getBoundingClientRect().width,
    rows: els.map((e) => { const b = e.getBoundingClientRect(); return { id: e.id || (e.querySelector('[id]')?.id ?? e.className), top: b.top, bottom: b.bottom, w: b.width, sw: e.scrollWidth, cw: e.clientWidth }; }) };
});

test('L1 306 칼럼·거터 줄 = 그리드 가이드 색 줄 바로 밑(패딩 비주얼 위)', async ({ page }) => {
  const errs = await openPage(page, true);
  const { rows: r } = await rows(page);
  const ids = r.map((x) => x.id);
  const iOn = ids.indexOf('page-grid-on');
  expect(iOn, `[전제] 그리드 가이드 체크 줄 · 줄 ${ids.join(' · ')}`).toBeGreaterThanOrEqual(0);
  /* ★기대 바뀜(305 ⓑ 현빈 11-30) — 색 칸이 체크 줄 안으로(따로 색 줄 없음) → 체크 줄 바로 다음 = 칼럼 줄 */
  expect(await page.evaluate(() => !!document.getElementById('page-grid-on').closest('.prop-row').querySelector('#page-grid-color')), `[전제] 그리드 가이드 색 칸 = 체크 줄 안 · 줄 ${ids.join(' · ')}`).toBe(true);
  expect(ids[iOn + 1], `★306 그리드 가이드 줄 다음 = 칼럼 줄 · 줄 ${ids.join(' · ')}`).toBe('page-grid-opts');
  expect(ids.indexOf('page-grid-opts'), '★306 칼럼 줄이 패딩 비주얼보다 위').toBeLessThan(ids.findIndex((id) => id === 'page-pad-hint-on'));
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L2 306 그리드 가이드 꺼짐 = 칼럼·거터 줄 숨김 · 켜면 다시 보임', async ({ page }) => {
  const errs = await openPage(page, false);
  const vis = () => page.evaluate(() => document.getElementById('page-grid-opts').getClientRects().length > 0);
  expect(await vis(), '★306 꺼짐인데 칼럼·거터 줄이 보인다(까닭 없는 잠김)').toBe(false);
  await page.evaluate(() => { const e = document.getElementById('page-grid-on'); e.checked = true; e.dispatchEvent(new Event('change', { bubbles: true })); });
  expect(await vis(), '[양성대조] 켜면 보인다').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L3 307 줄 틈 모두 6 · 줄 폭 모두 절 몸 폭 · 넘침 0', async ({ page }) => {
  const errs = await openPage(page, true);
  const { bodyW, rows: r } = await rows(page);
  const gaps = r.slice(1).map((x, i) => Math.round((x.top - r[i].bottom) * 10) / 10);
  const std = await page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('page-grid-on').closest('.prop-row')).marginBottom));
  expect(std, '[전제] 표준 줄 틈').toBeGreaterThan(0);
  expect(gaps.every((g) => Math.abs(g - std) <= 0.5), `★307 줄 틈 ${gaps.join(' · ')} (표준 ${std})`).toBe(true);
  expect(r.map((x) => Math.round(x.w)), `★307 줄 폭(절 몸 ${bodyW})`).toEqual(r.map(() => Math.round(bodyW)));
  expect(r.filter((x) => x.sw > x.cw).map((x) => x.id), '넘침(잘림) 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
