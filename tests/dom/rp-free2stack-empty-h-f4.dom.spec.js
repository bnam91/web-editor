/* rp-free2stack-empty-h-f4.dom.spec.js — 빈 Freeform 프레임 → Stack 변환이 높이 520 을 지킨다(지디 · 현빈 · 0.9.15 작음 · 바탕 train 41f2bde97 · 고칠 손 f7 · 시험만)
 *   장면 = 빈 Freeform 프레임(자식 0 · style height 520 · min-height 520 · data-height 520) · 변환 = Mode «Stack» 칩 진짜 누름(#ss-to-stack-btn → prop-frame.js _convertFreeLayoutToStack)
 *   R1 [빨] 변환 뒤 style.minHeight 520px · data-height 520 · style.height 비움 · 그려진 높이 ≥ 520(지금 = 셋 다 지움 → 붕괴)
 *   R2 [빨] ⌘Z 한 번 = Free 520 처음 그대로(free · height · minHeight · data-height)
 *   R3 [빨] 변환 뒤 스택 바(.ss-stack-bar) 진짜 끌기 +80(캔버스 px) = min-height 600px
 *   K  [지킴] 콘텐츠 든 Free 프레임 변환 = 지금 꼴 그대로(프레임 style·data 키 + 자식 style — train 값 박음) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showComp, rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, { content = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(document.querySelectorAll('#canvas .frame-block')); window.addFrameBlock(); const fr = [...document.querySelectorAll('#canvas .frame-block')].find((e) => !b.has(e) && !e.dataset.textFrame); fr.id = 'mF';
    window.deselectAll(); window.selectBlock?.('mF'); window.showFrameProperties?.(fr); });
  await f2(page);
  if (await page.evaluate(() => document.getElementById('mF').dataset.freeLayout !== 'true')) { await (await showComp(page, '#ss-to-free-btn', { what: 'Freeform 칩' })).click(); await f2(page); await rpTab(page, 'design'); }
  await page.evaluate((content) => {
    const fr = document.getElementById('mF');
    [...fr.children].filter((k) => !k.classList.contains('frame-resize-handle')).forEach((k) => k.remove());
    if (content) { window._activeFrame = fr; window.addTextBlock?.(); window._activeFrame = null; }
    fr.style.height = '520px'; fr.style.minHeight = '520px'; fr.dataset.height = '520';
    window.pushHistory?.('장면');
    window.deselectAll(); window.selectBlock?.('mF'); window.showFrameProperties?.(fr);
  }, content);
  await f2(page);
  return errs;
}
const st = (page) => page.evaluate(() => { const f = document.getElementById('mF'); return { free: f.dataset.freeLayout === 'true', height: f.style.height, minHeight: f.style.minHeight, dataH: f.dataset.height ?? null, drawn: f.offsetHeight }; });
const toStack = async (page) => { await (await showComp(page, '#ss-to-stack-btn', { what: 'Stack 칩' })).click(); await f2(page); await rpTab(page, 'design'); };
test('R1 [빨] 빈 Freeform 520 → Stack = min-height 520 · data-height 520 · height 비움 · 안 무너짐', async ({ page }) => {
  const errs = await scene(page);
  const s0 = await st(page);
  expect(s0, '[전제] 빈 Freeform 520').toMatchObject({ free: true, height: '520px', minHeight: '520px', dataH: '520' });
  await toStack(page);
  const s1 = await st(page);
  console.log('[R1]', JSON.stringify({ s0, s1 }));
  expect(s1.free, '[전제] Stack 으로 바뀜').toBe(false);
  expect({ minHeight: s1.minHeight, dataH: s1.dataH, height: s1.height, keep: s1.drawn >= 520 }, 'R1 ★변환 뒤 높이 520 유지').toEqual({ minHeight: '520px', dataH: '520', height: '', keep: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('R2 [빨] ⌘Z 한 번 = Free 520 처음 그대로', async ({ page }) => {
  await scene(page);
  const s0 = await st(page);
  await toStack(page);
  await page.evaluate(() => { document.activeElement?.blur?.(); });
  await page.keyboard.press('Meta+z'); await f2(page);
  const s2 = await st(page);
  console.log('[R2]', JSON.stringify({ s0, s2 }));
  expect({ ...s2, drawn: undefined }, 'R2 ★⌘Z 한 번 = 처음').toEqual({ ...s0, drawn: undefined });
});
test('R3 [빨] 변환 뒤 스택 바 진짜 끌기 +80 = min-height 600px', async ({ page }) => {
  await scene(page);
  await toStack(page);
  await page.evaluate(() => { window.deselectAll(); window.selectBlock?.('mF'); window.showFrameProperties?.(document.getElementById('mF')); });
  await f2(page);
  const bar = page.locator('.ss-stack-bar.ss-sel').first();
  await expect(bar, '[전제] 고른 스택 프레임 바').toBeVisible();
  const z = await page.evaluate(() => { const f = document.getElementById('mF'); return f.getBoundingClientRect().height / f.offsetHeight; });
  const bb = await bar.boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(x, y + (80 * z * i) / 8);
  await page.mouse.up(); await f2(page);
  const s3 = await st(page);
  console.log('[R3]', JSON.stringify({ z, s3 }));
  expect(s3.minHeight, 'R3 ★바 +80 = 600').toBe('600px');
});
test('K [지킴] 콘텐츠 든 Free 프레임 변환 = 지금 꼴 그대로', async ({ page }) => {
  await scene(page, { content: true });
  const n = await page.evaluate(() => document.querySelectorAll('#mF > :not(.frame-resize-handle)').length);
  expect(n, '[전제] 자식 하나').toBe(1);
  await toStack(page);
  const k = await page.evaluate(() => { const f = document.getElementById('mF'); const keys = Object.keys(f.dataset).filter((x) => !/id$/i.test(x)).sort().map((x) => `${x}=${f.dataset[x]}`);
    return { style: f.getAttribute('style'), keys, kids: [...f.children].filter((k) => !k.classList.contains('frame-resize-handle')).map((k) => k.getAttribute('style')) }; });
  console.log('[K]', JSON.stringify(k));
  expect(k, 'K ★콘텐츠 든 프레임 변환 꼴 바뀜').toEqual(K_WANT);
});
const K_WANT = null;   // ← train 41f2bde97 값 박음(첫 판)
