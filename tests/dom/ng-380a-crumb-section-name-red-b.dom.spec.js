/* ng-380a-crumb-section-name-red-b.dom.spec.js — #380 곁 새 줄 ①(지디) 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 ng e80467f8d · 고칠 손 s0pos
 *   지금: 새 그리드 칸 고른 채 패널 빵부스러기(#gf-path) 첫 마디 = 고정 글 «섹션»(js/frame-grid.js:1468 _pathSegs)
 *   판: 첫 마디 = 그 섹션의 레이어 이름(레이어 패널과 같은 글 · Grid 마디가 레이어 이름 Grid 와 같은 꼴) · 이름 없으면 «Section»
 *   R1 섹션 레이어 이름 «Hero» → 칸 고름 → 첫 마디 = «Hero»
 *   R2 이름 없는 섹션 → 첫 마디 = «Section»(한글 «섹션» 0)
 *   K1 [대조] Grid 마디 = «Grid» 그대로
 *   고름 = _ng-clip-scene pickCell(그리드 → 칸 · 점 임자 [전제]) · 빈 칸(r2c1) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { scene, pickCell, frames2 } = require('./_ng-clip-scene.js');

const segs = (page) => page.evaluate(() => [...document.querySelectorAll('#gf-path .gf-path-seg')].map((b) => ({ lv: b.dataset.gfPath, t: b.textContent.trim() })));
async function go(page, name) {
  const s = await scene(page);
  if (name) await page.evaluate(({ sec, name }) => { document.getElementById(sec).dataset.layerName = name; window.buildLayerPanel?.(); }, { sec: s.sec, name });
  if (name) expect(await page.evaluate((sec) => document.getElementById(sec).dataset.layerName, s.sec), '[전제] 섹션 레이어 이름').toBe(name);
  await pickCell(page, s, 2); await frames2(page);
  const p = await segs(page);
  expect(p.map((x) => x.lv).slice(0, 3), `[전제] 빵부스러기 = 섹션 › Grid › 칸(${JSON.stringify(p)})`).toEqual(['section', 'grid', 'cell']);
  return { s, p };
}
test('R1 ★섹션 레이어 이름 «Hero» → 칸 고름 = 빵부스러기 첫 마디 «Hero»', async ({ page }) => {
  const { s, p } = await go(page, 'Hero'); console.log('#380a R1', JSON.stringify(p));
  expect(p[0].t, '★R1 첫 마디 = 섹션 레이어 이름').toBe('Hero');
  expect(s.errs).toEqual([]);
});
test('R2 ★이름 없는 섹션 → 첫 마디 «Section»(한글 «섹션» 0)', async ({ page }) => {
  const { s, p } = await go(page, null); console.log('#380a R2', JSON.stringify(p));
  expect(p[0].t, '★R2 첫 마디 = Section').toBe('Section');
  expect(s.errs).toEqual([]);
});
test('K1 [대조] Grid 마디 = «Grid» 그대로', async ({ page }) => {
  const { s, p } = await go(page, 'Hero');
  expect(p[1].t, 'K1').toBe('Grid');
  expect(s.errs).toEqual([]);
});
