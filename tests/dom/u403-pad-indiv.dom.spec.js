/* U403 60·주석 패딩 칸 = indiv-pad 줄에(지디 261227 75 선례 · 탑-b sticker.js 다리 · 탑 · 안 돎)
 *   깃발 켬: P1 그 칸이 Layout 절 [data-rid="indiv-pad"] 줄 안·보임·rest 밖 · P2 값 바꾸면(change) 블럭 패딩 바뀜(다시 그린 뒤 칸 값 유지)
 *   깃발 끔: P3 칸 보임·값 바꾸면 블럭 바뀜(옛 길 그대로)
 *   ★음성 = blk57(3b7740ee6) — 칸이 .prop-std-rest 안(stk-text-pad-section · ui-lay-slot) → P1 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const CASES = [{ n: '60', ids: ['stk-t-pad-x-num', 'stk-t-pad-y-num'] }, { n: 'x:showAnnotationProperties', ids: ['annot-label-pad-num'] }];
const where = (page, ids) => page.evaluate((ids) => ids.map((id) => { const e = document.getElementById(id); const b = e?.getBoundingClientRect();
  return { id, found: !!e, vis: !!b && b.width > 0 && b.height > 0, rid: e?.closest('[data-rid]')?.dataset.rid || '', rest: !!e?.closest('.prop-std-rest'), val: e?.value }; }), ids);
const padOf = (page) => page.evaluate(() => { const b = document.querySelector('#canvas .selected[id]'); const t = b && (b.querySelector('[class*="label"], [class*="text"]') || b); const cs = t && getComputedStyle(t); return `ds ${b?.dataset.padX ?? '-'}/${b?.dataset.padY ?? '-'} · css ${cs ? `${cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft}` : ''}`; });   // 글 스티커 = dataset.padX/Y 로 다시 그림(prop-sticker.js:603 · CSS 패딩 0) · 주석 = CSS 패딩
const setVal = (page, id, v) => page.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
for (const c of CASES) for (const on of [true, false]) test(`PAD ${on ? '켬' : '끔'} ${c.n}`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, c.n);
  const bid = await page.evaluate(() => document.querySelector('#canvas .selected[id]')?.id || '');
  if (!on) await page.evaluate((id) => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }); window.selectBlock(id); }, bid);
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const w = await where(page, c.ids); console.log(`[pad ${on ? '켬' : '끔'} ${c.n}] ${JSON.stringify(w)}`);
  if (on) expect.soft(w.every((x) => x.found && x.vis && x.rid === 'indiv-pad' && !x.rest), `★P1 켬 칸 = indiv-pad 줄 안·보임·rest 밖 ${JSON.stringify(w)}`).toBe(true);
  else expect.soft(w.every((x) => x.found && x.vis), `★P3 끔 칸 보임 ${JSON.stringify(w)}`).toBe(true);
  const id = c.ids[0], before = await padOf(page), nv = Number(w[0].val || 0) + 7;
  await setVal(page, id, nv); await settle(page);
  await page.evaluate((id) => window.selectBlock(id), bid); await settle(page);
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const after = await padOf(page), w2 = await where(page, [id]); console.log(`[pad ${on ? '켬' : '끔'} ${c.n} 바꿈] ${before} → ${after} · 칸 ${w2[0].val}`);
  expect.soft(after !== before && String(w2[0].val) === String(nv), `★P2 칸 바꾸면 블럭 패딩 바뀜·다시 그린 뒤 값 유지 ${before} → ${after} · ${w2[0].val}/${nv}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
