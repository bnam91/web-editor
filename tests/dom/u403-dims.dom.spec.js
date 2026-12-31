/* U403 스티커·주석 dimensions 칸 받는 자 + 60·주석 비율 단추 탐침(지디 261227 · 탑-b 90ccc4ae9 · 탑 · 안 돎)
 *   D1 켬: 칸이 Layout [data-rid=dimensions] 줄 안·보임·rest 밖(그림 판 전용 칸은 있으면만) · D2 첫 숫자칸 값 바꾸면 블럭 바뀜·다시 그린 뒤 값 유지 · D3 끔: 칸 보임(옛 길)
 *   R 탐침(60·주석 · 켬·끔): Layout 절 비율 단추(aria/id/class 에 ratio·chain·Lock·비율) 보임·disabled 를 처음 + 너비 모드 select 옵션마다 찍음 = «늘 막힘» 확인용(판정 안 함)
 *   ★음성 = blk57(3b7740ee6 · 칸 rest 안) — D1 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const CASES = [{ n: '59', ids: ['stk-size-num'] }, { n: '61', ids: ['stk-icon-size-num'] }, { n: '64', ids: ['stk-hl-w-num', 'stk-hl-h-num', 'stk-hl-ratio'] }, { n: '73', ids: ['stk-count-size-num'] },
  { n: '60', ids: ['stk-t-boxw-num', 'stk-t-boxw-mode', 'stk-t-h-auto'], mode: 'stk-t-boxw-mode', rid: { 'stk-t-boxw-mode': 'stk-t-boxw-mode' } }, { n: 'x:showAnnotationProperties', ids: ['annot-label-w', 'annot-label-w-mode'], opt: ['annot-img-size-num'], mode: 'annot-label-w-mode' }];
const where = (page, ids) => page.evaluate((ids) => ids.map((id) => { const e = document.getElementById(id); const b = e?.getBoundingClientRect();
  return { id, found: !!e, vis: !!b && b.width > 0 && b.height > 0, rid: e?.closest('[data-rid]')?.dataset.rid || '', rest: !!e?.closest('.prop-std-rest'), val: e?.value }; }), ids);
const ratio = (page) => page.evaluate(() => { const vis = (e) => { const b = e?.getBoundingClientRect(); return !!b && b.width > 0 && b.height > 0; };
  return [...document.querySelectorAll('#panel-right button, #panel-right [role="button"]')].filter((b) => /ratio|chain|lock|비율/i.test(`${b.id} ${b.className} ${b.getAttribute('aria-label') || ''} ${b.title || ''}`))
    .map((b) => `${b.id || b.getAttribute('aria-label') || b.className}${vis(b) ? '' : '(안보임)'}${b.disabled || b.getAttribute('aria-disabled') === 'true' ? '(막힘)' : '(산)'}${b.closest('.prop-std-rest') ? '[rest]' : ''}${b.closest('[data-rid]') ? `[${b.closest('[data-rid]').dataset.rid}]` : ''}`); });
const design = (page) => page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click());
for (const c of CASES) for (const on of [true, false]) test(`DIM ${on ? '켬' : '끔'} ${c.n}`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, c.n);
  const bid = await page.evaluate(() => document.querySelector('#canvas .selected[id]')?.id || '');
  const resel = async () => { await page.evaluate((id) => window.selectBlock(id), bid); await settle(page); await design(page); await settle(page); };
  if (!on) await page.evaluate(() => Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }));
  await resel();
  const w = await where(page, [...c.ids, ...(c.opt || [])]); const req = w.slice(0, c.ids.length), opt = w.slice(c.ids.length).filter((x) => x.found && x.vis);
  console.log(`[dim ${on ? '켬' : '끔'} ${c.n}] ${JSON.stringify(w)}`);
  if (on) expect.soft([...req, ...opt].every((x) => x.found && x.vis && (c.rid?.[x.id] ? x.rid === c.rid[x.id] : /^dimensions(-w)?$/.test(x.rid)) && !x.rest), `★D1 켬 칸 = dimensions(-w) 줄 안(60 모드 = 제 줄 stk-t-boxw-mode · f7 459a4ee6e)·보임·rest 밖 ${JSON.stringify(w)}`).toBe(true);
  else expect.soft(req.every((x) => x.found && x.vis), `★D3 끔 칸 보임 ${JSON.stringify(req)}`).toBe(true);
  if (c.mode) { const r0 = await ratio(page); const opts = await page.evaluate((m) => [...(document.getElementById(m)?.options || [])].map((o) => o.value), c.mode); const seen = [`처음 ${JSON.stringify(r0)}`];
    for (const v of opts) { await page.evaluate(([m, v]) => { const e = document.getElementById(m); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, [c.mode, v]); await resel(); seen.push(`${c.mode}=${v} ${JSON.stringify(await ratio(page))}`); }
    console.log(`[dim 비율 ${on ? '켬' : '끔'} ${c.n}] ${seen.join(' · ')}`); await resel(); }
  const nid = req.find((x) => x.found && /-num$|annot-label-w$/.test(x.id))?.id;
  if (nid) { const before = await page.evaluate((id) => document.getElementById(id).outerHTML, bid); const v0 = Number((await where(page, [nid]))[0].val || 0), nv = Math.max(v0, 100) + 11;   // 자동 너비 칸 = 빈 값 · 최솟값(20·24) 밑을 치면 앱이 올림 → 첫 판 60·주석 D2 빨 = 내 자 탓
    await page.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [nid, nv]); await settle(page); await resel();
    const after = await page.evaluate((id) => document.getElementById(id).outerHTML, bid); const v1 = (await where(page, [nid]))[0].val;
    console.log(`[dim 바꿈 ${on ? '켬' : '끔'} ${c.n}] ${nid} ${v0}→${nv} · 블럭 바뀜 ${before !== after} · 다시 그린 뒤 ${v1}`);
    expect.soft(before !== after && String(v1) === String(nv), `★D2 ${nid} 바꾸면 블럭 바뀜·값 유지 ${v1}/${nv}`).toBe(true); }
  expect(errs, errs.join(' | ')).toEqual([]);
});
