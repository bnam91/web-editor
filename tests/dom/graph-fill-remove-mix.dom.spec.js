/* graph-fill-remove-mix.dom.spec.js — 새 결함(지디 261213 07:5x): Graph Fill − 누른 뒤 라벨 색 칸이 «Mix» → 기본(labelColor 없음)이면 hex 값 빔 + placeholder «Default»(− «Already default» 짝) · 빨 먼저 · f4 · 앱 0 · 고침 = s0fill(_wireGraphColor unset 길만 · 저장 0)
 *   ★기대 갈음(지디 07:5x): 앞 판 «333333» 틀림 — 값·카테고리 라벨 기본색이 달라 한 색으로 보이면 거짓 색 → 빈 값 + «Default»
 *   칸 = #grb-label-hex(colorFieldHTML idPrefix grb-label · prop-graph.js:547) · − = #grb-fillsec-remove(adapter.none = delete labelColor)
 *   지금 앱: − 뒤 labelColor 없음 + 값/카테고리 두 기본색 달라 _lblShown.mixed → _wireGraphColor(:110) hex.value '' · placeholder «Mix» (빨이 맞음)
 *   [양성대조] 색 고른 상태 = hex 그 색(초 · 고친 뒤도 초) · 바탕 train f9dde3289 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const hexOf = (page) => page.evaluate(() => { const h = document.getElementById('grb-label-hex'); return h ? { v: h.value, ph: h.getAttribute('placeholder') || '', mixed: !!h.closest('[data-mixed="1"]') } : null; });

test('M1 Fill − 누른 뒤(기본) — 라벨 색 칸 값 빔 + placeholder «Default» · Mix 0', async ({ page }) => {
  await openBlock(page, 'addGraphBlock()', 'graph-block');
  await page.evaluate(() => { const b = window.__ccT; b.dataset.labelColor = '#ff3366'; window.renderGraph?.(b); window.showGraphProperties(b); });
  await rpTab(page, 'design'); await raf(page);
  expect(await page.locator('#grb-fillsec-remove').count(), '[전제] Fill − 있음').toBe(1);
  await page.locator('#grb-fillsec-remove').click(); await raf(page);
  expect(await page.evaluate(() => window.__ccT?.dataset.labelColor ?? null), '[전제] − 누름 → labelColor 지워짐').toBeNull();
  await rpTab(page, 'design'); await raf(page);
  const h = await hexOf(page);
  expect(h, '[전제] #grb-label-hex 있음').not.toBeNull();
  expect.soft(h.v, '★− 뒤(labelColor 없음 = 기본) hex 값 빔(거짓 한 색 0)').toBe('');
  expect.soft(h.ph, '★placeholder «Default»(− title «Already default» 짝 · 지금 «Mix»)').toBe('Default');
  expect.soft(/mix/i.test(h.v + ' ' + h.ph) || h.mixed, '★Mix 0(값·placeholder·data-mixed)').toBe(false);
});

test('M2 [양성대조] 색 고른 상태 — 라벨 색 칸 = 그 색', async ({ page }) => {
  await openBlock(page, 'addGraphBlock()', 'graph-block');
  await page.evaluate(() => { const b = window.__ccT; b.dataset.labelColor = '#ff3366'; window.renderGraph?.(b); window.showGraphProperties(b); });
  await rpTab(page, 'design'); await raf(page);
  const h = await hexOf(page);
  expect(h, '[전제] #grb-label-hex 있음').not.toBeNull();
  expect(h.v.replace('#', '').toUpperCase(), '고른 색 그대로').toBe('FF3366');
  expect(/mix/i.test(h.v + ' ' + h.ph), 'Mix 0').toBe(false);
});
