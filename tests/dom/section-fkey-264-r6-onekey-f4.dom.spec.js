/* section-fkey-264-r6-onekey-f4 — #264 섹션 F 핫키 R6(지디 ⓐ «한 섹션 한 키» = 시안 정본 · 탑 261216 · 앱 0 · 줄마다 파일 따로 · 바탕 typo tp/0915-fkey-264-typo b749e0b69)
 *   R6 [빨] 섹션 s1 에 ⇧F1 → 같은 s1 에 ⇧F2 = 맵에 s1 은 F2 하나(F1 빠짐) · 레이어 딱지 하나(F2) · 이력 칸 0
 *   앱 = js/editor.js 섹션 F 핫키(localStorage section-fkey-map · 새 키 0 · 시험도 그 키만 봄)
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
test('R6 [빨] 한 섹션 한 키: s1 ⇧F1 → s1 ⇧F2 = 맵 s1 은 F2 하나 · 딱지 F2 하나 · 이력 칸 0', async ({ page }) => {
  const errs = await scene(page);
  const tip = () => page.evaluate(() => { const t = window.getHistoryTip?.(); return t ? t.pos + '/' + t.len : 'n'; });
  const t0 = await tip();
  await page.keyboard.press('Shift+F1'); await f2(page);
  expect(await map(page), '[전제] ⇧F1 = s1 등록').toEqual({ 1: 's1' });
  await page.keyboard.press('Shift+F2'); await f2(page); await page.evaluate(() => window.buildLayerPanel?.()); await f2(page);
  const m = await map(page), b = await layerRowBadges(page, 's1'), t1 = await tip();
  expect({ map: m, badge: b, hist: t1 === t0 }, `#264 R6 한 섹션 한 키(맵 ${JSON.stringify(m)} · s1 딱지 ${JSON.stringify(b)} · 이력 ${t0} → ${t1})`).toEqual({ map: { 2: 's1' }, badge: ['F2'], hist: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
