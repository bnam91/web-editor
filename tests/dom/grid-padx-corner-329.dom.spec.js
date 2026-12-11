/* grid-padx-corner-329.dom.spec.js — 시트 0.9.14 329 GRID-PAD-EXCLUDE-LOST-ON-CORNER-RESIZE-01(지디 · 대성 261211) · 시험 = 샤샤
 *   옛 그리드 블럭 «좌우 패딩 제외»(dataset.fullBleed) 켠 뒤 캔버스 모서리 손잡이(.grd-overlay-handle.se · overlay-handles.js showGridOverlayResizeHandles)로 크기 조절 → 패딩 제외가 풀리면 안 됨
 *   C1 켬 → 진짜 모서리 끌기(−60 · +30) → fullBleed 'true' 그대로 · 폭 = data-fb-w(★330 21ebe251f «켜진 채 폭 = data-fb-w · 켬 유지» · 그리는 곳 applyBlockFullBleed)
 *   K1 [지킴] 보통 그리드(끔) 같은 끌기 = fullBleed 안 생김 · 음수 마진 0
 * ⛔고정 대기 0 · 공유 하네스 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));

async function scene(page, bleed) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async (bleed) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    const { block } = window.addGridBlock({ cols: 2, rows: 2 });
    block.id = block.id || 'g329';
    if (bleed) { block.dataset.fullBleed = 'true'; window.renderGridBlock(block); }
    window.deselectAll(); window.clearHistory?.();
    block.scrollIntoView({ block: 'center' });
    return block.id;
  }, bleed);
  await frames2(page);
  return { errs, id };
}
const st = (page, id) => page.evaluate((id) => { const b = document.getElementById(id); return { fb: b.dataset.fullBleed || '', fbW: b.dataset.fbW || '', ml: b.style.marginLeft, mr: b.style.marginRight, w: b.style.width, ow: b.offsetWidth }; }, id);
async function cornerDrag(page, id) {
  const r = await waitStableRect(page, '#' + id);
  await page.mouse.click(r.left + 6, r.top + 6); await frames2(page);
  if (!(await page.locator('#ss-handles-overlay .grd-overlay-handle.se').count())) { await page.mouse.click(r.left + 6, r.top + 6); await frames2(page); }
  const h = await waitStableRect(page, '#ss-handles-overlay .grd-overlay-handle.se');
  await page.mouse.move(h.cx, h.cy); await page.mouse.down();
  for (let k = 1; k <= 6; k++) await page.mouse.move(h.cx - 10 * k, h.cy + 5 * k);
  await page.mouse.up(); await frames2(page);
}

test('C1 329 패딩 제외 켠 옛 그리드 모서리 크기 조절 = 패딩 제외 그대로', async ({ page }) => {
  const s = await scene(page, true);
  const a = await st(page, s.id);
  expect({ fb: a.fb, neg: parseFloat(a.ml) < 0 }, `[전제] 켬 = fullBleed · 음수 좌마진 ${JSON.stringify(a)}`).toEqual({ fb: 'true', neg: true });
  await cornerDrag(page, s.id);
  const b = await st(page, s.id);
  expect(b.ow, `[전제] 끌기가 폭을 바꿈 ${a.ow}→${b.ow}`).not.toBe(a.ow);
  expect({ fb: b.fb, fbW: b.fbW, w: b.w.includes(b.ow + 'px') }, `★329 모서리 뒤 패딩 제외 켬 그대로 · 폭 = data-fb-w(★330) ${JSON.stringify(a)} → ${JSON.stringify(b)}`).toEqual({ fb: 'true', fbW: String(b.ow), w: true });
  expect(s.errs).toEqual([]);
});

test('K1 [지킴] 보통 옛 그리드 모서리 크기 조절 = 패딩 제외 안 생김', async ({ page }) => {
  const s = await scene(page, false);
  const a = await st(page, s.id);
  await cornerDrag(page, s.id);
  const b = await st(page, s.id);
  expect(b.ow, `[전제] 끌기가 폭을 바꿈 ${a.ow}→${b.ow}`).not.toBe(a.ow);
  expect({ fb: b.fb === 'true', neg: parseFloat(b.ml) < 0 }, `보통 그리드 ${JSON.stringify(b)}`).toEqual({ fb: false, neg: false });
  expect(s.errs).toEqual([]);
});
