/* U403 A13 진단(대성 261227 청): 13 liner 켬 패널에서 #lnr-fontsize 실제 자리 — 절·가장 가까운 [data-rid]·.slot data-k·덮개(shell) 사슬 · weight-size 0-1 칸 안 무엇 · 판정 없음 */
const { test } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
test.use({ viewport: { width: 1440, height: 900 } });
test('A13 #lnr-fontsize 자리', async ({ page }) => {
  test.setTimeout(90000); await boot(page); await openBlock(page, '13');
  const r = await page.evaluate(() => {
    const all = [...document.querySelectorAll('#panel-right #lnr-fontsize')];
    const where = (e) => { const ch = []; for (let a = e; a && a.id !== 'panel-right' && ch.length < 12; a = a.parentElement) ch.push(a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + (a.dataset.rid ? `[rid=${a.dataset.rid}]` : '') + (a.dataset.k ? `[k=${a.dataset.k}]` : '') + (a.dataset.sec ? `[sec=${a.dataset.sec}]` : '') + (a.hasAttribute('data-std-shell') ? '[shell]' : '') + (a.classList.length ? '.' + [...a.classList].slice(0, 2).join('.') : ''));
      return { vis: !!e.getClientRects().length, sec: e.closest('[data-sec]')?.dataset.sec, rid: e.closest('[data-rid]')?.dataset.rid, k: e.closest('[data-k]')?.dataset.k, chain: ch.join(' < ') }; };
    const ws = document.querySelector('#panel-right .prop-section[data-sec="typography"] .prop-std [data-rid="weight-size"]');
    const s01 = ws && ws.querySelector('.slot[data-k$="0-1"]');
    return { n: all.length, at: all.map(where), ws: !!ws, wsKeep: ws && ws.hasAttribute('data-std-keep-old'), s01: s01 && { k: s01.dataset.k, empty: 'stdEmpty' in s01.dataset, skel: 'stdSkel' in s01.dataset, kids: s01.children.length, html: s01.innerHTML.slice(0, 200) },
      wsHtml: ws && ws.outerHTML.slice(0, 1500), slots: ws ? [...ws.querySelectorAll('.slot')].map((x) => ({ k: x.dataset.k, keys: Object.keys(x.dataset), kids: x.children.length, ids: [...x.querySelectorAll('[id]')].map((y) => y.id).slice(0, 4) })) : [],
      fsParents: all[0] ? [all[0].parentElement, all[0].parentElement?.parentElement, all[0].parentElement?.parentElement?.parentElement].map((x) => x && String(x.className)) : [],
      ls: (() => { const e = document.querySelector('#panel-right #lnr-letterspacing'); return e && e.closest('[data-k]')?.dataset.k; })() };
  });
  console.log(`[a13where] ${JSON.stringify(r)}`);
});
