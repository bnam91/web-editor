/* section-fkey-264-r3-layer-badge-f4 — #264 섹션 F 핫키 R3(현빈 «시안대로 가자» · 지디 GO · 탑 261216 · 앱 0 · 줄마다 파일 따로 · 바탕 train 머리)
 *   앱 = js/editor.js 섹션 F 핫키(이스터에그 fkeyHotkeys 기본 켬 · localStorage section-fkey-map · 새 키 0 · 시험도 그 키만 봄)
 *   R3 [빨] 레이어 패널 섹션 줄 F 딱지 = .layer-item-type 열 · 오른끝 x = GAP·TEXT 라벨과 같음 · 글자색 --ui-text · 점선 0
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
test('R3 [빨] 레이어 패널 섹션 줄 F 딱지 = .layer-item-type 열 · 오른끝 x = GAP·TEXT 라벨과 같음 · 글자색 --ui-text · 점선 0', async ({ page }) => {
  const errs = await scene(page);
  await page.keyboard.press('Shift+F1'); await f2(page); await page.evaluate(() => window.buildLayerPanel?.()); await f2(page);
  const r = await page.evaluate(() => { const hs = [...document.querySelectorAll('.layer-section-header')]; const h = hs[0];
    const bd = h ? [...h.querySelectorAll('*')].find((e) => !e.children.length && /^F1$/.test(e.textContent.trim())) : null;
    const types = [...document.querySelectorAll('.layer-item .layer-item-type')].filter((e) => /GAP|TEXT/i.test(e.textContent) && e.offsetParent);
    const probe = document.createElement('span'); probe.style.color = 'var(--ui-text)'; document.body.appendChild(probe); const want = getComputedStyle(probe).color; probe.remove();
    if (!bd) return { badge: false, types: types.length };
    const cs = getComputedStyle(bd), br = bd.getBoundingClientRect(); const rights = types.map((t) => Math.round(t.getBoundingClientRect().right));
    return { badge: true, inTypeCol: bd.classList.contains('layer-item-type') || !!bd.closest('.layer-item-type'), right: Math.round(br.right), rights: [...new Set(rights)], color: cs.color === want, dashed: [cs.borderTopStyle, cs.borderBottomStyle, cs.borderLeftStyle, cs.borderRightStyle].includes('dashed'), types: types.length }; });
  expect(r.types > 0, `[전제] 레이어 패널에 GAP·TEXT 줄 라벨 있음(${r.types})`).toBe(true);
  expect({ badge: r.badge, inTypeCol: r.inTypeCol, rightSame: r.badge && r.rights.length > 0 && r.rights.every((x) => Math.abs(x - r.right) <= 1), color: r.color, dashed: r.dashed }, `#264 R3 레이어 섹션 줄 F 딱지 꼴(${JSON.stringify(r)})`).toEqual({ badge: true, inTypeCol: true, rightSame: true, color: true, dashed: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});
