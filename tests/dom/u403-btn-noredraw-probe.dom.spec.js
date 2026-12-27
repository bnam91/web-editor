/* U403 단추 받는 자 음성 안 빨 까닭 탐침(탑-b 261227 짐작 · 지디 ① · 탑)
 *   깃발 켬 · 누른 바로 그 틱(다시 그림 전): 누른 단추·옛 단추 노드의 active 를 같은 evaluate 안에서 잼
 *   찍음: 단추 조상 id(무리 id 남았나) · 누른 노드 붙어 있나(같은 틱 다시 그림이면 «못 잼») · 한 틱 뒤 옛 노드 붙어 있나(다시 그림 났나)
 *   ★판정 R1 = 같은 틱에 누른 단추만 active(옛 노드 기준) — 탑-b 짐작이 맞으면 음성(066ed07f1) 빨 · 양성(709395625) 초 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const G = [['63', 'style'], ['65', 'arrow-kind'], ['65', 'arrow-head'], ['65', 'arrow-tip'], ['73', 'count-style'], ['73', 'count-shape'], ['73', 'label-pos'], ['x:showAnnotationProperties', 'mode']];
for (const [n, attr] of G) test(`R 켬 ${n} data-${attr}`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
  const id = await page.evaluate(() => document.querySelector('#canvas .selected[id]')?.id || '');
  for (const k of ['처음', '늦게 이은 뒤']) {
  if (k !== '처음') { await page.evaluate((id) => window.selectBlock(id), id); await settle(page); }   /* 지디: 다시 그린 뒤 누름 = 리스너 새로 붙었나 · 값 바뀜 */
  const ds0 = await page.evaluate(() => JSON.stringify(document.querySelector('#canvas .selected[id]')?.dataset || {}));
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="component"]')?.click()); await settle(page);
  const o = await page.evaluate((attr) => { const vis = (b) => b.getBoundingClientRect().width > 0;
    const bs = [...document.querySelectorAll(`#panel-right .prop-align-btn[data-${attr}]`)].filter(vis); const b = bs.find((x) => !x.classList.contains('active'));
    const anc = bs.map((x) => x.parentElement?.closest('[id]')?.id || '');
    if (!b) return { n: bs.length, anc, val: null };
    b.click();   /* 같은 틱 — 다시 그림(rAF·setTimeout) 전 */
    return { n: bs.length, anc, val: b.getAttribute(`data-${attr}`), live: b.isConnected, act: bs.filter((x) => x.classList.contains('active')).map((x) => x.getAttribute(`data-${attr}`)) }; }, attr);
  await settle(page);
  const after = await page.evaluate((attr) => { const bs = [...document.querySelectorAll(`#panel-right .prop-align-btn[data-${attr}]`)].filter((b) => b.getBoundingClientRect().width > 0);
    return { act: bs.filter((x) => x.classList.contains('active')).map((x) => x.getAttribute(`data-${attr}`)), ds: JSON.stringify(document.querySelector('#canvas .selected[id]')?.dataset || {}) }; }, attr);
  console.log(`[rd ${k} ${n} ${attr}] 단추 ${o.n} · 조상 id ${JSON.stringify(o.anc)} · 누른 ${o.val} · 같은 틱 붙음 ${o.live} · 같은 틱 active ${JSON.stringify(o.act)} · 한 틱 뒤 active ${JSON.stringify(after.act)} · 값 바뀜 ${after.ds !== ds0}`);
  expect.soft(o.val, `${k} 안 눌린 단추 있음`).not.toBeNull();
  expect.soft(o.live, `${k} 같은 틱 다시 그림이면 못 잼 ${JSON.stringify(o)}`).toBe(true);
  expect.soft(o.act, `★R1 ${k} 같은 틱 누른 단추만 active ${JSON.stringify(o)}`).toEqual([o.val]);
  expect.soft(after.ds !== ds0, `★R2 ${k} 블럭 값 바뀜`).toBe(true);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});
