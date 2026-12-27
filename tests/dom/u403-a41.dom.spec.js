/* U403 77 표 탑-b 셋째 덩이 받는 자(탑-b a41b24289 · 탑 · 안 돎) — 켬: 칸이 문서 줄([data-rid]) 안·보임·rest 밖 + 하나 바꾸면/누르면 블럭 바뀜·다시 그린 뒤 값 유지 · 끔: 칸 보임
 *   73 라벨 셋(stk-count-label-size-num·weight·stk-clabel-hex) · 60 회전·90°·뒤집기 둘(stk-t-rot-num·rot-90·flip-h/v) · 62 X/Y(stk-coin-x/y) · 주석 정렬 6([data-float-align-row] · 칸 누름)
 *   ★음성 = blk57(3b7740ee6 · 덩이째 rest) — 켬 «줄 안» 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const CASES = [
  { n: '73', sels: ['#stk-count-label-size-num', '#stk-count-label-weight', '#stk-clabel-hex'], num: '#stk-count-label-size-num' },
  { n: '60', sels: ['#stk-t-rot-num', '#stk-t-rot-90', '#stk-t-flip-h', '#stk-t-flip-v'], num: '#stk-t-rot-num', click: '#stk-t-flip-h' },
  { n: '62', sels: ['#stk-coin-x', '#stk-coin-y'], num: '#stk-coin-x' },
  { n: 'x:showAnnotationProperties', sels: ['[data-float-align-row]'], click: '[data-float-align-row] [data-float-align]:not([aria-pressed="true"]):not(.active)' }];
const at = (page, sels) => page.evaluate((sels) => sels.map((q) => { const e = document.querySelector(`#panel-right ${q}`); const b = e?.getBoundingClientRect();
  return { q, found: !!e, vis: !!b && b.width > 0 && b.height > 0, rid: e?.closest('[data-rid]')?.dataset.rid || '', rest: !!e?.closest('.prop-std-rest'), tab: document.querySelector('#panel-right [data-rp-tab].active, #panel-right [data-rp-tab][aria-selected="true"]')?.dataset.rpTab || '', val: e?.value }; }), sels);
for (const c of CASES) for (const on of [true, false]) test(`A41 ${on ? '켬' : '끔'} ${c.n}`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, c.n);
  const bid = await page.evaluate(() => document.querySelector('#canvas .selected[id]')?.id || '');
  let tab = 'design';
  const resel = async () => { await page.evaluate((id) => window.selectBlock(id), bid); await settle(page); await page.evaluate((t) => document.querySelector(`#panel-right [data-rp-tab="${t}"]`)?.click(), tab); await settle(page); };
  if (!on) await page.evaluate(() => Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }));
  await resel(); let w = await at(page, c.sels);
  if (!w[0].found) { tab = 'component'; await resel(); w = await at(page, c.sels); }   // 주석 정렬 줄 = Component 탭일 때만(탑-b)
  console.log(`[a41 ${on ? '켬' : '끔'} ${c.n}] ${tab} ${JSON.stringify(w)}`);
  if (on) expect.soft(w.every((x) => x.found && x.vis && x.rid && !x.rest), `★A1 켬 칸 = 문서 줄 안·보임·rest 밖 ${JSON.stringify(w)}`).toBe(true);
  else expect.soft(w.every((x) => x.found && x.vis), `★A3 끔 칸 보임 ${JSON.stringify(w)}`).toBe(true);
  const html = () => page.evaluate((id) => document.getElementById(id).outerHTML, bid);
  if (c.num) { const before = await html(); const v0 = Number((await at(page, [c.num]))[0].val || 0), nv = v0 + 13;
    await page.evaluate(([q, v]) => { const e = document.querySelector(`#panel-right ${q}`); e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [c.num, nv]); await settle(page); await resel();
    const after = await html(), v1 = (await at(page, [c.num]))[0].val; console.log(`[a41 바꿈 ${on ? '켬' : '끔'} ${c.n}] ${c.num} ${v0}→${nv} · 블럭 바뀜 ${before !== after} · 다시 그린 뒤 ${v1}`);
    expect.soft(before !== after && Number(v1) === nv, `★A2 ${c.num} 바꾸면 블럭 바뀜·값 유지 ${v1}/${nv}`).toBe(true); }
  if (c.click) { const before = await html(); const ok = await page.evaluate((q) => { const e = document.querySelector(`#panel-right ${q}`); if (!e) return false; e.click(); return true; }, c.click); await settle(page); await resel();
    const after = await html(); console.log(`[a41 누름 ${on ? '켬' : '끔'} ${c.n}] ${c.click} 찾음 ${ok} · 블럭 바뀜 ${before !== after}`);
    expect.soft(ok && before !== after, `★A4 ${c.click} 누르면 블럭 바뀜`).toBe(true); }
  expect(errs, errs.join(' | ')).toEqual([]);
});
