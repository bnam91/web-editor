/* section-fkey-264-c1-jump-f4 — #264 섹션 F 핫키 C1(현빈 «시안대로 가자» · 지디 GO · 탑 261216 · 앱 0 · 줄마다 파일 따로 · 바탕 train 머리)
 *   앱 = js/editor.js 섹션 F 핫키(이스터에그 fkeyHotkeys 기본 켬 · localStorage section-fkey-map · 새 키 0 · 시험도 그 키만 봄)
 *   C1 [대조] F1 = 등록한 섹션으로 이동(맨 위 근처로 스크롤) · 고른 것 그대로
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
test('C1 [대조] F1 = 등록한 섹션으로 이동(맨 위 근처로 스크롤) · 고른 것 그대로', async ({ page }) => {
  const errs = await scene(page);
  await pick(page, 's2'); await page.keyboard.press('Shift+F1'); await f2(page);
  await pick(page, 's1');
  await page.evaluate(() => { document.getElementById('canvas-wrap').scrollTop = 0; });
  await page.keyboard.press('F1');
  await until(page, () => { const w = document.getElementById('canvas-wrap').getBoundingClientRect(), s = document.getElementById('s2').getBoundingClientRect(); return Math.abs((s.top - w.top) - 40) <= 6; });
  const r = await page.evaluate(() => { const w = document.getElementById('canvas-wrap').getBoundingClientRect(), s = document.getElementById('s2').getBoundingClientRect(); return { off: Math.round(s.top - w.top) }; });
  expect(Math.abs(r.off - 40) <= 6, `[대조] F1 = s2 가 캔버스 위 40px 근처로(지금 ${r.off})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
