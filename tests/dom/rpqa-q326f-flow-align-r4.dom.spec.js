/* rpqa-q326f-flow-align-r4.dom.spec.js — 0.9.14 326 회송 4(미카사 62판 ◑ · ~/Downloads/goditor-humanqa-261125/confirmed-0914-62/GRADE-0914a-62.md A2·A6-1 · 탑 261202)
 *   ① A2 ⌥A/S/D(진짜 키) 뒤 Position 눌린 칸이 안 바뀜(다시 골라야 맞음)
 *   ② A6-1 폭 꽉 찬 글(섹션 안쪽 폭 = 잰 값) = 산 단추 · 누르면 키만 박힘 → 막힘 + 까닭 title · ⌥D 도 바이트 같음
 *   ③ 막힌 정렬 칸 cursor not-allowed → 332·353 공용 막힘 줄(cursor default)
 *   바탕 장면 = rpqa-q326c~e 와 같다(빈 섹션 · body 글 'MMMM').
 *   ★빨강 기대(바탕 45d57d6f6 = 열차 78adfc2d8 받음): W1 · W2 · W3 */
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
    tb.id = 'wTb';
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
  return { key: tf.dataset.align ?? null, L: Math.round(r.left - (ir.left + parseFloat(cs.paddingLeft))), R: Math.round((ir.right - parseFloat(cs.paddingRight)) - r.right) };
}, tfSel);
const side = (p) => (p.L <= 1 ? 'left' : p.R <= 1 ? 'right' : Math.abs(p.L - p.R) <= 1 ? 'center' : `?${p.L}/${p.R}`);
const btn = (page, k) => page.locator(`#panel-right [data-float-align-row] [data-float-align="${k}"]`);
const reopen = (page) => page.evaluate(() => { window.deselectAll?.(); window.showTextProperties(document.getElementById('wTb')); });
const ui = (page) => page.evaluate(() => ({
  typo: [...document.querySelectorAll('#panel-right .prop-align-btn[data-align].active')].map((b) => b.dataset.align).join(),
  pos: [...document.querySelectorAll('#panel-right [data-float-align-row] [data-float-align].active')].map((b) => b.dataset.floatAlign).join(),
}));

const flowUi = (page) => page.evaluate(() => {
  const bs = [...document.querySelectorAll('#panel-right [data-float-align-row] [data-float-align]')];
  return { n: bs.length, dis: bs.filter((b) => b.disabled).length, title: bs[0]?.title || '', cursor: bs[0] ? getComputedStyle(bs[0]).cursor : '' };
});
const clickText = async (page) => { const b = await page.locator(`#canvas ${tfSel}`).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };

test('W1 ① Position 오른 → 글 눌러 고름 → ⌥S(진짜 키) = 다시 안 골라도 Position 눌린 칸 가운데', async ({ page }) => {
  const errs = await scene(page);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await btn(page, 'r').click({ timeout: 3000 });
  await clickText(page);
  await expect.poll(async () => (await ui(page)).pos, '전제: 글 고른 패널 = 오른 눌림').toBe('r');
  await page.keyboard.press('Alt+KeyS');
  await expect.poll(async () => { const p = await place(page); return { key: p.key, side: side(p) }; }, '전제: 자리·키 가운데').toEqual({ key: 'center', side: 'center' });
  expect((await ui(page)).pos).toBe('c');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('W2 ② 폭 꽉 찬 글 — 정렬 칸 막힘 + 까닭 · ⌥D(진짜 키) = 키 0 · 바이트 같음', async ({ page }) => {
  const errs = await scene(page, { width: 0 });
  const full = await page.evaluate((s) => { const tf = document.querySelector(s), p = tf.parentElement, cs = getComputedStyle(p);
    return { w: tf.offsetWidth, inner: p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) }; }, tfSel);
  expect(full.w >= full.inner - 1, `전제: 잰 폭이 꽉 참 ${JSON.stringify(full)}`).toBe(true);
  await clickText(page);
  await expect.poll(async () => (await flowUi(page)).n, '전제: 정렬 칸 셋').toBe(3);
  const u = await flowUi(page);
  const s = () => page.evaluate(() => window.serializeProject());
  const before = await s();
  await page.keyboard.press('Alt+KeyD');
  await page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const key = (await place(page)).key;
  expect({ dis: u.dis, title: u.title, key, same: (await s()) === before })
    .toEqual({ dis: 0, title: 'Align left to section (single selection)', key: null, same: true });   // ★기대 바뀜(C7 ③ · 탑 줄 거리 ③ «흐름 안 정렬 가로 3 · disabled 0» · 현빈 13320 · pos «꽉 참 글 = 산 단추»): 꽉 찬 글도 막힘 0(옛 막힘+까닭 걷힘) · ⌥D 키 0·바이트 같음 그대로
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('W3 ③ 막힌 정렬 칸(줄 안 맨 글) — cursor default(332·353 공용 막힘 줄)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate((s) => {
    const tf = document.querySelector(s); const inner = tf.parentElement; const tb = document.getElementById('wTb');
    const row = document.createElement('div'); row.className = 'row'; row.style.cssText = 'display:flex';
    const col = document.createElement('div'); col.className = 'col'; row.appendChild(col); inner.appendChild(row); col.appendChild(tb); tf.remove();
  }, tfSel);
  await reopen(page);
  const u = await flowUi(page);
  expect({ n: u.n, dis: u.dis }, '전제: 막힘 셋').toEqual({ n: 3, dis: 3 });
  expect(u.cursor).toBe('default');
  expect(errs, errs.join(' | ')).toEqual([]);
});
