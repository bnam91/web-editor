/* table-border-outer-y-182.dom.spec.js — 0.9.14 182 AUDIT1128-TABLE-BORDER-SVG-01 되돌림(미카사 25판 · 지디 261129).
 *   O1 [양성] 바깥 위·아래 끔(showOuterY=false) → 표 맨 위·맨 아래 선 = 없음 · 머리줄 밑줄(머리↔본문 경계) = 그대로(끄기 전과 같음)
 *       뿌리: css/editor-blocks.css «외곽 상하 숨김» 이 tr:first-child / tr:last-child 를 thead·tbody 각각에서 맞춘다
 *       → thead 의 한 줄(= 처음이자 끝 줄)의 밑선, tbody 첫 줄의 윗선(= 머리줄 밑줄)까지 지운다.
 *   스타일 다섯(default·first-col-bold·stripe·colored·borderless) 모두.
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js table-border-outer-y-182 --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const DATA = { headers: ['가', '나', '다'], rows: [['A', '1', 'x'], ['B', '2', 'y'], ['C', '3', 'z']] };
async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (d) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    window.addTableBlock(d);
    window.__b = sec.querySelector('.table-block');
  }, DATA);
  return errs;
}
/* 선 = 너비>0 이고 none/hidden 아님. 머리줄 밑줄 = th 밑선 또는 본문 첫 줄 윗선(collapse 라 어느 쪽이든 그려짐) */
const lines = (page) => page.evaluate(() => {
  const b = window.__b, on = (el, side) => { const cs = getComputedStyle(el); return parseFloat(cs[`border${side}Width`]) > 0 && !/none|hidden/.test(cs[`border${side}Style`]); };
  const th = b.querySelector('thead th'), td0 = b.querySelector('tbody tr:first-child > td'), tdN = b.querySelector('tbody tr:last-child > td');
  return { top: on(th, 'Top'), headUnder: on(th, 'Bottom') || on(td0, 'Top'), bottom: on(tdN, 'Bottom') };
});

for (const style of ['default', 'first-col-bold', 'stripe', 'colored', 'borderless']) {
  test(`O1 [양성 · ${style}] 바깥 위·아래 끔 → 맨 위·맨 아래 없음 · 머리줄 밑줄 그대로`, async ({ page }) => {
    const errs = await setup(page);
    await page.evaluate((st) => { window.__b.dataset.style = st; }, style);
    const before = await lines(page);
    const r = await page.evaluate(() => window.updateTableBlock(window.__b.id, { showOuterY: false }));
    expect(r.ok, '[전제] showOuterY 씀').toBe(true);
    const after = await lines(page);
    expect([after.top, after.bottom], '맨 위·맨 아래 선 걷힘').toEqual([false, false]);
    expect(after.headUnder, '머리줄 밑줄 = 끄기 전과 같음').toBe(before.headUnder);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
test('O2 [지킴] 머리 숨김 표 → 바깥 위·아래 끔 = 본문 첫 줄 윗선·끝 줄 밑선 걷힘', async ({ page }) => {
  const errs = await setup(page);
  expect((await page.evaluate(() => window.updateTableBlock(window.__b.id, { showHeader: false }))).ok, '[전제] 머리 숨김').toBe(true);
  const top = () => page.evaluate(() => { const td = window.__b.querySelector('tbody tr:first-child > td'), cs = getComputedStyle(td); return parseFloat(cs.borderTopWidth) > 0 && !/none|hidden/.test(cs.borderTopStyle); });
  expect(await top(), '[전제] 끄기 전 본문 첫 줄 윗선 있음').toBe(true);
  expect((await page.evaluate(() => window.updateTableBlock(window.__b.id, { showOuterY: false }))).ok).toBe(true);
  expect(await top()).toBe(false);
  expect((await lines(page)).bottom).toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});
test('O3 [양성] 바깥 두께 3 → 맨 위·맨 아래 3px · 머리줄 밑줄 두께 = 그대로', async ({ page }) => {
  const errs = await setup(page);
  const w = () => page.evaluate(() => { const b = window.__b, px = (el, s) => parseFloat(getComputedStyle(el)[`border${s}Width`]);
    const th = b.querySelector('thead th'), td0 = b.querySelector('tbody tr:first-child > td'), tdN = b.querySelector('tbody tr:last-child > td');
    return { top: px(th, 'Top'), under: Math.max(px(th, 'Bottom'), px(td0, 'Top')), bottom: px(tdN, 'Bottom') }; });
  const before = await w();
  await page.evaluate(() => { window.__b.dataset.outerWidth = '3'; window.__b.style.setProperty('--tbl-outer-w', '3px'); });
  const after = await w();
  expect([after.top, after.bottom], '[전제] 바깥 두께 먹음').toEqual([3, 3]);
  expect(after.under, '머리줄 밑줄 두께 무변').toBe(before.under);
  expect(errs, errs.join('\n')).toEqual([]);
});
