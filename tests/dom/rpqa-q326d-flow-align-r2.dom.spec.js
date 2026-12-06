/* rpqa-q326d-flow-align-r2.dom.spec.js — 0.9.14 326 덧 회송 2(지디 적대 리뷰 2회차 · ~/.gd-work/reviews/326-r2-261202.md · 탑 261202)
 *   ① 자유 변형 끄면 키만 남음 — 켤 때 FT 가 쓴 alignSelf(alignSetByFt)를 흐름 정렬 문이 안 걷어, 끌 때 FT 가 «제 것»이라 지움 → 키 center · alignSelf 없음
 *   ② MCP updateFrameBlock(글 프레임 · width) — alignSelf center + margin 0 auto 를 써 키(right)와 어긋나고 그 뒤 정렬이 안 먹음
 *   (③ stack→free 키 · (a) Typography = 글만 → rpqa-q326c R6 · R1a ★기대 바뀜)
 *   바탕 장면 = rpqa-q326b·q326c 와 같다(빈 섹션 · body 글 'MMMM').
 *   ★빨강 기대(바탕 ff91180c8): S1 · S2 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { openPos } = require('./_root-harness.js');   // ★366 P — 접기 단추 누름(사람처럼)

const tfSel = '.frame-block[data-text-frame]';
async function scene(page, { width = 300 } = {}) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection({ skipDefaultBlock: true }); window.deselectAll?.(); window.selectSection?.(sec);
    window.addTextBlock('body');
    const tb = [...document.querySelectorAll('.frame-block[data-text-frame] .text-block')].pop();
    tb.id = 'sTb';
    const ce = tb.querySelector('[class^="tb-"]'); ce.textContent = 'MMMM'; delete ce.dataset.isPlaceholder; ce.style.color = '#000000';
    window.deselectAll?.(); window.showTextProperties(tb);
  });
  if (width) {
    await page.waitForSelector('#txt-width-number');
    await page.locator('#txt-width-number').fill(String(width));
    await page.locator('#txt-width-number').press('Enter');
    await expect.poll(() => page.evaluate((s) => document.querySelector(s).offsetWidth, tfSel)).toBe(width);
  }
  return errs;
}
const place = (page) => page.evaluate((tfSel) => {
  const tf = document.querySelector(`#canvas ${tfSel}`); const inner = tf.parentElement;
  const cs = getComputedStyle(inner), ir = inner.getBoundingClientRect(), r = tf.getBoundingClientRect();
  return { key: tf.dataset.align ?? null, self: tf.style.alignSelf, margin: tf.style.margin, L: Math.round(r.left - (ir.left + parseFloat(cs.paddingLeft))), R: Math.round((ir.right - parseFloat(cs.paddingRight)) - r.right) };
}, tfSel);
const side = (p) => (p.L <= 1 ? 'left' : p.R <= 1 ? 'right' : Math.abs(p.L - p.R) <= 1 ? 'center' : `?${p.L}/${p.R}`);
const btn = (page, k) => page.locator(`#panel-right [data-float-align-row] [data-float-align="${k}"]`);
const reopen = (page) => page.evaluate(() => { window.deselectAll?.(); window.showTextProperties(document.getElementById('sTb')); });

test('S1 ① 가운데 글 → 자유 변형 켬 → Position 가운데 → 자유 변형 끔 = 키 center · alignSelf center 짝 그대로', async ({ page }) => {
  const errs = await scene(page, { width: 0 });
  await page.locator('#panel-right .prop-align-btn[data-align="center"]').first().click({ timeout: 3000 });
  await page.evaluate(async () => { const ft = await import('/js/effects-freetransform.js'); ft.setFxFreeTransform(document.getElementById('sTb'), undefined, { history: false }); });
  const on = await place(page);
  expect({ self: on.self, key: on.key }, '전제: 자유 변형이 켤 때 alignSelf center 를 씀 · 키 없음').toEqual({ self: 'center', key: null });
  await reopen(page);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await btn(page, 'c').click({ timeout: 3000 });
  await page.evaluate(async () => { const ft = await import('/js/effects-freetransform.js'); ft.setFxFreeTransform(document.getElementById('sTb'), null, { history: false }); });
  const off = await place(page);
  expect({ key: off.key, self: off.self }).toEqual({ key: 'center', self: 'center' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S2 ② 오른 정렬 글 프레임 — MCP updateFrameBlock 폭 320 뒤 = 키·자리 오른 그대로 · 그 뒤 Position 왼 먹음', async ({ page }) => {
  const errs = await scene(page);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await btn(page, 'r').click({ timeout: 3000 });
  const r = await page.evaluate((s) => window.updateFrameBlock(document.querySelector(s).id, { width: 320 }), tfSel);
  expect(r?.ok !== false, JSON.stringify(r)).toBe(true);
  await expect.poll(() => page.evaluate((s) => document.querySelector(s).offsetWidth, tfSel), '전제: 폭 320').toBe(320);
  const p1 = await place(page);
  await reopen(page);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await btn(page, 'l').click({ timeout: 3000 });
  const p2 = await place(page);
  expect({ a: { key: p1.key, side: side(p1), margin: p1.margin }, b: { key: p2.key, side: side(p2) } })
    .toEqual({ a: { key: 'right', side: 'right', margin: '' }, b: { key: 'left', side: 'left' } });
  expect(errs, errs.join(' | ')).toEqual([]);
});
