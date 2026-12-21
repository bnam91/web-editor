/* rpqa-asks-a1 — 0.9.14 우측패널 검수 판정 A1(지디 261128 · g3#19 modal · g2#7 sticker) 글자색 = Typography 절 · Fill = 배경만
 *   T1 모달 — 글자색 칸(mdl-typo-color)이 Typography 절 · Fill 절엔 없음(배경·아이콘색만)
 *   T2 스티커(원) 글자 색 · 글 스티커 글자 색 · 카운트 라벨 색 = Typography 절 · 낱말 «글자 색»(라벨 색과 띄어쓰기 같게)
 *   (말풍선 g1#17 = 줄 모드 숨김이 line-host 공용 → 공용 필요 · 여기선 안 잰다)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, mk) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (mk) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection();
    window.deselectAll?.(); window.selectSection(sec);
    await new Function(`return (async () => { ${mk} })()`)();
  }, mk);
  return errs;
}
const secOf = (page, id) => page.evaluate((id) => document.getElementById(id)?.closest('.prop-section[data-sec]')?.dataset.sec || null, id);
const labelOf = (page, id) => page.evaluate((id) => document.getElementById(id)?.closest('.prop-color-row')?.querySelector('.prop-label')?.textContent.trim() || null, id);

test('A1 T1 모달 글자색 = Typography · Fill 엔 없음', async ({ page }) => {
  const errs = await scene(page, "window.addModalBlock({}); const b = [...document.querySelectorAll('#canvas .modal-block')].pop(); window.showModalProperties(b);");
  await page.waitForSelector('#mdl-typo-color', { state: 'attached' });
  expect(await secOf(page, 'mdl-typo-color')).toBe('typography');
  expect(await page.evaluate(() => !!document.querySelector('#panel-right .prop-section[data-sec="fill"] #mdl-typo-color'))).toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

const STK = (shape, extra = '') => `window.addStickerBlock({ shape: '${shape}' }); const b = [...document.querySelectorAll('#canvas .sticker-block')].pop(); ${extra} window.renderStickerBlock?.(b); window.selectBlock?.(b.id); window.showStickerProperties(b);`;
for (const [name, mk, id, label] of [
  ['원 스티커', STK('circle'), 'stk-txt-color', 'Text color'],   // ★기대 바뀜(s0pos 741b78aa1 SP · 스티커 낱말 영어 · 지디 15:1x · 단언 수 같음)
  ['글 스티커', STK('text'), 'stk-t-color-color', 'Text color'],   // ★기대 바뀜(s0pos 741b78aa1 SP · 스티커 낱말 영어 · 지디 15:1x · 단언 수 같음)
  ['카운트 스티커', STK('circle', "b.dataset.count = '1';"), 'stk-clabel-color', 'Label color'],   // ★기대 바뀜(s0pos 741b78aa1 SP · 스티커 낱말 영어 · 지디 15:1x · 단언 수 같음)
]) {
  test(`A1 T2 ${name} — 글자색 = Typography · «${label}»`, async ({ page }) => {
    const errs = await scene(page, mk);
    await page.waitForSelector('#' + id, { state: 'attached' });
    expect([await secOf(page, id), await labelOf(page, id)]).toEqual(['typography', label]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
