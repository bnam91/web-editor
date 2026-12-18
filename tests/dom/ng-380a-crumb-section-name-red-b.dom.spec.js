/* ng-380a-crumb-section-name-red-b.dom.spec.js — #380 곁 새 줄 ①(지디) 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 ng e80467f8d · 고칠 손 s0pos
 *   지금: 새 그리드 칸 고른 채 패널 빵부스러기(#gf-path) 첫 마디 = 고정 글 «섹션»(js/frame-grid.js:1468 _pathSegs)
 *   판: 첫 마디 = 그 섹션의 레이어 이름(레이어 패널과 같은 글 · Grid 마디가 레이어 이름 Grid 와 같은 꼴) · 이름 없으면 «Section»
 *   ★s0pos 짚음(탑-b 261219): 레이어 패널 섹션 글 = sec._name || dataset.name || «Section»(layer-panel.js:139) · 이름 바꾸기 = _name + dataset.name(:240) · dataset.layerName 안 씀
 *   R1 레이어 패널 이름 바꾸기(이름 진짜 더블클릭 → «Hero» → Enter · 안 열리면 키 둘) → 첫 마디 = 패널 글 «Hero»
 *   R2 addSection 기본 이름 «Section 01» → 첫 마디 = 패널 글 · R2b 이름 키 둘 다 지움 → «Section»
 *   [전제] 레이어 패널 그 섹션 줄 글 = 기대 글
 *   K1 [대조] Grid 마디 = «Grid» 그대로
 *   고름 = _ng-clip-scene pickCell(그리드 → 칸 · 점 임자 [전제]) · 빈 칸(r2c1) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { scene, pickCell, frames2 } = require('./_ng-clip-scene.js');

const segs = (page) => page.evaluate(() => [...document.querySelectorAll('#gf-path .gf-path-seg')].map((b) => ({ lv: b.dataset.gfPath, t: b.textContent.trim() })));
const layerName = (page) => page.evaluate(() => document.querySelector('.layer-section-name')?.textContent.trim() ?? null);   // 장면 섹션 하나 = 첫 섹션 줄
/* name: 문자열 = 레이어 패널 이름 바꾸기 길(이름 진짜 더블클릭 → 글 → Enter · layer-panel.js:240 = _name + dataset.name) · 'none' = 이름 키 둘 다 지움 · null = addSection 기본 */
async function go(page, name) {
  const s = await scene(page);
  if (typeof name === 'string' && name !== 'none') {
    await page.evaluate(() => window.buildLayerPanel?.()); await frames2(page);
    const el = page.locator('.layer-section-name').first(); await el.scrollIntoViewIfNeeded(); await el.dblclick(); await frames2(page);
    const ed = await page.evaluate(() => document.querySelector('.layer-section-name')?.isContentEditable);
    if (ed) { await page.keyboard.press('Meta+a'); await page.keyboard.type(name); await page.keyboard.press('Enter'); await frames2(page); }
    else await page.evaluate(({ sec, name }) => { const x = document.getElementById(sec); x._name = name; x.dataset.name = name; window.buildLayerPanel?.(); }, { sec: s.sec, name });   // 더블클릭 길이 안 열리면 같은 키 둘(:240)
    console.log('#380a 이름 길', ed ? '더블클릭' : '키 둘');
  }
  if (name === 'none') await page.evaluate((sec) => { const x = document.getElementById(sec); delete x._name; delete x.dataset.name; window.buildLayerPanel?.(); }, s.sec);
  await frames2(page);
  await pickCell(page, s, 2); await frames2(page);
  const p = await segs(page);
  expect(p.map((x) => x.lv).slice(0, 3), `[전제] 빵부스러기 = 섹션 › Grid › 칸(${JSON.stringify(p)})`).toEqual(['section', 'grid', 'cell']);
  return { s, p, layer: await layerName(page) };
}
test('R1 ★섹션 이름 «Hero»(레이어 패널 이름 바꾸기) → 칸 고름 = 첫 마디 «Hero»', async ({ page }) => {
  const { s, p, layer } = await go(page, 'Hero'); console.log('#380a R1', layer, JSON.stringify(p));
  expect(layer, '[전제] 레이어 패널 섹션 줄 = Hero').toBe('Hero');
  expect(p[0].t, '★R1 첫 마디 = 레이어 패널 글').toBe(layer);
  expect(s.errs).toEqual([]);
});
test('R2 ★addSection 기본 이름 섹션 → 첫 마디 = 레이어 패널 글(«Section 01» · block-factory.js:1510)', async ({ page }) => {
  const { s, p, layer } = await go(page, null); console.log('#380a R2', layer, JSON.stringify(p));
  expect(layer, '[전제] 레이어 패널 섹션 줄 = Section 01').toBe('Section 01');
  expect(p[0].t, '★R2 첫 마디 = 레이어 패널 글').toBe(layer);
  expect(s.errs).toEqual([]);
});
test('R2b ★이름 키 둘 다 지운 섹션 → 첫 마디 «Section»(한글 «섹션» 0)', async ({ page }) => {
  const { s, p, layer } = await go(page, 'none'); console.log('#380a R2b', layer, JSON.stringify(p));
  expect(layer, '[전제] 레이어 패널 섹션 줄 = Section').toBe('Section');
  expect(p[0].t, '★R2b 첫 마디 = Section').toBe('Section');
  expect(s.errs).toEqual([]);
});
test('K1 [대조] Grid 마디 = «Grid» 그대로', async ({ page }) => {
  const { s, p } = await go(page, 'Hero');
  expect(p[1].t, 'K1').toBe('Grid');
  expect(s.errs).toEqual([]);
});
