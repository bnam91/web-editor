/* section-fkey-264-r7-off-nobadge-f4 — #264 섹션 F 핫키 R7(지디 · 탑 261216 · 앱 0 · 줄마다 파일 따로 · 바탕 typo tp/0915-fkey-264-typo b749e0b69)
 *   R7 [빨] 섹션 F 키 기능 끔(이스터에그 fkeyHotkeys = false · 설정 길 그대로 window.saveSettings → settings:changed) → 레이어 섹션 줄·우측패널 섹션 머리 F 딱지 0
 *   R7C [대조] 켬(fkeyHotkeys = true · 같은 길) → 딱지 보임
 *   하네스 electronAPI = 가짜(늘 null) → setSettings 만 «patch 를 지금 설정에 합쳐 돌려주는» main 흉내로 바꿈(saveSettings 몸은 앱 그대로)
 *   ★고침(네갭 REVIEW-e083b2e77): 설정 바꾼 뒤 기다림의 .catch 삼킴 걷음 — 손 다시 그림 «전»에 2초 안 딱지 갱신 = 단언(시간 넘김 = 빨)
 *   맵은 손 0(끔 = 딱지만 숨김 · 맵 지움 여부는 안 잼) · 안 잰 것: 설정 모달 체크박스 클릭 · 앱 다시 띄움.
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
const setEgg = async (page, on) => { await page.evaluate(async (on) => {
  const cur = () => JSON.parse(JSON.stringify(window._settings || {}));
  window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'setSettings' ? async (p) => { const n = cur(); for (const [a, v] of Object.entries(p)) n[a] = (v && typeof v === 'object' && !Array.isArray(v)) ? { ...(n[a] || {}), ...v } : v; return n; } : () => Promise.resolve(null)) });
  await window.saveSettings({ easterEggs: { fkeyHotkeys: on } }); }, on); await f2(page); };
const redraw = async (page) => { await page.evaluate(async () => { window.deselectAll(); window.selectSection(document.getElementById('s1')); window.buildLayerPanel?.(); await window.showSectionProperties(document.getElementById('s1')); document.activeElement?.blur?.(); }); await f2(page); };
async function both(page, on) {
  const errs = await scene(page);
  await page.keyboard.press('Shift+F1'); await f2(page); await redraw(page);
  expect({ map: await map(page), layer: await layerRowBadges(page, 's1'), panel: await badges(page, '#panel-right .prop-block-label') }, '[전제] 켠 채 ⇧F1 = s1 등록 · 레이어·패널 딱지 F1').toEqual({ map: { 1: 's1' }, layer: ['F1'], panel: ['F1'] });
  await setEgg(page, on);
  expect(await page.evaluate(() => window.isEasterEggEnabled('fkeyHotkeys')), '[전제] 설정 길로 fkeyHotkeys = ' + on).toBe(on);
  /* ★네갭 REVIEW-e083b2e77: 예전엔 이 기다림을 .catch 로 삼켜 «설정 바뀜 → 딱지 갱신» 구멍을 못 봄 → 삼킴 걷음(2초 넘김 = 빨 · 수 보임) */
  await expect.poll(async () => { const n = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-block-label *, .layer-section-header *')].filter((e) => !e.children.length && /^F[1-9]$/.test(e.textContent.trim()) && e.offsetParent).length); return on ? n > 0 : n; },
    { message: `#264 R7 설정 길로 fkeyHotkeys=${on} 뒤 2초 안 딱지 ${on ? '보임' : '0'} 아님(손 다시 그림 전)`, timeout: 2000 }).toBe(on ? true : 0);
  await redraw(page);
  return { errs, layer: await layerRowBadges(page, 's1'), panel: await badges(page, '#panel-right .prop-block-label') };
}
test('R7 [빨] 섹션 F 키 기능 끔 = 레이어·우측패널 F 딱지 0', async ({ page }) => {
  const r = await both(page, false);
  expect({ layer: r.layer, panel: r.panel }, `#264 R7 끈 뒤 딱지 남음(레이어 ${JSON.stringify(r.layer)} · 패널 ${JSON.stringify(r.panel)})`).toEqual({ layer: [], panel: [] });
  expect(r.errs, r.errs.join(' | ')).toEqual([]);
});
test('R7C [대조] 켬(같은 설정 길) = 딱지 보임', async ({ page }) => {
  const r = await both(page, true);
  expect({ layer: r.layer, panel: r.panel }, '[대조] 켠 채 딱지 F1').toEqual({ layer: ['F1'], panel: ['F1'] });
  expect(r.errs, r.errs.join(' | ')).toEqual([]);
});
