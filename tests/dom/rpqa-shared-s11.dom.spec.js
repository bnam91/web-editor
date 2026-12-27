/* rpqa-shared-s11.dom.spec.js — 0.9.14 우측패널 검수 공용 S11(탑 asks.md · 공용 갈래)
 *   S11 슬롯 숫자 부품(layoutSlotNumberHTML) 단위 칸 — 라이너 Curve Size·Spacing·Width = px · Start = °(칸 끝 .prop-unit · zoom g2#28 꼴)
 *   [지킴] zoom 벌림 px · 최대 농도 % · 농도 곡선 %(부품으로 옮겨도 같은 꼴)
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s11.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const unitOf = (page, ids) => page.evaluate((ids) => Object.fromEntries(ids.map((id) => { const n = document.getElementById(id);
  return [id, n ? (n.parentElement.querySelector('.prop-unit')?.textContent.trim() || '') : 'none']; })), ids);

test('S11 라이너 Curve 단위 칸', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window.addLinerBlock('arc-up');
    const blk = sec.querySelector('.liner-block'); window.applyLiner(blk); window.showTextProperties?.(blk);
  });
  await page.waitForFunction(() => !!document.getElementById('lnr-startangle'), null, { timeout: 5000 });
  const r = await unitOf(page, ['lnr-fontsize', 'lnr-letterspacing', 'lnr-startangle', 'lnr-outline-width']);
  console.log('S11', JSON.stringify(r));
  /* ★기대 바뀜(옛 빚 10 · OLD-DEBT-10-f5 · 지디 판 261216) — Spacing·Weight = 표준 부품(typoLsColHTML·strokeSectionHTML · 아이콘+숫자 · 단위 칸 0 · 모든 글 블럭 같은 꼴)으로 이사 ccb0fe88c(현빈 15436) → 단위 칸 0 + 아이콘 입력 꼴 · Size px·Start ° 그대로 */
  /* ★기대 바뀜(지디 ⓐ 261228) — 켬 판(text 기본 켬) 크기 칸 = 손잡이+숫자만 표준 칸으로 · px 표지는 rest(8910/Figma 글 크기 칸도 단위 안 붙임 = 잃음 아님) → 크기 칸 옆 단위 '' · 손잡이 같은 상자 · 끔 판 px 는 아래 양성이 지킴 */
  expect(r).toEqual({ 'lnr-fontsize': '', 'lnr-letterspacing': '', 'lnr-startangle': '°', 'lnr-outline-width': '' });
  expect(await page.evaluate(() => !!document.getElementById('lnr-fontsize')?.closest('.prop-icon-input')?.querySelector('#lnr-fontsize-scrub')), '★켬 = 끌기 손잡이 #lnr-fontsize-scrub 크기 칸과 같은 상자').toBe(true);
  expect(await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-std-rest .prop-unit')].filter((u) => u.getClientRects().length && !u.parentElement.querySelector('input,select,textarea')).map((u) => (u.parentElement.id || u.parentElement.className) + ':' + u.textContent.trim())), '[가드] rest 에 칸 빠진 상자 단위 글자(px 등) 보임 0(지디 ⓐ 덧 ① · sweepEmptied)').toEqual([]);
  await page.evaluate(() => { window.dstdApply.FAMILY.text = false; const blk = document.querySelector('#canvas .liner-block'); window.deselectAll?.(); window.showTextProperties?.(blk); });
  await page.waitForFunction(() => !!document.getElementById('lnr-fontsize') && !document.querySelector('#panel-right [data-std-doc]'), null, { timeout: 10000 });
  expect(await unitOf(page, ['lnr-fontsize']), '[양성] 끔 = 옛 꼴 크기 칸 px').toEqual({ 'lnr-fontsize': 'px' });
  expect(await page.evaluate(() => ['lnr-letterspacing', 'lnr-outline-width'].map((id) => !!document.getElementById(id)?.closest('.prop-icon-input')?.querySelector('svg'))), '★Spacing·Weight = 표준 아이콘 입력 꼴').toEqual([true, true]);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('S11 [지킴] zoom 단위 칸', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window.addZoomBlock();
    window.showZoomProperties(sec.querySelector('.zoom-block'));
  });
  await page.waitForFunction(() => !!document.getElementById('zm-spread-num'), null, { timeout: 5000 });
  expect(await unitOf(page, ['zm-spread-num', 'zm-maxop-num', 'zm-curve-num'])).toEqual({ 'zm-spread-num': 'px', 'zm-maxop-num': '%', 'zm-curve-num': '%' });
  expect(errs, errs.join('\n')).toEqual([]);
});
