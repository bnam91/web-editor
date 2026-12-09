/* rpqa-asks-a3 — 0.9.14 우측패널 검수 판정 A3(지디 261128) «고르는 줄 = Type 띠 맨 위 · select 또는 칩 한 줄»
 *   K1 frame free/stack(g3#13) — Type 띠 첫 줄 = 칩 한 줄(Free|Stack · 지금 모드 눌림) · 누를 칩만 옛 id · Layout 엔 모드 줄 0
 *   K2 mockup 기기(g3#21) — Type 띠 첫 줄 = select · 바꾸면 이 블럭 dataset.device · ⌘Z 한 칸
 *   K3 cert 격자(g4#21) — 격자 고르기(#crt-grid-picker) = Type 띠 · Layout 엔 없음
 *   K4 count 프리셋(g2#4) — Type 띠 첫 줄 = select(#stk-count-presets)
 *   K5 modal 형태(g3#18) — 이미 맞음(Type 띠 첫 줄 = select #mdl-variant) · 지킴
 */
const { test, expect } = require('@playwright/test');
const { rpTabFor } = require('./_comp-tab.js');
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');

async function scene(page, mk, sel) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (mk) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection();
    window.deselectAll?.(); window.selectSection(sec);
    await new Function(`return (async () => { ${mk} })()`)();
  }, mk);
  await page.waitForSelector(sel, { state: 'attached', timeout: 5000 });
  return errs;
}
/* Type 띠 첫 «고르는» 요소(select · 칩 묶음 · 격자) */
const firstPick = (page) => page.evaluate(() => document.querySelector('#panel-right .prop-section[data-sec="kind"] .prop-sec-body')?.querySelector('select, .prop-type-group, .grid-picker')?.id || null);
const secOf = (page, id) => page.evaluate((id) => document.getElementById(id)?.closest('.prop-section[data-sec]')?.dataset.sec || null, id);

test('A3 K1 frame — Free|Stack 칩 = Type 띠 첫 줄 · Layout 엔 없음', async ({ page }) => {
  const errs = await scene(page, "window.addFrameBlock(); const f = [...document.querySelectorAll('#canvas .frame-block')].pop(); window.selectBlock?.(f.id); window.showFrameProperties(f);", '#ss-to-stack-btn, #ss-to-free-btn');
  expect(await firstPick(page)).toBe('ss-layout-mode');
  const r = await page.evaluate(() => { const g = document.getElementById('ss-layout-mode'); return { n: g.querySelectorAll('.prop-type-btn').length, on: g.querySelectorAll('.prop-type-btn.active').length, live: g.querySelectorAll('#ss-to-stack-btn, #ss-to-free-btn').length }; });
  expect(r).toEqual({ n: 2, on: 1, live: 1 });
  expect(await page.evaluate(() => !!document.querySelector('#panel-right .prop-section[data-sec="layout"] #ss-to-stack-btn, #panel-right .prop-section[data-sec="layout"] #ss-to-free-btn'))).toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A3 K2 mockup 기기 select — 이 블럭 바뀜 · ⌘Z 한 칸', async ({ page }) => {
  const errs = await scene(page, "await window.addDeviceMockupBlock('iphone', 360); const b = document.querySelector('#canvas .mockup-block'); window.selectBlock?.(b.id); window.showMockupProperties(b); window.clearHistory?.();", '#mkp-device-select, #mkp-change-device-btn');
  expect(await firstPick(page)).toBe('mkp-device-select');
  await rpTabFor(page, '#mkp-device-select');   // ★③ f3 켬(COMP_TAB_FAMILY.f3 · 현빈 13590): 목업 기기 select = Kind 띠 = Component 탭
  await page.selectOption('#mkp-device-select', 'browser');
  const dev = () => page.evaluate(() => document.querySelector('#canvas .mockup-block').dataset.device);
  expect(await dev()).toBe('browser');
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .mockup-block').length), '새 블럭 0').toBe(1);
  await page.evaluate(() => window.undo?.());
  await expect.poll(dev, '⌘Z 한 번').toBe('iphone');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A3 K3 cert 격자 고르기 = Type 띠', async ({ page }) => {
  const errs = await scene(page, "window.addCertBlock();", '#crt-mode');
  if (await page.evaluate(() => document.getElementById('crt-mode').value) !== 'grid') await page.selectOption('#crt-mode', 'grid');
  await rpTabFor(page, '#crt-grid-picker');   // ★기대 바뀜(0d3262457 f6 켬 · 13590)
  await page.waitForSelector('#crt-grid-picker');
  expect(await secOf(page, 'crt-grid-picker')).toBe('kind');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A3 K4 count 프리셋 = Type 띠 첫 줄 select', async ({ page }) => {
  const errs = await scene(page, "window.addStickerBlock({ shape: 'circle' }); const b = [...document.querySelectorAll('#canvas .sticker-block')].pop(); b.dataset.count = '1'; window.renderStickerBlock?.(b); window.selectBlock?.(b.id); window.showStickerProperties(b);", '#stk-count-presets');
  expect(await firstPick(page)).toBe('stk-count-presets');
  expect(await page.evaluate(() => document.getElementById('stk-count-presets').tagName)).toBe('SELECT');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A3 K5 modal 형태 = Type 띠 첫 줄 select(지킴)', async ({ page }) => {
  const errs = await scene(page, "window.addModalBlock({}); const b = [...document.querySelectorAll('#canvas .modal-block')].pop(); window.showModalProperties(b);", '#mdl-variant');
  expect(await firstPick(page)).toBe('mdl-variant');
  expect(errs, errs.join(' | ')).toEqual([]);
});
