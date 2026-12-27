/* U403 단추 찾기 '[data-*]' 받는 자(탑-b 0c389e41c · 지디 261227 ① 생성자≠검증자 = 탑)
 *   깃발 켬(단추가 칸으로 흩어짐) · 끔(옛 무리) 둘 다: 안 눌린 단추 누름 → 그 단추만 .active · 블럭 dataset 바뀜
 *   «늦게 이은 뒤» = selectBlock 으로 패널 다시 그린 뒤 다른 단추 한 번 더 누름 → 같은 판정
 *   ★음성 = blk51(c18252844 · 옛 무리 id 찾기) — 켬에서 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const G = [['63', 'style', 3], ['65', 'arrow-kind', 4], ['65', 'arrow-head', 3], ['65', 'arrow-tip', 2], ['73', 'count-style', 3], ['73', 'count-shape', 3], ['73', 'label-pos', 4], ['x:showAnnotationProperties', 'mode', 2]];   /* 셋째 = 앱 단추 수(탑-b 0c389e41c BTNS · 섞이면 빨) */
const press = async (page, attr, tag) => {
  const pick = await page.evaluate((attr) => { const bs = [...document.querySelectorAll(`#panel-right .prop-align-btn[data-${attr}]`)].filter((b) => b.getBoundingClientRect().width > 0);
    const b = bs.find((x) => !x.classList.contains('active')); const inSlot = bs.filter((x) => !x.closest('.prop-std-rest') && x.closest('.prop-std [data-rid]')).length;   /* 칸 안 = 문서 줄(rid) 안 · rest 밖(탑-b 15af80216 · 다리 값이 0 찾음이면 단추가 옛 무리째 rest 에 남음) */
    return { n: bs.length, inSlot, val: b?.getAttribute(`data-${attr}`) ?? null }; }, attr);
  const blkSel = '#canvas .selected[id]';
  const ds0 = await page.evaluate((s) => JSON.stringify(document.querySelector(s)?.dataset || {}), blkSel);
  if (pick.val !== null) await page.locator(`#panel-right .prop-align-btn[data-${attr}="${pick.val}"]`).first().click(); await settle(page);
  const o = await page.evaluate(([attr, val, s, ds0]) => { const bs = [...document.querySelectorAll(`#panel-right .prop-align-btn[data-${attr}]`)].filter((b) => b.getBoundingClientRect().width > 0);
    const act = bs.filter((b) => b.classList.contains('active')).map((b) => b.getAttribute(`data-${attr}`)); return { act, changed: JSON.stringify(document.querySelector(s)?.dataset || {}) !== ds0 }; }, [attr, pick.val, blkSel, ds0]);
  console.log(`[btn ${tag}] 단추 ${pick.n} · 칸 안 ${pick.inSlot} · 누른 ${pick.val} · active ${JSON.stringify(o.act)} · dataset 바뀜 ${o.changed}`);
  return { ...pick, ...o };
};
for (const flag of ['켬', '끔']) for (const [n, attr, want] of G) test(`A ${flag} ${n} data-${attr}`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
  const id = await page.evaluate(() => document.querySelector('#canvas .selected[id]')?.id || '');
  if (flag === '끔') { await page.evaluate((id) => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }); window.selectBlock(id); }, id); await settle(page); }
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click()); await settle(page);
  const a = await press(page, attr, `${flag} ${n} ${attr} 처음`);
  await page.evaluate((id) => window.selectBlock(id), id); await settle(page);
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click()); await settle(page);
  const b = await press(page, attr, `${flag} ${n} ${attr} 다시 그린 뒤`);
  for (const [k, r] of [['처음', a], ['다시 그린 뒤', b]]) {
    expect.soft(r.n, `★${k} 그 무리 단추 수 = 앱 단추 ${want}(섞임 0) ${JSON.stringify(r)}`).toBe(want);
    if (flag === '켬') expect.soft(r.inSlot, `★${k} 켬 = 단추가 문서 칸 안(rest 밖) ${want} ${JSON.stringify(r)}`).toBe(want);
    expect.soft(r.n >= 2 && r.val !== null, `${k} 단추 ≥2·안 눌린 단추 있음 ${JSON.stringify(r)}`).toBe(true);
    expect.soft(r.act, `★${k} 누른 단추만 active ${JSON.stringify(r)}`).toEqual([r.val]);
    expect.soft(r.changed, `★${k} 블럭 값 바뀜 ${JSON.stringify(r)}`).toBe(true);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});
