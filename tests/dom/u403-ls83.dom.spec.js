/* U403 blk59 받는 자(탑-b 8e8c1edc4 · 대성 4ebb904 · 탑 · 안 돎)
 *   L1 켬 60: 글자 간격 칸(stk-typo-ls-col · 그 안 숫자칸)이 Typography [data-rid=letter-spacing] 줄 안·보임·rest 밖 · L2 숫자칸 바꾸면 블럭 바뀜·다시 그린 뒤 값 유지 · 끔 = 칸 보임
 *   T1 켬 83: template 절 안 보임(두 탭) · T2 Position 머리 = 보이는 산 단추가 접기뿐(align-target·ial 0) · 끔 83 = 찍기만
 *   ★음성 = blk58(0f6986c34) — L1(rest 안)·T1(template 보임) 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const tab = (page, t) => page.evaluate((t) => document.querySelector(`#panel-right [data-rp-tab="${t}"]`)?.click(), t);
for (const on of [true, false]) {
  test(`LS ${on ? '켬' : '끔'} 60`, async ({ page }) => {
    test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '60');
    const bid = await page.evaluate(() => document.querySelector('#canvas .selected[id]')?.id || '');
    const resel = async () => { await page.evaluate((id) => window.selectBlock(id), bid); await settle(page); await tab(page, 'design'); await settle(page); };
    if (!on) await page.evaluate(() => Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }));
    await resel();
    const at = () => page.evaluate(() => { const c = document.getElementById('stk-typo-ls-col'); const n = c?.querySelector('input[type="number"]') || document.getElementById('stk-typo-ls-number'); const b = n?.getBoundingClientRect();
      return { col: !!c, num: n?.id || '', vis: !!b && b.width > 0 && b.height > 0, rid: (c || n)?.closest('[data-rid]')?.dataset.rid || '', rest: !!(c || n)?.closest('.prop-std-rest'), val: n?.value }; });
    const a = await at(); console.log(`[ls ${on ? '켬' : '끔'}] ${JSON.stringify(a)}`);
    if (on) expect.soft(a.num && a.vis && a.rid === 'letter-spacing' && !a.rest, `★L1 켬 글자 간격 칸 = letter-spacing 줄 안·rest 밖 ${JSON.stringify(a)}`).toBe(true);
    else expect.soft(a.num && a.vis, `★L3 끔 칸 보임 ${JSON.stringify(a)}`).toBe(true);
    if (a.num) { const before = await page.evaluate((id) => document.getElementById(id).outerHTML, bid); const nv = Number(a.val || 0) + 3;
      await page.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [a.num, nv]); await settle(page); await resel();
      const after = await page.evaluate((id) => document.getElementById(id).outerHTML, bid), v1 = (await at()).val; console.log(`[ls 바꿈 ${on ? '켬' : '끔'}] ${a.val}→${nv} · 블럭 바뀜 ${before !== after} · 다시 그린 뒤 ${v1}`);
      expect.soft(before !== after && Number(v1) === nv, `★L2 글자 간격 바꾸면 블럭 바뀜·값 유지 ${v1}/${nv}`).toBe(true); }
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`T 83 ${on ? '켬' : '끔'}`, async ({ page }) => {
    test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '83');
    const bid = await page.evaluate(() => document.querySelector('#canvas .selected[id]')?.id || '');
    if (!on) await page.evaluate(() => Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }));
    const look = () => page.evaluate(() => { const vis = (e) => { const b = e?.getBoundingClientRect(); return !!b && b.width > 0 && b.height > 0; };
      const tpl = [...document.querySelectorAll('#panel-right .prop-section[data-sec="template"]')].filter(vis).length;
      const pos = document.querySelector('#panel-right .prop-section[data-sec="position"]');
      const head = pos ? [...pos.querySelectorAll('.prop-sec-head button, .prop-section-head button, summary button, [class*="head"] button')].filter((b) => vis(b) && !b.disabled && !b.closest('.prop-sec-body')).map((b) => b.id || b.getAttribute('aria-label') || b.className) : null;
      return { tpl, head }; });
    const out = {};
    for (const t of ['design', 'component']) { await page.evaluate((id) => window.selectBlock(id), bid); await settle(page); await tab(page, t); await settle(page); out[t] = await look(); }
    console.log(`[t83 ${on ? '켬' : '끔'}] ${JSON.stringify(out)}`);
    if (on) { expect.soft(out.design.tpl + out.component.tpl, `★T1 켬 83 template 절 안 보임 ${JSON.stringify(out)}`).toBe(0);
      const h = out.design.head || out.component.head || []; expect.soft(h.every((x) => /collapse|fold|접/i.test(x)), `★T2 켬 83 Position 머리 = 접기만 ${JSON.stringify(h)}`).toBe(true); }
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
