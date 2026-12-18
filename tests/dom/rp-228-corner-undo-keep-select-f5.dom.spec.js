/* rp-228-corner-undo-keep-select-f5.dom.spec.js — #228 빨(범위 · 지디 · 탑 261217 · f5 시험 손 · train 727b86a9c 위 · 앱 0 · 고칠 손 f7)
 *   근거 = 실앱 미카사 s192c(허브 mikasa/r246-727b86a9c · 246b-a1/a2-z1.png): 새 프레임 · 모서리 따로 켬 → nw 손잡이 끌기 → ⌘Z 한 번 = 고름 풀림 · 패널 머리 Page
 *   장면 = rp-246 꼴(새 프레임 400×300 · #ss-corners 켬 · 캔버스 nw 반경 손잡이 30px 끌기)
 *   ★⌘Z 한 번 뒤 = 프레임 .selected 남음 · 패널 머리(.prop-block-id) = 그 프레임 id(Page 아님)
 *   [전제] 끌기 뒤 ⌘Z 전 = 고름·머리 둘 다 프레임 · 고정 대기 0(rAF · 조건) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const pre = new Set(sec.querySelectorAll('.frame-block')); window.addFrameBlock();
    const f = [...sec.querySelectorAll('.frame-block')].find((e) => !pre.has(e) && !e.dataset.textFrame);
    window.updateFrameBlock?.(f.id, { width: 400, height: 300 });
    window.deselectAll(); window.applyZoom?.(100); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); window.showFrameHandles?.(f); window.clearHistory?.();
    return f.id;
  });
  return { errs, id };
}
const corners = (page, id) => page.evaluate((i) => { const f = document.getElementById(i); const cs = getComputedStyle(f);
  return { ds: ['radiusTl', 'radiusTr', 'radiusBr', 'radiusBl'].map((k) => f.dataset[k] ?? null), one: f.dataset.radius ?? null,
    css: [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius] }; }, id);
async function dragNW(page, d = 30) {
  const h = await page.evaluate(() => { const e = [...document.querySelectorAll('#ss-handles-overlay .ss-radius-handle.nw, .ss-radius-handle.nw')].find((x) => x.getClientRects().length); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  expect(h, '[전제] nw 반경 손잡이 보임').not.toBe(null);
  await page.mouse.move(h.x, h.y); await page.mouse.down(); await page.mouse.move(h.x + d, h.y + d, { steps: 6 }); await page.mouse.up(); await raf(page);
}

const state = (page, id) => page.evaluate((i) => ({ sel: !!document.getElementById(i)?.classList.contains('selected'),
  head: (document.querySelector('#panel-right .prop-block-id')?.innerText || document.querySelector('#panel-right .prop-block-label')?.innerText || '').trim().slice(0, 60) }), id);
test('#228 ★모서리 따로 켬 · nw 끌기 · ⌘Z 한 번 = 프레임 고름·패널 머리 그대로', async ({ page }) => {
  const { errs, id } = await scene(page);
  const btn = page.locator('#panel-right #ss-corners'); await btn.scrollIntoViewIfNeeded(); await btn.click(); await raf(page);
  await page.evaluate((i) => { window.showFrameHandles?.(document.getElementById(i)); }, id); await raf(page);
  await dragNW(page);
  const s0 = await state(page, id);
  expect(s0, '[전제] 끌기 뒤 = 프레임 고름 · 머리에 프레임 id').toEqual({ sel: true, head: expect.stringContaining(id) });
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate((i) => { const f = document.getElementById(i); return f ? f.dataset.radiusTl ?? f.dataset.radius ?? '' : 'gone'; }, id), { message: '[전제] ⌘Z 먹음(왼위 반경 되돌림 또는 키 걷힘)' }).not.toBe('gone');
  await raf(page);
  const s1 = await state(page, id);
  expect.soft(s1, `★⌘Z 뒤 = 프레임 고름 · 머리 그 프레임(지금 ${JSON.stringify(s1)})`).toEqual({ sel: true, head: expect.stringContaining(id) });
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
