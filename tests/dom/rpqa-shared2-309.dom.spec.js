/* rpqa-shared2-309.dom.spec.js — 309 LABELGROUP-TAG-TEXT-COLOR-IN-FILL-01 (탑·지디 · S14 짝)
 *   라벨 그룹 태그를 고르면 Fill 부품(slotsBelow)에 «태그 글자»(lg-item-color) 칸이 남음 → Fill 밖 «Selection Colors» 절(공용 selectionColorsSectionHTML)
 *   [지킴] 태그 배경(lg-item-bg) = Fill · 태그 안 골랐을 땐 두 절 다 안 그림(옛 그대로) · id·키·배선 무변(hex Enter → 태그 dataset.color)
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared2-309.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');   // ⑥ f6 켬(13590) — 칸마다 탭

async function boot(page, pick) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (pick) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    await window.addLabelGroupBlock();
    const b = sec.querySelector('.label-group-block'); b.id = 'lgB';
    window.selectBlock?.('lgB'); window.showLabelGroupProperties(b, pick ? b.querySelector('.label-item') : null);
  }, pick);
  await page.waitForSelector('#panel-right #lg-style-select', { state: 'attached' });
  return errs;
}
const where = (page, ids) => page.evaluate((ids) => Object.fromEntries(ids.map((id) => { const s = document.getElementById(id)?.closest('#panel-right .panel-body > .prop-section[data-sec]');
  return [id, s ? s.dataset.sec + ':' + (s.querySelector('.prop-sec-title-text, .prop-section-title')?.textContent.trim() || '') : null]; })), ids);

test('309 라벨 그룹 태그 — 태그 글자 = Selection Colors · 태그 배경 = Fill · 왕복 = 태그 dataset.color', async ({ page }) => {
  const errs = await boot(page, true);
  const r = await where(page, ['lg-item-color-hex', 'lg-item-bg-hex']);
  console.log('309 lg', JSON.stringify(r));
  /* 판정 10 의 2(현빈 261223 고쳐 씀 · 라벨 색 줄) · 표준(카탈로그 sections/section-fill@main.json) 이 그렇게 정함 — 절 Fill · 행 rid color-text · 글 묶음 깃발 켬 = 태그 글자 = Fill 절 그 줄 · 끔 = 옛 Selection Colors */
  const on = await page.evaluate(() => !!window.dstdApply?.FAMILY?.text);
  expect(r['lg-item-color-hex'], '★태그 글자 = Selection Colors(깃발 켬 = Fill 라벨 색 줄 color-text)').toBe(on ? 'fill:Fill' : 'selection:Selection Colors');
  expect((r['lg-item-bg-hex'] || '').split(':')[0], '[지킴] 태그 배경 = Fill').toBe('fill');
  await page.fill('#lg-item-color-hex', '345678'); await page.press('#lg-item-color-hex', 'Enter');
  await expect.poll(() => page.evaluate(() => (document.querySelector('#lgB .label-item').dataset.color || '').toLowerCase())).toContain('345678');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('309 [지킴] 태그 안 고름 — 태그 글자·배경 칸 없음 · Selection Colors 절 없음', async ({ page }) => {
  const errs = await boot(page, false);
  const r = await page.evaluate(() => ({ color: !!document.getElementById('lg-item-color-hex'), bg: !!document.getElementById('lg-item-bg-hex'),
    sel: !!document.querySelector('#panel-right .prop-section[data-sec="selection"]:not([hidden])') }));
  expect(r).toEqual({ color: false, bg: false, sel: false });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('309 스텝 — 배지 글자·제목·설명 색 = Selection Colors · 배지 배경 = Fill · 왕복 = dataset 옛 키', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    await window.addStepBlock(); const b = sec.querySelector('.step-block'); b.id = 'stB'; window.deselectAll?.(); window.selectBlock?.('stB');
  });
  await page.waitForSelector('#stb-num-color-hex', { state: 'attached' });
  const r = await where(page, ['stb-num-color-hex', 'stb-title-color-hex', 'stb-desc-color-hex', 'stb-num-bg-hex']);
  console.log('309 step', JSON.stringify(r));
  expect([r['stb-num-color-hex'], r['stb-title-color-hex'], r['stb-desc-color-hex']], '★글 부위 색 = Selection Colors').toEqual(Array(3).fill('special:Step'));   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — f6: 스텝 부위 색 = Component special «Step»(prop-step)
  expect((r['stb-num-bg-hex'] || '').split(':')[0], '[지킴] 배지 배경 = Fill').toBe('fill');
  const before = await page.evaluate(() => ({ ...document.getElementById('stB').dataset }));
  await rpTabFor(page, '#stb-title-color-hex', 'component');   // ★기대 바뀜(⑥ f6 켬 · 13590 · p6x 새 빨강) — 칸 = 다른 탭 · 누르기 전 그 탭
  await page.fill('#stb-title-color-hex', '456789'); await page.press('#stb-title-color-hex', 'Enter');
  await expect.poll(() => page.evaluate(() => JSON.stringify(document.getElementById('stB').dataset).toLowerCase())).toContain('456789');
  const after = await page.evaluate(() => ({ ...document.getElementById('stB').dataset }));
  expect(Object.keys(after).filter((k) => !(k in before)), '새 키 0').toEqual([]);
  expect(errs, errs.join('\n')).toEqual([]);
});
