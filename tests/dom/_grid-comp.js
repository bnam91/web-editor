/* _grid-comp.js — ② f2 켬 머리(59204886c) 뒤 그리드 시험 공용: 그 칸이 «어느 탭에 보이는가» 를 DOM 탐침으로 가려 보이게 한 뒤 돌려준다.
 *   showAny(page, sel, { want, what }) → 'current' | 'component' | 'design'
 *     ★단언: 어느 탭에도 안 보이면 빨강(탭만 바꿔 초록 ✕) · want 를 주면 그 탭에서 보이는지도 단언(U12 칸 = 'component').
 *   탭이 없는 판(f2 끔)에서는 지금 보기에서 보이면 그대로 'current'. 단언을 걷지 않는다 — 앞에 «칸이 어디 있나» 단언 하나를 더할 뿐. */
const { expect } = require('@playwright/test');
const { rpTab } = require('./_comp-tab.js');

async function showAny(page, sel, { want, what = sel } = {}) {
  const vis = () => page.evaluate((s) => { const e = document.querySelector('#panel-right ' + s) || document.querySelector(s); return !!e && e.getClientRects().length > 0; }, sel);
  await page.waitForSelector(sel, { state: 'attached', timeout: 10000 });
  const hasTabs = await page.locator('#panel-right .prop-panel-tabs [data-rp-tab]').count() > 0;
  const view = () => page.evaluate(() => document.querySelector('#panel-right .panel-body')?.getAttribute('data-rp-view') === 'component' ? 'component' : 'design');
  const here = await view();
  if (await vis()) {   // 지금 보기에서 이미 보임 — 탭을 건드리지 않는다(다시 그림·고름 상태를 흔들지 않게)
    if (want) expect(here, `★${what} — ${want} 탭에서 보인다`).toBe(want);
    return here;
  }
  const other = here === 'design' ? 'component' : 'design';
  await rpTab(page, other);
  const k = other;
  expect(await vis(), `★${what} — Design·Component 어느 탭에도 안 보인다`).toBe(true);
  if (want) expect(k, `★${what} — ${want} 탭에서 보인다`).toBe(want);
  return k;
}
module.exports = { showAny };
