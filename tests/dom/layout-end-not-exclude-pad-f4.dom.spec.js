/* layout-end-not-exclude-pad-f4.dom.spec.js — Design 묶음 절 차례 = size → padding → layout(«Exclude padding» 이 Layout 끝에 안 옴 · 지디 마지막 판 261213 · 탑) · f4 · 빨 먼저 · 앱 0 · 바탕 335b6d1b8
 *   31 card · 41 cert(격자 · 스택) · 44 laurel · 46 radial = 빨(지금 size → layout → padding) · 37 infographic = 대조(이미 SECTION_ORDER_EXCEPT.grid · 초)
 *   자 = 보이는 Design 절(data-sec) 중 size·padding·layout 셋의 DOM 차례 · padding 절이 없는 상태면 «padding 앞에 layout 없음»만(패딩 제외가 안 뜨는 상태 = 차례만 봄 · s0pos)
 *   고칠 손 = s0pos 0706da557(_section-spec 이름 붙인 키 padBeforeLayout = grid 와 같은 규칙 · 네 패널 renderPanel panel:'padBeforeLayout' · 지디 (가) 261213) */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const order = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].filter((s) => s.getClientRects().length)
  .map((s) => s.dataset.sec).filter((k) => ['size', 'padding', 'layout'].includes(k)));
const CASES = [['31', 'addCanvasBlock()', 'canvas-block'], ['41 grid', 'addCertBlock()', 'cert-block', 'grid'], ['41 stack', 'addCertBlock()', 'cert-block', 'stack'],
  ['44', 'addLaurelBlock()', 'laurel-block'], ['46', 'addRadialBlock()', 'radial-block'], ['37 [대조]', 'addInfographicBlock()', 'grid-block']];
for (const [n, add, cls, mode] of CASES) {
  test(`${n} — Design 절 차례 size → padding → layout`, async ({ page }) => {
    await openBlock(page, add, cls);
    if (mode) {
      await page.evaluate((m) => { const s = document.getElementById('crt-mode'); if (s && s.value !== m) { s.value = m; s.dispatchEvent(new Event('change', { bubbles: true })); } }, mode);
      await expect.poll(() => page.evaluate(() => window.__gT.dataset.mode || document.getElementById('crt-mode')?.value), { message: `[전제] 41 모드 ${mode}` }).toBe(mode);
    }
    await rpTab(page, 'design'); await raf(page);
    const o = await order(page);
    console.log(n, o.join(' → '));
    expect(o.includes('layout'), `[전제] ${n} Layout 절 있음`).toBe(true);
    expect.soft(o, `★${n} 차례 = size → padding → layout`).toEqual(['size', 'padding', 'layout'].filter((k) => o.includes(k)));
  });
}

/* ★옛 그리드 바이트 무변(지디 (가) OK 261213 · padBeforeLayout 키 = grid 와 같은 규칙 · 이름 grid 그대로) — 29·37 Design 절 data-order = «grid+std» 그대로(c7 바탕 _c7-allow 29 dataOrder 와 같은 값) */
for (const [n, add, cls] of [['29', 'addGridBlock()', 'grid-block'], ['37', 'addInfographicBlock()', 'grid-block']]) {
  test(`${n} 옛 그리드 — Layout 절 data-order = grid+std 그대로`, async ({ page }) => {
    await openBlock(page, add, cls); await rpTab(page, 'design'); await raf(page);
    const d = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec="layout"]')].filter((s) => s.getClientRects().length).map((s) => s.getAttribute('data-order')));
    expect(d.length, `[전제] ${n} Layout 절 하나`).toBe(1);
    expect(d[0], `★${n} data-order 이름 = grid+std 무변`).toBe('grid+std');
  });
}
