/* section-fkey-264-r2-move-f4 — #264 섹션 F 핫키 R2(현빈 «시안대로 가자» · 지디 GO · 탑 261216 · 앱 0 · 줄마다 파일 따로 · 바탕 train 머리)
 *   앱 = js/editor.js 섹션 F 핫키(이스터에그 fkeyHotkeys 기본 켬 · localStorage section-fkey-map · 새 키 0 · 시험도 그 키만 봄)
 *   R2 다른 섹션에서 ⇧F1 = 그 키 옮김(한 키 한 섹션 · 옛 섹션 딱지 사라짐 · 새 섹션 딱지)
 * 고정 대기 0(조건 기다림 · rAF 둘). 안 잰 것: 실앱 Fn 키 · 다른 페이지 · 저장 파일.
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const until = async (page, fn, arg) => { await page.waitForFunction(fn, arg, { timeout: 2000 }).catch(() => {}); await f2(page); };
/* 섹션 둘(s1·s2) · section-fkey-map 비움 · 이스터에그(fkeyHotkeys) 기본 켬 · s1 고름 */
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    localStorage.removeItem('section-fkey-map');
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    for (const id of ['s1', 's2']) { const s = await window.addSection(); s.id = id; window.selectSection(s); window.addTextBlock('body'); window.addGapBlock?.(); }
    window.deselectAll(); window.selectSection(document.getElementById('s1')); window.buildLayerPanel?.(); document.activeElement?.blur?.();
  });
  await f2(page);
  return errs;
}
const map = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('section-fkey-map') || '{}'));
const pick = async (page, id) => { await page.evaluate((id) => { window.deselectAll(); window.selectSection(document.getElementById(id)); window.buildLayerPanel?.(); document.activeElement?.blur?.(); }, id); await f2(page); };
/* F 딱지 = 글이 정확히 «F1»~«F9» 인 요소(잎) */
const badges = (page, rootSel) => page.evaluate((rootSel) => [...document.querySelectorAll(rootSel + ' *')].filter((e) => !e.children.length && /^F[1-9]$/.test(e.textContent.trim()) && e.offsetParent).map((e) => e.textContent.trim()), rootSel);
const layerRowBadges = (page, secId) => page.evaluate((secId) => { const name = document.getElementById(secId)?.dataset.name || '';
  const h = [...document.querySelectorAll('.layer-section-header')].find((x) => x._block === document.getElementById(secId) || x.dataset.id === secId || x.closest('[data-section-id]')?.dataset.sectionId === secId) || [...document.querySelectorAll('.layer-section-header')][['s1', 's2'].indexOf(secId)];
  return h ? [...h.querySelectorAll('*')].filter((e) => !e.children.length && /^F[1-9]$/.test(e.textContent.trim())).map((e) => e.textContent.trim()) : null; }, secId);
test('R2 다른 섹션에서 ⇧F1 = 그 키 옮김(한 키 한 섹션 · 옛 섹션 딱지 사라짐 · 새 섹션 딱지)', async ({ page }) => {
  const errs = await scene(page);
  await page.keyboard.press('Shift+F1'); await f2(page);
  await pick(page, 's2'); await page.keyboard.press('Shift+F1'); await f2(page); await page.evaluate(() => window.buildLayerPanel?.()); await f2(page);
  const m = await map(page), b1 = await layerRowBadges(page, 's1'), b2 = await layerRowBadges(page, 's2');
  expect({ key1: m['1'], oldBadge: (b1 || []).includes('F1'), newBadge: (b2 || []).includes('F1') }, `#264 R2 ⇧F1 옮김(맵 ${JSON.stringify(m)} · s1 딱지 ${JSON.stringify(b1)} · s2 딱지 ${JSON.stringify(b2)})`).toEqual({ key1: 's2', oldBadge: false, newBadge: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
