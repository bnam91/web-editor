/* find-by-text-n3.dom.spec.js — N3 _panel-frame:182 «절 제목 글로 Component 가름» 빨 시험(f4 · s0pos P13 짝 · 지디 최종 · 실앱채점2 XCHECK-find-by-text · 앱 0)
 *   페이지 패널 Layout Guide 절 제목·data-sec-state 글을 바꾼 뒤 refreshPanelTabs → Component 탭 흐림 그대로 · Design 에서 그 절 보임
 *   ★옛(제목 글 가름 · 17cf3f7bf) = 빨(이름 바뀐 절이 Component 로 넘어가 Design 에서 숨음) · 고친 뒤(절 인자 tab:'design' → data-sec-tab) = 초 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

test('N3 페이지 Layout Guide 절 = 제목 글 바뀌어도 Design 몫(Component 탭 흐림 그대로 · Design 보임)', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  await bootApp(page);
  await page.evaluate(() => { window.deselectAll?.(); window.showPageProperties?.(); }); await raf(page);
  const pre = await page.evaluate(() => { const s = [...document.querySelectorAll('#panel-right .prop-section[data-sec="special"]')]
      .find((x) => (x.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent || '').trim() === 'Layout Guide');
    const t = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
    return { has: !!s, vis: !!s?.getClientRects().length, tabOff: t ? t.getAttribute('aria-disabled') : 'no-tabs' }; });
  expect(pre.has, '[전제] 페이지 Layout Guide 절 있음').toBe(true);
  expect(pre.vis, '[전제] 처음엔 Design 에서 보임').toBe(true);
  const r = await page.evaluate(() => {
    const s = [...document.querySelectorAll('#panel-right .prop-section[data-sec="special"]')].find((x) => (x.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent || '').trim() === 'Layout Guide');
    s.querySelector(':scope > .prop-sec-head .prop-sec-title-text').textContent = 'Renamed Guide';   // 글만 바꿈(번역·이름 고침 흉내)
    if (s.dataset.secState) s.dataset.secState = s.dataset.secState.replace('Layout Guide', 'Renamed Guide');
    window.refreshPanelTabs?.();
    const t = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
    return { vis: !!s.getClientRects().length, tabOff: t ? t.getAttribute('aria-disabled') : 'no-tabs' };
  });
  await raf(page);
  expect.soft(r.tabOff, '★Component 탭 흐림 그대로(이름 바뀐 Layout Guide 가 Component 로 안 넘어감)').toBe(pre.tabOff);
  expect.soft(r.vis, '★Design 에서 그 절 보임').toBe(true);
});
