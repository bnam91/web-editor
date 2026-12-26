/* U403 30 tbl-rowh-toggle 탐침(지디 261227 · 다리 탓 vs 자 탓 가름 · 탑) — 단언 없음(수만) · 깃발 켬
 *   줄 outerHTML 앞 600자 · «Column gap» 글 요소 조상 사슬 5단 · 줄 안 컨트롤 수 · 그 줄이 든 절·탭 */
const { test } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));

test('probe 30 tbl-rowh-toggle', async ({ page }) => {
  test.setTimeout(90000); await boot(page); await openBlock(page, '30');
  for (const tab of ['design', 'component']) {
    await page.evaluate((t) => document.querySelector(`#panel-right [data-rp-tab="${t}"]`)?.click(), tab); await settle(page);
    const o = await page.evaluate(() => { const r = document.querySelector('#panel-right [data-rid="tbl-rowh-toggle"]'); if (!r) return null;
      const d = (e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.dataset?.rid ? '[rid=' + e.dataset.rid + ']' : ''}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : ''}`;
      const lab = [...r.querySelectorAll('.labtxt, .prop-label, .prop-field-label')].find((e) => e.textContent.trim() === 'Column gap');
      const chain = []; for (let e = lab; e && chain.length < 6; e = e.parentElement) chain.push(d(e));
      const sec = r.closest('.prop-section'); const vis = r.getBoundingClientRect().height > 0;
      return { vis, sec: sec?.dataset.sec || sec?.id || '', ctl: r.querySelectorAll('input,select,button,textarea').length, html: r.outerHTML.slice(0, 600), chain: chain.join(' < '),
        realColGap: (() => { const c = document.getElementById('tbl-col-gap'); const rr = c?.closest('[data-rid]'); return c ? `${d(c)} in ${rr ? d(rr) : '-'}` : '없음'; })() }; });
    console.log(`[p30 ${tab}] ${JSON.stringify(o)}`);
  }
});
