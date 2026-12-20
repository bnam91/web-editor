/* section-fkey-264-r4-panel-badge-f4 — #264 섹션 F 핫키 R4(현빈 «시안대로 가자» · 지디 GO · 탑 261216 · 앱 0 · 줄마다 파일 따로 · 바탕 train 머리)
 *   앱 = js/editor.js 섹션 F 핫키(이스터에그 fkeyHotkeys 기본 켬 · localStorage section-fkey-map · 새 키 0 · 시험도 그 키만 봄)
 *   R4 [빨] 우측패널 섹션 머리에 F 딱지(등록된 섹션 고름 = 머리에 «F1»)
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
test('R4 [빨] 우측패널 섹션 머리에 F 딱지(등록된 섹션 고름 = 머리에 «F1»)', async ({ page }) => {
  const errs = await scene(page);
  await page.keyboard.press('Shift+F1'); await f2(page);
  await page.evaluate(async () => { window.deselectAll(); await window.showSectionProperties(document.getElementById('s1')); }); await f2(page);
  const head = await page.evaluate(() => { const P = document.getElementById('panel-right'); const h = P.querySelector('.prop-block-label') || P.querySelector('.prop-section'); return h ? h.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) : null; });
  const b = await badges(page, '#panel-right .prop-block-label');
  expect(head, '[전제] 우측패널 섹션 머리 있음').not.toBeNull();
  expect(b.includes('F1'), `#264 R4 우측패널 섹션 머리 F 딱지 없음(머리 «${head}»)`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
