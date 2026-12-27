/* U403 스티커 Fill color 덩이 → 칸 받는 자(탑-b 2d5e1ee70 · 탑 · 안 돎)
 *   F1 켬: <p>-hex 색 필드가 Fill 절 [data-rid=color] 줄 안·보임·rest 밖 · F2 hex 바꾸면 블럭 바뀜·다시 그린 뒤 hex 유지 · F3 끔: 색 필드 보임·바꾸면 블럭 바뀜(옛 길)
 *   60 덧 F4: 켬 눈 stk-t-fill-eye 가 color 줄 안·산 · 누르면 블럭 바뀜
 *   ★음성 = blk57(3b7740ee6 · 덩이째 rest) — F1 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const CASES = [['59', 'stk-bg'], ['73', 'stk-bg'], ['60', 'stk-t-bg', 'stk-t-fill-eye'], ['61', 'stk-icon-color'], ['63', 'stk-hlb-color'], ['64', 'stk-hl-color'], ['65', 'stk-arrow-color']];
const at = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); const b = e?.getBoundingClientRect();
  return { id, found: !!e, vis: !!b && b.width > 0 && b.height > 0, rid: e?.closest('[data-rid]')?.dataset.rid || '', sec: e?.closest('.prop-section')?.dataset.sec || '', rest: !!e?.closest('.prop-std-rest'), dis: !!e?.disabled, val: e?.value }; }, id);
for (const [n, p, eye] of CASES) for (const on of [true, false]) test(`FC ${on ? '켬' : '끔'} ${n}`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
  const bid = await page.evaluate(() => document.querySelector('#canvas .selected[id]')?.id || '');
  const resel = async () => { await page.evaluate((id) => window.selectBlock(id), bid); await settle(page); await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page); };
  if (!on) await page.evaluate(() => Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }));
  await resel();
  const h = await at(page, `${p}-hex`); console.log(`[fc ${on ? '켬' : '끔'} ${n}] ${JSON.stringify(h)}`);
  if (on) expect.soft(h.found && h.vis && h.rid === 'color' && !h.rest, `★F1 켬 ${p}-hex = color 줄 안·보임·rest 밖 ${JSON.stringify(h)}`).toBe(true);
  else { const add = n === '60' && !h.found ? await page.evaluate(() => { const b = document.getElementById('stk-t-fill-add'); const r = b?.getBoundingClientRect(); return !!r && r.width > 0 && !b.disabled; }) : false;   // 60 끔 = 칠 없음이 기본 · ＋(stk-t-fill-add)로 붙임(blk57·58 같음 · 첫 판 F3 빨 = 내 자 탓)
    expect.soft((h.found && h.vis) || add, `★F3 끔 색 필드 보임(60 = 칠 없으면 ＋ 산) ${JSON.stringify(h)} · ＋ ${add}`).toBe(true); }
  if (h.found && h.vis) { const before = await page.evaluate((id) => document.getElementById(id).outerHTML, bid); const nv = /^#?3a7bd5$/i.test(String(h.val)) ? '#d53a7b' : '#3a7bd5';
    await page.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }, [`${p}-hex`, nv]); await settle(page); await resel();
    const after = await page.evaluate((id) => document.getElementById(id).outerHTML, bid); const v1 = (await at(page, `${p}-hex`)).val;
    console.log(`[fc 바꿈 ${on ? '켬' : '끔'} ${n}] ${h.val}→${nv} · 블럭 바뀜 ${before !== after} · 다시 그린 뒤 ${v1}`);
    expect.soft(before !== after && String(v1).replace('#', '').toLowerCase() === nv.replace('#', '').toLowerCase(), `★F2 hex 바꾸면 블럭 바뀜·값 유지 ${v1}/${nv}`).toBe(true); }
  { const er = await page.evaluate(() => { const vis = (e) => { const b = e?.getBoundingClientRect(); return !!b && b.width > 0 && b.height > 0; };   // 눈·− 탐침(지디 «늘 막힘» 음성 먼저 · 판정 안 함)
      return [...document.querySelectorAll('#panel-right .prop-section[data-sec="fill"] [id$="-eye"], #panel-right .prop-section[data-sec="fill"] [id$="-remove"]')].map((b) => `${b.id}${vis(b) ? '' : '(안보임)'}${b.disabled || b.getAttribute('aria-disabled') === 'true' ? '(막힘)' : '(산)'}${b.closest('.prop-std-rest') ? '[rest]' : ''}«${(b.title || '').slice(0, 30)}»`); });
    console.log(`[fc 눈− ${on ? '켬' : '끔'} ${n}] ${JSON.stringify(er)}`); }
  if (eye && on) { const e = await at(page, eye); const before = await page.evaluate((id) => document.getElementById(id).outerHTML, bid);
    if (e.found) { await page.click(`#${eye}`).catch(() => {}); await settle(page); }
    const after = await page.evaluate((id) => document.getElementById(id).outerHTML, bid); console.log(`[fc 눈 ${n}] ${JSON.stringify(e)} · 누른 뒤 블럭 바뀜 ${before !== after}`);
    expect.soft(e.found && e.vis && !e.dis && e.rid === 'color' && !e.rest && before !== after, `★F4 60 눈 = color 줄 안·산·누르면 바뀜 ${JSON.stringify(e)} · ${before !== after}`).toBe(true); }
  expect(errs, errs.join(' | ')).toEqual([]);
});
