/* rp-258-icon-dblclick-iconify-f5.dom.spec.js — 우측패널 RP-NEXT15 #258(T2-15510-30) 빨 먼저 · 시험 손 f5 ≠ 고칠 손 f3 · 앱 0 · ng df1ab98df 위
 *   아이콘 에셋 블럭(.icon-block · icn_) 더블클릭 = 인포그래픽처럼 아이코니파이 패널(#iconify-modal · panels/iconify-panel.js openIconifyModal 그 모듈) 뜸
 *   ※ 고른 아이콘이 그 블럭에 들어가는지(바로 삽입)는 아이코니파이 망(API) 이 있어야 해 여기 밖 — 미카사 실클릭 몫 */
const { test, expect } = require('@playwright/test');
const { openBlock, raf } = require('./_golden0915.js'); const { waitStableRect } = require('./_root-harness.js');
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>';

test('#258 아이콘 에셋 더블클릭 = 아이코니파이 패널 뜸', async ({ page }) => {
  const errs = await openBlock(page, `addIconifyBlock('mdi:home', ${JSON.stringify(SVG)}, 64)`, 'icon-block'); await raf(page);
  const m = await page.evaluate(() => { const b = window.__gT; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect();
    return { root: `${b.tagName}.${b.className}`, id: b.id, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, modal: !!document.getElementById('iconify-modal') }; });
  console.log('ICN-SHAPE', JSON.stringify(m));
  expect(m.id, '[전제] 아이콘 블럭 id = icn_').toMatch(/^icn_/);
  expect(m.w, '[전제] 아이콘 블럭 보임').toBeGreaterThan(0); Object.assign(m, await waitStableRect(page, `[id="${m.id}"]`, { center: true }).then((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }))); /* #39 누를 점 = 멈춘 뒤 */
  await page.mouse.dblclick(m.x, m.y);
  await expect.soft(page.locator('#iconify-modal'), '★더블클릭 = 아이코니파이 패널 뜸(#258)').toBeVisible({ timeout: 5000 });
  expect.soft(await page.evaluate((id) => !!document.getElementById(id), m.id), '[지킴] 그 아이콘 블럭 그대로 있음').toBe(true);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
