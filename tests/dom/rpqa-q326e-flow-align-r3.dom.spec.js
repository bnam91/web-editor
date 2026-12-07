/* rpqa-q326e-flow-align-r3.dom.spec.js — 0.9.14 326 덧 회송 3(지디 적대 리뷰 3회차 · ~/.gd-work/reviews/326-r3-261202.md · 탑 261202)
 *   ① prop-text _alignDisplayFor 에 U10 가정 남음 → (a) 뒤 Typography 글 정렬 눌린 칸 빈칸 · 글 정렬 그대로 보여야
 *   ② alignFlowBlock else(섹션 일괄 정렬·여럿 고름)가 글 프레임 alignSelf 만 쓰고 키 안 고침 → applyTextFlowAlign 한 문
 *   ③(덧 · 지디 OK) 키 없는 옛 문서 = Position 눌린 칸을 실제 alignSelf 로 «보여 주기만» · 키·바이트 안 씀(열기만 = 바이트 같음 양성대조)
 *   바탕 장면 = rpqa-q326c·q326d 와 같다(빈 섹션 · body 글 'MMMM' · 폭 300).
 *   ★빨강 기대(바탕 4a140dc6a): V1 · V2 · V3(눌린 칸 줄 · 바이트 줄은 바탕에서도 초록) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { openPos } = require('./_root-harness.js');   // ★366 P — 접기 단추 누름(사람처럼)

const tfSel = '.frame-block[data-text-frame]';
async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection({ skipDefaultBlock: true }); window.deselectAll?.(); window.selectSection?.(sec);
    window.addTextBlock('body');
    const tb = [...document.querySelectorAll('.frame-block[data-text-frame] .text-block')].pop();
    tb.id = 'vTb';
    const ce = tb.querySelector('[class^="tb-"]'); ce.textContent = 'MMMM'; delete ce.dataset.isPlaceholder; ce.style.color = '#000000';
    window.deselectAll?.(); window.showTextProperties(tb);
  });
  await page.waitForSelector('#txt-width-number');
  await page.locator('#txt-width-number').fill('300');
  await page.locator('#txt-width-number').press('Enter');
  await expect.poll(() => page.evaluate((s) => document.querySelector(s).offsetWidth, tfSel)).toBe(300);
  return errs;
}
const place = (page) => page.evaluate((tfSel) => {
  const tf = document.querySelector(`#canvas ${tfSel}`); const inner = tf.parentElement;
  const cs = getComputedStyle(inner), ir = inner.getBoundingClientRect(), r = tf.getBoundingClientRect();
  return { key: tf.dataset.align ?? null, L: Math.round(r.left - (ir.left + parseFloat(cs.paddingLeft))), R: Math.round((ir.right - parseFloat(cs.paddingRight)) - r.right) };
}, tfSel);
const side = (p) => (p.L <= 1 ? 'left' : p.R <= 1 ? 'right' : Math.abs(p.L - p.R) <= 1 ? 'center' : `?${p.L}/${p.R}`);
const btn = (page, k) => page.locator(`#panel-right [data-float-align-row] [data-float-align="${k}"]`);
const reopen = (page) => page.evaluate(() => { window.deselectAll?.(); window.showTextProperties(document.getElementById('vTb')); });
const ui = (page) => page.evaluate(() => ({
  typo: [...document.querySelectorAll('#panel-right .prop-align-btn[data-align].active')].map((b) => b.dataset.align).join(),
  pos: [...document.querySelectorAll('#panel-right [data-float-align-row] [data-float-align].active')].map((b) => b.dataset.floatAlign).join(),
}));

test('V1 ① 키 없는 좁은 글 프레임 → Typography 가운데 → 다시 열면 Typography 눌린 칸 = 가운데(상자는 왼 그대로)', async ({ page }) => {
  const errs = await scene(page);
  await page.locator('#panel-right .prop-align-btn[data-align="center"]').first().click({ timeout: 3000 });
  expect(side(await place(page)), '전제: (a) 글만 · 상자 왼 그대로').toBe('left');
  await reopen(page);
  expect((await ui(page)).typo).toBe('center');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('V2 ② Position 오른(키 right) → 섹션 일괄 정렬 왼 = 키·자리 왼 같이', async ({ page }) => {
  const errs = await scene(page);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await btn(page, 'r').click({ timeout: 3000 });
  expect(await place(page), '전제: 키 right · 오른').toMatchObject({ key: 'right' });
  await page.evaluate(() => { window.deselectAll?.(); window.selectSection(document.querySelector('#canvas .section-block')); });
  await page.locator('#sec-align-left').click({ timeout: 3000 });
  const p = await place(page);
  expect({ key: p.key, side: side(p) }).toEqual({ key: 'left', side: 'left' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('V3 ③ 키 없는 옛 문서(alignSelf flex-end) — 열기만 = 바이트 같음 · Position 눌린 칸 = 오른(보여 주기만 · 키 안 씀)', async ({ page }) => {
  const errs = await scene(page);
  const s = () => page.evaluate(() => window.serializeProject());
  await page.evaluate((tfSel) => { const tf = document.querySelector(tfSel); delete tf.dataset.align; tf.style.alignSelf = 'flex-end'; window.deselectAll?.(); }, tfSel);
  const before = await s();
  expect([before.includes('MMMM'), before.includes('flex-end')], '전제: 글·옛 alignSelf 가 저장본에 있음').toEqual([true, true]);
  await reopen(page);
  const shown = await ui(page);
  const key = (await place(page)).key;
  await page.evaluate(() => window.deselectAll?.());
  expect(await s(), '양성대조: 열기만 = 바이트 같음').toBe(before);
  expect({ pos: shown.pos, key }).toEqual({ pos: 'r', key: null });
  expect(errs, errs.join(' | ')).toEqual([]);
});
