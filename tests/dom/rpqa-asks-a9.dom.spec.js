/* rpqa-asks-a9 — 0.9.14 우측패널 검수 판정 A9(지디 261128 · g4#15) banner02 손짠 «텍스트 X · 폭 · Y» 줄
 *   N1 텍스트 X/Y = Position 절 liveXY 부품(.prop-lhls-row) · 폭 = Size 절 표준 한 칸(data-field="layout-one") · 좌우 바꾸기만 Layout
 *   N2 «비우면 프리셋 기본값» 그대로 — 칸에 값 = dataset.textX + textXTuned '1' · 비우면 Tuned 걷힘 · placeholder 있음 (키 그대로)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec); await window.addBanner02Block();
  });
  await page.waitForSelector('#panel-right #bn2-tx', { state: 'attached', timeout: 5000 });
  return errs;
}
const secOf = (page, id) => page.evaluate((id) => document.getElementById(id)?.closest('.prop-section[data-sec]')?.dataset.sec || null, id);

test('A9 N1 텍스트 X/Y = Position · 폭 = Size 한 칸 · 좌우 바꾸기 = Component(special:Banner)', async ({ page }) => {
  const errs = await scene(page);
  const r = {
    tx: await secOf(page, 'bn2-tx'), ty: await secOf(page, 'bn2-ty'), tw: await secOf(page, 'bn2-tw'), swap: await secOf(page, 'bn2-swap'),
    ...(await page.evaluate(() => ({
      /* ★기대 바뀜(dstd 표준 절 켬 85aabc7a7): X/Y = 표준 Position 줄(rid position) 칸 · 폭 = Layout 묶음 한 절(size·layout·padding · 계약 v2.1 A)에 보이는 한 칸 */
      /* 근거 = js/dstd/apply.js FAMILY(파일럿 글·에셋·도형만 켬 · 현빈 261223) — frame(banner02) 켬 = 표준 position 줄·Layout 한 절 · 끔 = 옛 .prop-lhls-row · layout-one 칸(켬 시절 전 746a91b49^) */
      fOn: !!window.dstdApply?.FAMILY?.frame,
      xyPart: window.dstdApply?.FAMILY?.frame ? !!document.querySelector('.lrow[data-rid="position"] #bn2-tx') && !!document.querySelector('.lrow[data-rid="position"] #bn2-ty') : !!document.querySelector('.prop-lhls-row #bn2-tx') && !!document.querySelector('.prop-lhls-row #bn2-ty'),
      twPart: window.dstdApply?.FAMILY?.frame ? document.querySelectorAll('#bn2-tw').length === 1 && !document.getElementById('bn2-tw')?.closest('.prop-section[data-sec]')?.hidden : !!document.querySelector('[data-part="layout"] [data-field="layout-one"] #bn2-tw'),
    }))),
  };
  const fOn = r.fOn; delete r.fOn;
  if (fOn) r.tw = ['size', 'layout'].includes(r.tw) ? 'layout-group' : r.tw;
  expect(r).toEqual({ tx: 'position', ty: 'position', tw: fOn ? 'layout-group' : 'size', swap: 'special', xyPart: true, twPart: true });   // ★기대 바뀜 · 판정 지디 261213 · 탭 이사 db409a753: 좌우 바꾸기 #bn2-swap = Design Layout → Component special:Banner
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A9 N2 비우면 프리셋 기본값 — 값 = Tuned · 비움 = Tuned 걷힘 · placeholder', async ({ page }) => {
  const errs = await scene(page);
  for (const [id, key] of [['bn2-tx', 'textX'], ['bn2-ty', 'textY'], ['bn2-tw', 'textW']]) {
    expect(await page.locator('#' + id).getAttribute('placeholder'), `${id} placeholder`).toMatch(/^\d+$/);
    const set = (v) => page.locator('#' + id).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
    await set('50');
    expect(await page.evaluate((k) => { const d = document.querySelector('.banner02-block').dataset; return [d[k], d[k + 'Tuned']]; }, key)).toEqual(['50', '1']);
    await page.waitForSelector('#' + id, { state: 'attached' });
    await set('');
    expect(await page.evaluate((k) => document.querySelector('.banner02-block').dataset[k + 'Tuned'] ?? null, key), `${id} 비움 = 자동`).toBe(null);
    await page.waitForSelector('#' + id, { state: 'attached' });
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});
