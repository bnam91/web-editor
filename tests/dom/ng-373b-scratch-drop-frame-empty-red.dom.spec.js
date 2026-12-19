/* ng-373b-scratch-drop-frame-empty-red.dom.spec.js — #373 곁(번호 대성 곧) «칸 밖 틀 빈 곳 스크래치 놓기 = 그 틀 자식» 빨 먼저(intel-탑-b-245 · 탑-b 261219 · 지디 OK · 바탕 ng 9c80d0e53 · 앱 0)
 *   지금 = canvas-scratch-drop 케이스 B: rowLike(.frame-block 포함) 위면 inner = 섹션 몸 → 섹션 흐름에 새 에셋(틀 밖)
 *   장면 = 섹션 하나 · 칸 없는 자유 배치 프레임 G(꽉 폭 · 높이 400 · 빈) · 스크래치 그림(섹션 오른쪽 빈 데 · 차림만 앱 함수) → G 빈 가운데로 진짜 끌어 놓기
 *     [전제] 놓는 점 맨 위 = G(빈 자리) · 스크래치 그림 누를 수 있음 · 놓기 전 가이드 뜸(아밍)
 *   R1 새 에셋 하나 · 부모 틀 = G(섹션 몸 직속 0)
 *   K1 [대조] 섹션 몸 빈 곳(프레임 밖 · G 아래 글 위) 놓기 = 섹션 흐름(옛 그대로)
 *   진짜 마우스 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const PNG2 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (PNG2) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const S = [...c.querySelectorAll('.section-block')].pop(); S.id = S.id || 's373b';
    const bf = new Set(c.querySelectorAll('.frame-block')); window.deselectAll(); window.selectSection(S); window._activeFrame = null; window.addFrameBlock({ fullWidth: true });
    const G = [...c.querySelectorAll('.frame-block')].find((e) => !bf.has(e)); G.id = G.id || 'g373b';
    G.dataset.freeLayout = 'true'; G.style.position = 'relative'; G.style.height = '400px'; [...G.children].filter((e) => /-block|row/.test(e.className)).forEach((e) => e.remove());
    window.deselectAll(); window.selectSection(S); window._activeFrame = null; window.addTextBlock('body', { content: '아래 글' });
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    G.scrollIntoView({ block: 'center', behavior: 'instant' });
    const sc = document.getElementById('canvas-scaler'), z = window._getScale?.() || 1, Q = sc.getBoundingClientRect(), SR = S.getBoundingClientRect(), W = document.getElementById('canvas-wrap').getBoundingClientRect(), gr = G.getBoundingClientRect();
    await window._scratchAddAndSave(PNG2, (Math.min(SR.right + 40, W.right - 150) - Q.left) / z, (gr.top - Q.top) / z, 120);
    window.clearHistory?.(); window.pushHistory?.();
    document.querySelectorAll('#canvas .asset-block').forEach((e) => { e.dataset.pre = '1'; });
    return { sid: S.id, gid: G.id };
  }, PNG2);
  await settle(page);
  return { errs, ...ids };
}
async function realDrop(page, p) {
  const it = await page.evaluate(() => { const e = [...document.querySelectorAll('.scratch-item')].pop(), r = e?.getBoundingClientRect(); if (!r) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return { x, y, ok: !!h && e.contains(h) }; });
  expect(it?.ok, '[전제] 스크래치 그림 누를 수 있음').toBe(true);
  await page.mouse.move(it.x, it.y); await page.mouse.down();
  await page.mouse.move(it.x - 10, it.y + 6, { steps: 3 });
  await page.mouse.move(p.x, p.y, { steps: 20 }); await page.mouse.move(p.x + 1, p.y);
  await expect.poll(() => page.evaluate(() => !!document.querySelector('.sp2c-insert-indicator, .sp2c-replace-target, .sp2c-section-target')), { message: '[전제] 놓기 전 가이드 뜸(아밍)', timeout: 5000 }).toBe(true);
  await page.mouse.up();
}
const fresh = (page, s) => page.evaluate(({ gid, sid }) => [...document.querySelectorAll('#canvas .asset-block')].filter((e) => !e.dataset.pre).map((e) => {
  const fr = e.parentElement?.closest('.frame-block'); return { frame: fr ? (fr.id === gid ? 'G' : fr.id) : null, sec: e.closest('.section-block')?.id === sid }; }), s);

test('R1 ★칸 없는 자유 프레임 빈 곳 놓기 = 새 에셋 그 프레임 안', async ({ page }) => {
  const s = await scene(page);
  const p = await page.evaluate((gid) => { const G = document.getElementById(gid), r = G.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return { x, y, top: t === G }; }, s.gid);
  expect(p.top, '[전제] 놓는 점 맨 위 = G 빈 자리').toBe(true);
  await realDrop(page, p);
  await expect.poll(async () => (await fresh(page, s)).length, { message: '[전제] 새 에셋 하나', timeout: 5000 }).toBe(1);
  expect((await fresh(page, s))[0], 'R1').toEqual({ frame: 'G', sec: true });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 섹션 몸(프레임 밖 · 아래 글 위) 놓기 = 섹션 흐름', async ({ page }) => {
  const s = await scene(page);
  const p = await page.evaluate((gid) => { const G = document.getElementById(gid), t = [...document.querySelectorAll('#canvas .text-block')].find((e) => !G.contains(e)), r = t.getBoundingClientRect(), x = r.left + Math.min(30, r.width / 2), y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return { x, y, top: !!h && !G.contains(h) && !!h.closest('.section-block') }; }, s.gid);
  expect(p.top, '[전제] 놓는 점 = G 밖 섹션 안').toBe(true);
  await realDrop(page, p);
  await expect.poll(async () => (await fresh(page, s)).length, { message: '[전제] 새 에셋 하나', timeout: 5000 }).toBe(1);
  expect((await fresh(page, s))[0].frame === 'G', 'K1 G 밖').toBe(false);
  expect(s.errs).toEqual([]);
});
