/* ng-373b-scratch-drop-frame-empty-red.dom.spec.js — #373 곁(번호 대성 곧) «칸 밖 틀 빈 곳 스크래치 놓기 = 그 틀 자식» 빨 먼저(intel-탑-b-245 · 탑-b 261219 · 지디 OK · 바탕 ng 9c80d0e53 · 앱 0)
 *   지금 = canvas-scratch-drop 케이스 B: rowLike(.frame-block 포함) 위면 inner = 섹션 몸 → 섹션 흐름에 새 에셋(틀 밖)
 *   장면 = 섹션 하나 · 칸 없는 자유 배치 프레임 G(꽉 폭 · 높이 400 · 빈) · 스크래치 그림(섹션 오른쪽 빈 데 · 차림만 앱 함수) → G 빈 가운데로 진짜 끌어 놓기
 *     [전제] 놓는 점 맨 위 = G(빈 자리) · 스크래치 그림 누를 수 있음 · 놓기 전 가이드 뜸(아밍)
 *   R1 새 에셋 하나 · 부모 틀 = G(섹션 몸 직속 0)
 *   R2 (지디 #406 (ㄱ) 261219) 새 그리드 호스트 위 패딩(오른 칸 01 위) 놓기 = 가장 가까운 칸 01 안
 *   R3 (같은 판) 거터 가운데(두 칸 같은 거리) 놓기 = 앞(왼) 칸 00 안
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
  await page.mouse.move(p.x, p.y, { steps: 20 }); await page.mouse.move(p.x, p.y + 1); await page.mouse.move(p.x, p.y);   /* 흔들기 = y 축만 · 놓는 점 = 정확히 그 점(옛 x+1 = 거터 가운데 1px 비낌 · ngopen 짚음 261219) */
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
/* 지디 #406 (ㄱ) — 거터·패딩 놓기 = 점에서 칸 상자까지 가장 가까운 칸 · 같으면 앞(왼·위) 칸 */
async function gridScene(page) {
  const s = await scene(page);
  const h = await page.evaluate(({ sid, gid }) => {
    const S = document.getElementById(sid), G = document.getElementById(gid); G.remove();
    window.deselectAll(); window.selectSection(S); window._activeFrame = null;
    const host = document.getElementById(window.addFrameGrid({ cols: 2, rows: 1, colGap: 40, rowGap: 16, cellPad: 8 }));
    host.dataset.gridRows = JSON.stringify([{ s: '120px' }]); host.dataset.padX = '30'; host.dataset.padY = '30'; host.style.padding = '30px';
    window.applyFrameGrid(host); window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null;
    host.scrollIntoView({ block: 'center', behavior: 'instant' }); window.clearHistory?.(); window.pushHistory?.();
    return host.id;
  }, s);
  await settle(page);
  return { ...s, host: h };
}
const cellOfNew = (page, host) => page.evaluate((host) => { const e = [...document.querySelectorAll('#canvas .asset-block')].find((a) => !a.dataset.pre), k = e?.parentElement?.closest('.frame-block');
  return k && k.dataset.gridCell === 'true' && k.parentElement?.id === host ? `${k.dataset.gr}${k.dataset.gc}` : (k ? k.id : null); }, host);
const ptGrid = (page, host, where) => page.evaluate(({ host, where }) => { const H = document.getElementById(host), ks = [...H.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => a.dataset.gc - b.dataset.gc), a = ks[0].getBoundingClientRect(), b = ks[1].getBoundingClientRect(), hr = H.getBoundingClientRect();
  const p = where === 'pad' ? { x: b.left + b.width / 2, y: (hr.top + a.top) / 2 } : { x: (a.right + b.left) / 2, y: a.top + a.height / 2 };
  const t = document.elementFromPoint(p.x, p.y);
  return { ...p, inCell: ks.some((k) => { const r = k.getBoundingClientRect(); return p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom; }), inHost: p.x > hr.left && p.x < hr.right && p.y > hr.top && p.y < hr.bottom, top: !!t && (t === H || H.contains(t)), da: Math.hypot(Math.max(a.left - p.x, 0, p.x - a.right), Math.max(a.top - p.y, 0, p.y - a.bottom)), db: Math.hypot(Math.max(b.left - p.x, 0, p.x - b.right), Math.max(b.top - p.y, 0, p.y - b.bottom)) }; }, { host, where });
test('R2 ★새 그리드 호스트 위 패딩(오른 칸 위) 놓기 = 가장 가까운 칸 01', async ({ page }) => {
  const s = await gridScene(page);
  const p = await ptGrid(page, s.host, 'pad');
  expect({ inCell: p.inCell, inHost: p.inHost, top: p.top, nearB: p.db < p.da }, `[전제] 점 = 호스트 패딩 · 칸 밖 · 맨 위 = 호스트 · 오른 칸이 더 가까움 ${JSON.stringify(p)}`).toEqual({ inCell: false, inHost: true, top: true, nearB: true });
  await realDrop(page, p);
  await expect.poll(async () => (await fresh(page, s)).length, { message: '[전제] 새 에셋 하나', timeout: 5000 }).toBe(1);
  expect(await cellOfNew(page, s.host), 'R2 가장 가까운 칸').toBe('01');
  expect(s.errs).toEqual([]);
});
test('R3 ★거터 가운데(같은 거리) 놓기 = 앞(왼) 칸 00', async ({ page }) => {
  const s = await gridScene(page);
  const p = await ptGrid(page, s.host, 'gutter');
  expect({ inCell: p.inCell, inHost: p.inHost, top: p.top, same: Math.abs(p.da - p.db) < 1 }, `[전제] 점 = 거터 가운데 · 칸 밖 · 맨 위 = 호스트 · 두 칸 같은 거리 ${JSON.stringify(p)}`).toEqual({ inCell: false, inHost: true, top: true, same: true });
  await realDrop(page, p);
  await expect.poll(async () => (await fresh(page, s)).length, { message: '[전제] 새 에셋 하나', timeout: 5000 }).toBe(1);
  expect(await cellOfNew(page, s.host), 'R3 같은 거리 = 앞 칸').toBe('00');
  expect(s.errs).toEqual([]);
});
