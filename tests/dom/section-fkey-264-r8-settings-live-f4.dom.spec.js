/* section-fkey-264-r8-settings-live-f4 — #264 섹션 F 핫키 R8·R8b(네갭 REVIEW-e083b2e77 (나) · 탑 261216 · 앱 0 · 바탕 typo e083b2e77)
 *   R8 [빨] F1 건 뒤 설정 길(window.saveSettings → settings:changed 그대로)로 fkeyHotkeys 끔 → «손 다시 그림 0» 2초 안 레이어·우측패널 딱지 0 · 다시 켬 → 딱지 보임
 *   R8C [대조] 끈 뒤 손 다시 그림(buildLayerPanel + showSectionProperties) → 딱지 0(e083 = 그릴 때 문 있음 · 초)
 *   R8b [빨] 끔 저장된 채 앱 열기 → 첫 화면 딱지 0: settings-store 가 하는 두 줄(window._settings 채움 + settings:ready)을 그대로 흉내
 *     (그 전엔 _settings 비어 기본 켬으로 그림 = 레이어가 settings:ready 보다 먼저 지어지는 꼴) · 진짜 앱 다시 띄움 아님
 *   하네스 electronAPI = 가짜(늘 null) → setSettings 만 «patch 합쳐 돌려주는» main 흉내(saveSettings 몸 그대로) · 기다림 = expect.poll 2초(넘김 = 빨 · 삼킴 0)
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
  await window.saveSettings({ easterEggs: { fkeyHotkeys: on } }); }, on); };
const redraw = async (page) => { await page.evaluate(async () => { window.deselectAll(); window.selectSection(document.getElementById('s1')); window.buildLayerPanel?.(); await window.showSectionProperties(document.getElementById('s1')); document.activeElement?.blur?.(); }); await f2(page); };
const count = (page) => page.evaluate(() => { const n = (sel) => [...document.querySelectorAll(sel)].filter((e) => !e.children.length && /^F[1-9]$/.test(e.textContent.trim()) && e.offsetParent).length; return { layer: n('.layer-section-header *'), panel: n('#panel-right .prop-block-label *') }; });
async function armed(page) {
  const errs = await scene(page);
  await page.keyboard.press('Shift+F1'); await f2(page); await redraw(page);
  expect({ map: await map(page), ...(await count(page)) }, '[전제] 켠 채 ⇧F1 = s1 · 레이어·패널 딱지 하나씩').toEqual({ map: { 1: 's1' }, layer: 1, panel: 1 });
  return errs;
}
test('R8 [빨] 설정 길로 끔 = 손 다시 그림 없이 딱지 0 · 다시 켬 = 딱지 보임', async ({ page }) => {
  const errs = await armed(page);
  await setEgg(page, false);
  expect(await page.evaluate(() => window.isEasterEggEnabled('fkeyHotkeys')), '[전제] 설정 길로 끔').toBe(false);
  await expect.poll(() => count(page), { message: '#264 R8 끈 뒤 2초 안 딱지 0 아님(settings:changed 뒤 다시 그림 없음 · 손 다시 그림 0)', timeout: 2000 }).toEqual({ layer: 0, panel: 0 });
  await setEgg(page, true);
  await expect.poll(() => count(page), { message: '#264 R8 다시 켠 뒤 2초 안 딱지 보임 아님', timeout: 2000 }).toEqual({ layer: 1, panel: 1 });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('R8C [대조] 끈 뒤 손 다시 그림 = 딱지 0', async ({ page }) => {
  const errs = await armed(page);
  await setEgg(page, false); await redraw(page);
  expect(await count(page), '[대조] 끈 뒤 손 다시 그림 = 딱지 0').toEqual({ layer: 0, panel: 0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('R8b [빨] 끔 저장된 채 앱 열기(settings:ready) = 첫 화면 딱지 0', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { localStorage.setItem('section-fkey-map', '{"1":"s1"}'); window._settings = undefined; });   // 첫 설정 읽기 «전»
  await redraw(page);
  expect(await count(page), '[전제] 설정 읽기 전 = 기본 켬으로 그려 딱지 하나씩').toEqual({ layer: 1, panel: 1 });
  await page.evaluate(() => { window._settings = { easterEggs: { fkeyHotkeys: false } }; window.dispatchEvent(new CustomEvent('settings:ready', { detail: window._settings })); });   // settings-store 가 하는 두 줄
  await expect.poll(() => count(page), { message: '#264 R8b 끔 저장 · settings:ready 뒤 2초 안 첫 화면 딱지 0 아님', timeout: 2000 }).toEqual({ layer: 0, panel: 0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});
