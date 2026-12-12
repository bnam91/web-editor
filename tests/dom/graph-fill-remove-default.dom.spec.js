/* graph-fill-remove-default.dom.spec.js — GRAPH-LABEL-COLOR-REMOVE-NOOP-01(0914-KNOWN-ISSUES:133 · 0.9.15 큐 · f4 · 지디 09:5x) 빨 먼저 · 앱 손 0
 *   ① 기본 색(labelColor 키 없음) = Design › Fill 줄 끝 − 흐림(aria-disabled · native disabled 0) + 까닭 title «Already default» — 지금 앱 = 눌러도 그대로(빨이 맞음)
 *   ② [양성대조] 색 고른 뒤(labelColor 키 있음) = − 살아 있음 · 누르면 키 지워져 기본 색 — 지금 앱 초(고친 뒤도 초여야)
 *   바탕 train ddbe89304 · 칸 = #grb-fillsec-remove(_fill-section.js 공용 − · prop-graph.js:1144 adapter.none = delete labelColor) */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const rmState = (page) => page.evaluate(() => { const b = document.getElementById('grb-fillsec-remove'); if (!b) return null;
  return { dis: b.getAttribute('aria-disabled'), nat: b.disabled === true, title: b.getAttribute('title'), vis: b.getClientRects().length > 0 }; });

test('G1 기본 색(labelColor 없음) — Fill − 흐림 + 까닭 «Already default»', async ({ page }) => {
  await openBlock(page, 'addGraphBlock()', 'graph-block'); await rpTab(page, 'design'); await raf(page);
  expect(await page.evaluate(() => window.__ccT?.dataset.labelColor ?? null), '[전제] 새 그래프 = labelColor 키 없음').toBeNull();
  const s = await rmState(page);
  expect(s, '[전제] #grb-fillsec-remove 있음').not.toBeNull();
  expect(s.vis, '[전제] − 보임(Design 탭)').toBe(true);
  expect.soft(s.dis, '★기본 색 = − aria-disabled="true"(눌러도 바뀔 것 없음 · KNOWN:133)').toBe('true');
  expect.soft(s.title, '★까닭 title «Already default»').toBe('Already default');
  expect.soft(s.nat, '★native disabled 0(막힘 = aria-disabled)').toBe(false);
});

test('G2 [양성대조] 색 고른 뒤 — Fill − 살아 있음 · 누르면 labelColor 지워짐(기본 색)', async ({ page }) => {
  await openBlock(page, 'addGraphBlock()', 'graph-block');
  await page.evaluate(() => { const b = window.__ccT; b.dataset.labelColor = '#ff3366'; window.renderGraph?.(b); window.showGraphProperties(b); });
  await rpTab(page, 'design'); await raf(page);
  const s = await rmState(page);
  expect(s, '[전제] #grb-fillsec-remove 있음').not.toBeNull();
  expect(s.dis, '− 살아 있음(aria-disabled 아님)').not.toBe('true');
  await page.locator('#grb-fillsec-remove').click(); await raf(page);
  expect(await page.evaluate(() => window.__ccT?.dataset.labelColor ?? null), '− 누름 → labelColor 키 지워짐(기본 색)').toBeNull();
});
