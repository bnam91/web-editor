/* rp-fnt4-recent-label-en-f4.dom.spec.js — FNT4(#427 곁 · 지디 · 미카사3 #432 실앱 곁 · 바탕 train 7688f3c9e · 고칠 손 f9 · 시험만)
 *   글 고른 패널의 «최근» 줄 라벨(.cv-chips-label) = «Recent»
 *   R1 최근 효과 줄(#txt-fx-recent-row · 형광펜 최근 하나 있는 장면) 라벨 = «Recent»
 *   R2 같은 패널에 보이는 «최근» 줄 라벨 전부(공용 칩 줄 text-style-chips = 글·인용·섹션 배경 등 같은 부품 · 글 패널 대표) = «Recent» · 한글 0
 *   R3 색 고르개 출처 select ▾(.goya-cp-popover [data-el=swSrc]) 목록 = «On this page» · «Recent colors»(글 색 견본 진짜 누름으로 엶 · 최근 색 하나 있는 장면)
 *   칩 맛보기 글자 «가» = 단언 0 · 라벨·칩 title 한글 = #393 몫 단언 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s = await window.addSection(); s.id = 'sF'; s.classList.add('selected');
    const D = window.DesignSystem; D.pushTextStyleHistory('hl', { '--tb-hl-color': '#ff0000' }); D.pushColorHistory('#123456');
    const before = new Set([...document.querySelectorAll('#canvas .text-block')].map((e) => e.id));
    window.addTextBlock('body', { content: '가나다' });
    const tb = [...document.querySelectorAll('#canvas .text-block')].find((e) => !before.has(e.id));
    window.showTextProperties(tb); return tb.id;
  });
  await page.waitForSelector('#txt-fx-recent-row', { state: 'attached' });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return { errs, id };
}
const labels = (page) => page.evaluate(() => {
  const fx = document.getElementById('txt-fx-recent-row');
  const vis = (e) => !e.closest('[hidden]') && e.getClientRects().length > 0;
  return { fx: fx ? { hidden: fx.hidden, chips: fx.querySelectorAll('.ts-chip').length, lab: fx.querySelector('.cv-chips-label')?.textContent.trim() ?? null } : null,
    all: [...document.querySelectorAll('#panel-right :is(.ts-recent-row, .cv-recent-row) > .cv-chips-label')].filter(vis).map((e) => ({ row: e.parentElement?.id || e.parentElement?.className || '', t: e.textContent.trim() })) };
});
test('R1 최근 효과 줄 라벨 = «Recent»', async ({ page }) => {
  const { errs } = await scene(page);
  const r = await labels(page);
  console.log('[R1]', JSON.stringify(r));
  expect(r.fx && !r.fx.hidden && r.fx.chips >= 1, '[전제] 최근 효과 줄 보임 · 칩 하나 이상').toBe(true);
  expect(r.fx.lab, 'R1 ★최근 효과 줄 라벨').toBe('Recent');
  expect(errs).toEqual([]);
});
test('R2 글 패널에 보이는 «최근» 줄 라벨 전부 = «Recent» · 한글 0', async ({ page }) => {
  const { errs } = await scene(page);
  const r = await labels(page);
  console.log('[R2]', JSON.stringify(r.all));
  expect(r.all.length >= 1, `[전제] 최근 줄 라벨 하나 이상 보임(${r.all.length})`).toBe(true);
  expect(r.all.filter((x) => x.t !== 'Recent' || /[가-힣]/.test(x.t)), 'R2 ★«Recent» 아닌 최근 줄 라벨').toEqual([]);
  expect(errs).toEqual([]);
});
test('R3 색 고르개 출처 select ▾ = «On this page» · «Recent colors»', async ({ page }) => {
  const { errs } = await scene(page);
  await page.waitForSelector('#txt-color', { state: 'attached' });
  const sw = await page.evaluate(() => { const el = document.getElementById('txt-color').closest('.prop-color-swatch'); el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.move(sw[0], sw[1]); await page.mouse.down(); await page.mouse.up();
  await page.waitForSelector('.goya-cp-popover:not([hidden])', { timeout: 5000 });
  const opts = await page.evaluate(() => { const s = document.querySelector('.goya-cp-popover [data-el="swSrc"]'); return s ? [...s.options].map((o) => ({ v: o.value, t: o.textContent.trim() })) : null; });
  console.log('[R3]', JSON.stringify(opts));
  expect(opts && opts.some((o) => o.v === 'recent'), '[전제] 출처 select · recent 항목').toBe(true);
  expect(opts.map((o) => o.t), 'R3 ★출처 목록 글').toEqual(['On this page', 'Recent colors']);
  expect(errs).toEqual([]);
});
