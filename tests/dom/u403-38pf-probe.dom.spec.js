/* U403 38 Profile 막힌 셋 탐침(탑-b 청 · 탑) — 단언 없음 · 깃발 켬 · Component 탭
 *   side-group·size-number·overlay 각: 태그·id·disabled·aria-disabled·가장 가까운 [data-std-dim]·[data-rid]·안 컨트롤 중 disabled 인 것 · 블럭 dataset.profileImg/profileEmoji */
const { test } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));

test('probe 38 pf', async ({ page }) => {
  test.setTimeout(90000); await boot(page); await openBlock(page, '38');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click()); await settle(page);
  const o = await page.evaluate(() => { const P = document.getElementById('panel-right');
    const d = (e) => e ? `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.dataset?.rid ? '[rid=' + e.dataset.rid + ']' : ''}${typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : ''}` : '-';
    const rows = ['mdl-pf-side-group', 'mdl-pf-size-number', 'mdl-pf-overlay'].map((id) => { const e = P.querySelector(`#${id}`); if (!e) return { id, found: false };
      const dim = e.closest('[data-std-dim]'); const rid = e.closest('[data-rid]');
      const dis = [e, ...e.querySelectorAll('input,select,button,textarea')].filter((c) => c.disabled || c.getAttribute('aria-disabled') === 'true').map((c) => `${d(c)} dis=${c.disabled} aria=${c.getAttribute('aria-disabled')}`);
      return { id, el: d(e), disabled: !!e.disabled, aria: e.getAttribute('aria-disabled'), dim: dim ? `${d(dim)} =«${dim.getAttribute('data-std-dim')}»` : null, rid: d(rid), ridAttrs: rid ? [...rid.attributes].map((a) => `${a.name}=${a.value.slice(0, 40)}`).join(' ') : '', disabledKids: dis, fieldset: e.closest('fieldset[disabled]') ? 'fieldset disabled' : '' }; });
    const ridRows = ['mdl-pf-side-group', 'mdl-pf-size-number', 'mdl-pf-overlay'].map((id) => { const r = P.querySelector(`[data-rid="${id}"]`); if (!r) return { rid: id, found: false };
      const b = r.getBoundingClientRect(); return { rid: id, el: d(r), attrs: [...r.attributes].map((a) => `${a.name}=${a.value.slice(0, 50)}`).join(' '), h: Math.round(b.height), ctl: r.querySelectorAll('input,select,button,textarea,[role="button"]').length, text: r.textContent.trim().slice(0, 40), dim: r.closest('[data-std-dim]')?.getAttribute('data-std-dim') ?? null, html: r.outerHTML.slice(0, 300) }; });
    const t = window.__u3T || document.querySelector('#canvas .modal-block'); const ds = t ? { cls: String(t.className).slice(0, 60), profileImg: t.dataset.profileImg ? `있음(${t.dataset.profileImg.length}자)` : '', profileEmoji: t.dataset.profileEmoji ?? '', variant: t.dataset.variant ?? '' } : null;
    return { rows, ridRows, ds }; });
  console.log(`[pf-probe] ${JSON.stringify(o)}`);
});
