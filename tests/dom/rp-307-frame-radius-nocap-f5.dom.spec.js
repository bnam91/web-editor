/* rp-307-frame-radius-nocap-f5.dom.spec.js — #307 프레임 radius 상한 = Figma(상한 없음 · 그림은 짧은 변 반까지만 둥글게 · 지디) 빨 먼저 · 시험 손 f5 ≠ 고칠 손 s0fill · 앱 0 · train 9074159cd 위
 *   입구 둘(자리 적음): ① 숫자 칸 = js/props/prop-frame.js:701 appearanceSectionHTML radius max: 80 · :1192 wireAppearanceSection radius max: 80
 *                       ② 손잡이 = js/overlay-handles.js:698 `Math.min(cell ? 80 : 200, …)`(프레임 200 · 칸 80)
 *   ★칸에 150·500 = 그 값 그대로 저장(80 으로 안 깎임) · ★반경 손잡이 멀리 끌기 = 200 넘음
 *   그림 «짧은 변 반까지만» = CSS border-radius 가 스스로 깎음(브라우저) — 시험은 값만 잼
 *   [양성대조] 칸 40 = 40 저장 · 손잡이 조금 끌기 = 반경 바뀜 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function frame(page) {
  const id = await page.evaluate(() => { window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection?.(sec); window._activeFrame = null;
    const pre = new Set(document.querySelectorAll('#canvas .frame-block')); window.addFrameBlock(); const f = [...document.querySelectorAll('#canvas .frame-block')].find((e) => !pre.has(e) && !e.dataset.textFrame);
    f.scrollIntoView({ block: 'center' }); return f.id; });
  await raf(page);
  const c = await page.evaluate((i) => { const r = document.getElementById(i).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
  await page.mouse.click(c.x, c.y); await raf(page);
  await page.evaluate((i) => { if (!document.getElementById(i).classList.contains('selected')) { window.deselectAll(); window.selectBlock?.(i); } }, id); await raf(page);
  return id;
}
const rad = (page, id) => page.evaluate((i) => document.getElementById(i).dataset.radius ?? null, id);
async function typeR(page, v) {
  await rpTabFor(page, '#ss-radius-num', 'design');
  const f = page.locator('#ss-radius-num'); await f.scrollIntoViewIfNeeded(); await f.click(); await page.keyboard.press('Meta+a'); await page.keyboard.type(String(v)); await page.keyboard.press('Enter'); await raf(page);
}
const handleAt = (page) => page.evaluate(() => { const h = [...document.querySelectorAll('#ss-handles-overlay .ss-radius-handle')].find((e) => e.getClientRects().length && e.classList.contains('nw'))
  || [...document.querySelectorAll('#ss-handles-overlay .ss-radius-handle')].find((e) => e.getClientRects().length);
  if (!h) return null; const r = h.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, dir: h.dataset.radiusDir || h.className }; });

test('#307 프레임 반경 칸 상한 없음(Figma) · 손잡이 끝 = 짧은 변 반(지디 ⓒ) · [양성대조] 작은 값', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.addSection(); });
  const id = await frame(page);
  /* [양성대조] 칸 40 */
  await typeR(page, 40);
  expect(await rad(page, id), '[양성대조] 칸 40 = 40 저장').toBe('40');
  /* ★칸 150 · 500 */
  await typeR(page, 150);
  const r150 = await rad(page, id), f150 = await page.locator('#ss-radius-num').inputValue();
  await typeR(page, 500);
  const r500 = await rad(page, id);
  console.log('FIELD', JSON.stringify({ r150, f150, r500 }));
  expect.soft(r150, '★칸 150 = 150 저장(80 상한 걷음 · prop-frame.js:701·1192)').toBe('150');
  expect.soft(r500, '★칸 500 = 500 저장(상한 없음)').toBe('500');
  /* 손잡이 — 새 프레임에서(값 0) */
  const id2 = await frame(page);
  const h = await handleAt(page);
  expect(h, '[전제] 프레임 반경 손잡이 보임').not.toBe(null);
  await page.mouse.move(h.x, h.y); await page.mouse.down(); await page.mouse.move(h.x + 12, h.y + 12, { steps: 3 }); await raf(page);
  const small = await rad(page, id2);
  await page.mouse.move(h.x + 900, h.y + 900, { steps: 12 }); await page.mouse.up(); await raf(page);
  const big = parseFloat(await rad(page, id2));
  console.log('HANDLE', JSON.stringify({ h, small, big }));
  expect(small !== null && small !== '0', `[양성대조] 손잡이 조금 끌기 = 반경 바뀜(${small})`).toBe(true);
  /* 기대 갈음(지디 ⓒ · 탑 261216 · s0fill fce8426e6): 손잡이 끌기 끝 = assetRadiusMax(짧은 변 반 · overlay-handles.js:698) · 칸 쳐 넣기·저장 = 상한 0(위 150·500 그대로) */
  const want = await page.evaluate((i) => { const f = document.getElementById(i); return window.assetRadiusMax?.(f.offsetWidth, f.offsetHeight) ?? null; }, id2);
  expect.soft(big, `★손잡이 멀리 끌기 끝 = 짧은 변 반 assetRadiusMax(${want}) · 지금 ${big}`).toBe(want);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
