/* rp-261-infographic-label-f5.dom.spec.js — #261 T2-15510-33 빨 먼저 · 시험 손 f5 · 앱 0 · train 93dd23780 위
 *   원문: [그래프 블럭] 인포그래픽 버튼 → 좌측 레이어가 «그리드블럭»으로 표시 · 우측패널 상단도 같음
 *   지금 = addInfographicBlock(grid-infographic.js:255) = addGridBlock(opts) + data-ifg-preset · 레이어 감지(layer-panel-items.js)·패널 머리 = 그리드 이름
 *   ★인포그래픽 블럭 = 레이어 줄 이름 · 우측패널 머리 이름이 «Infographic/인포그래픽»(그리드 이름 아님)
 *   [양성대조] 그냥 그리드 = 그리드 이름 그대로 · 두 자리 이름 = 같은 판에서 잰 값으로 견줌 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function addVia(page, fn) {
  const id = await page.evaluate((fn) => { window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(sec); window._activeFrame = null;
    const pre = new Set(document.querySelectorAll('#canvas .grid-block')); (new Function(fn))(); const b = [...document.querySelectorAll('#canvas .grid-block')].find((e) => !pre.has(e));
    window.deselectAll(); window.selectBlock?.(b.id); window.buildLayerPanel?.(); return b.id; }, fn);
  await raf(page);
  return id;
}
const names = (page, id) => page.evaluate((i) => {
  const b = document.getElementById(i), row = b.closest('.row');
  const it = [...document.querySelectorAll('.layer-item, .layer-frame, [class*=layer]')].find((x) => x._dragTarget === b || x._dragTarget === row);
  const txt = (e) => (e?.querySelector('.layer-name, .layer-item-name, .layer-label')?.textContent || e?.getAttribute('aria-label') || e?.textContent || '').trim();
  return { ifg: b.dataset.ifgPreset ?? null, layer: it ? txt(it) : null, layerType: it?.querySelector('.layer-item-type')?.textContent.trim() ?? null,
    head: document.querySelector('#panel-right .prop-block-name')?.textContent.trim() ?? null };
}, id);

test('#261 인포그래픽 = 레이어 줄·우측 머리 이름 «Infographic» · [양성대조] 그리드 = 그리드 이름', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.addSection(); });
  const g = await addVia(page, 'window.addGridBlock()');
  const G = await names(page, g);
  const i = await addVia(page, 'window.addInfographicBlock()');
  const I = await names(page, i);
  console.log('NAMES', JSON.stringify({ G, I }));
  expect(G.layer && G.head, '[양성대조 전제] 그리드 레이어 줄·머리 이름 잼').toBeTruthy();
  expect(I.ifg, '[전제] 인포그래픽 = data-ifg-preset 있음').not.toBe(null);
  const IFG = /infographic|인포그래픽/i;
  expect.soft(IFG.test(`${I.layer} ${I.layerType || ''}`), `★인포그래픽 레이어 줄 = «Infographic» 이름(지금 «${I.layer}» · 그리드 «${G.layer}»)`).toBe(true);
  expect.soft(IFG.test(I.head || ''), `★인포그래픽 우측패널 머리 = «Infographic» 이름(지금 «${I.head}» · 그리드 «${G.head}»)`).toBe(true);
  expect.soft(IFG.test(`${G.layer} ${G.head}`), '[양성대조] 그냥 그리드 = 인포그래픽 이름 아님').toBe(false);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
