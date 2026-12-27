/* U403 스티커 W/H 꺼진 칸 숨김 받는 자(지디 261227 62~66 ①②③ · 탑-b c08d2d69b · 대성 hideEmptyRows 모듈 줄·hideEmptySecs · 탑 · 안 돎)
 *   깃발 켬 · 62·63·65·66 Design: H1 보이는 W/H 숫자칸(aria Width/Height) 0 · H2 Layout 절 = 숨음(빈 껍데기 줄·빈 절 규칙) 또는 보이면 산 컨트롤 ≥1
 *   깃발 끔 = H3 W/H 숫자칸 보임(옛 꼴 그대로 · 바이트는 끔 탐침)
 *   ★음성 = blk56(6663a05a2 · W/H readOnly «곧 지원» 보임) — H1 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const look = (page) => page.evaluate(() => { const vis = (e) => { const b = e?.getBoundingClientRect(); return !!b && b.width > 0 && b.height > 0; };
  const wh = [...document.querySelectorAll('#panel-right input')].filter((i) => vis(i) && /^(Width|Height)$/.test(i.getAttribute('aria-label') || '')).map((i) => `${i.getAttribute('aria-label')}${i.readOnly ? '(ro)' : ''}`);
  const lay = [...document.querySelectorAll('#panel-right .prop-section')].filter((s) => /^\s*Layout\s*$/.test(s.querySelector('.prop-sec-title, .prop-section-title, summary, h4')?.textContent || ''));
  const secs = lay.map((s) => ({ vis: vis(s), hidden: s.hidden, live: [...s.querySelectorAll('input, select, textarea, button')].filter((c) => vis(c) && !c.disabled && !c.readOnly && !c.closest('.prop-sec-head, .prop-section-head, summary') && !c.matches('.ui-fold, .ui-lay-slide')).map((c) => c.id || c.getAttribute('aria-label') || c.className).slice(0, 8) }));
  return { wh, secs }; });
for (const n of ['62', '63', '65', '66']) {
  test(`H 켬 ${n} W/H 0`, async ({ page }) => {
    test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
    await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
    const o = await look(page); console.log(`[whr 켬 ${n}] ${JSON.stringify(o)}`);
    expect.soft(o.wh, `★H1 켬 보이는 W/H 숫자칸 0 ${JSON.stringify(o)}`).toEqual([]);
    expect.soft(o.secs.every((s) => !s.vis || s.live.length > 0), `★H2 Layout 절 = 숨음 또는 산 컨트롤 있음(빈 절 0) ${JSON.stringify(o.secs)}`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`H 끔 ${n} W/H 옛 꼴`, async ({ page }) => {
    test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
    const id = await page.evaluate(() => document.querySelector('#canvas .selected[id]')?.id || '');
    await page.evaluate((id) => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }); window.selectBlock(id); }, id); await settle(page);
    await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
    const o = await look(page); console.log(`[whr 끔 ${n}] ${JSON.stringify(o)}`);
    expect.soft(o.wh.length, `★H3 끔 = W/H 숫자칸 옛 꼴 그대로 보임 ${JSON.stringify(o)}`).toBe(2);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
