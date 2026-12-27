/* U403 스티커 W/H «곧 지원» 화면 탐침(지디 261227 · 판 전에 잼 · 탑)
 *   깃발 켬 · 62·63·65·66 Design: Layout 절 보이나 · 그 절 안 보이는 숫자칸(id·disabled) · 보이는 «곧 지원» 글 · 보이는 산(켜진) 컨트롤 수
 *   판정 없음(찍기만) — 보이면 hidden+not · 안 보이면 not 만 · 산 컨트롤 0 이면 layout 절 덧 빼기 */
const { test } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
for (const n of ['62', '63', '65', '66']) test(`W ${n} Layout 화면`, async ({ page }) => {
  test.setTimeout(90000); await boot(page); await openBlock(page, n);
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const o = await page.evaluate(() => { const vis = (e) => { const b = e?.getBoundingClientRect(); return !!b && b.width > 0 && b.height > 0; };
    const secs = [...document.querySelectorAll('#panel-right .prop-section')].filter((s) => /layout/i.test(s.dataset.sec || '') || /^\s*Layout\b/.test(s.querySelector('.prop-sec-title, .prop-section-title, summary, h4')?.textContent || ''));
    return secs.map((s) => { const ctl = [...s.querySelectorAll('input, select, button, textarea')].filter(vis);
      return { sec: s.dataset.sec || '', vis: vis(s), nums: ctl.filter((c) => c.matches('input')).map((c) => ({ id: c.id, cls: c.className, dis: c.disabled, ro: c.readOnly, max: c.getAttribute('max'), aria: c.getAttribute('aria-label') || '', why: (c.closest('[data-why]')?.dataset.why || c.title || c.closest('[title]')?.title || '').slice(0, 40), rid: c.closest('[data-rid]')?.dataset.rid || '', dimmed: !!c.closest('.is-dim, [data-dim], .prop-dim, [aria-disabled="true"]') })), soonEls: [...s.querySelectorAll('*')].filter((e) => vis(e) && e.children.length === 0 && /곧 지원/.test(e.textContent + (e.title || ''))).map((e) => `${e.tagName}#${e.id}.${String(e.className).slice(0, 30)}`).slice(0, 6),
        live: ctl.filter((c) => !c.disabled && !c.matches('.prop-sec-toggle, .prop-section-fold, [data-fold]')).map((c) => c.id || c.className).slice(0, 12),
        soon: [...s.querySelectorAll('*')].filter((e) => vis(e) && e.children.length === 0 && /곧 지원/.test(e.textContent + (e.title || ''))).length,
        rids: [...new Set([...s.querySelectorAll('[data-rid]')].filter(vis).map((r) => r.dataset.rid))] }; }); });
  console.log(`[wh ${n}] ${JSON.stringify(o)}`);
});
