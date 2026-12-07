/* frame-grid-9470-mikasa120.dom.spec.js — 미카사 120 덧(/tmp/GRADE-120-ng9470.md) · 다음 판 시트 113 덧 · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   S1 ② 열기 → 저장 → 다시 열기 × 3 = 콘솔 [sanitize] 경고 수 늘지 않음 · 저장 바이트 같음(rebind 한 번 지난 기준 · 지디 ⓐ) — 미카사: 다시 열 때마다 6→8 늘어남(데이터 잃음이면 맨 앞)
 *   S2 ① 자유 배치 프레임 진짜 클릭 고른 채 툴바 «Frame 추가» 진짜 클릭 = 새 프레임이 그 프레임 안 — ⚠옛 동작 판정 뒤 기대 확정(지금 기대 = 안 · 미카사 실측 = 섹션으로 감)
 *   S3 ③ 1440×900 창 · 그리드 고름 · 행 [+](.fg-add[data-axis=row]) 상자 ∩ 하단 툴바(#floating-panel) 상자 = 0 — 미카사 y 861 겹침
 *   ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

test('S1 열기 → 저장 → 다시 열기 × 3 = [sanitize] 경고 수 안 늘어남 · 저장 바이트 같음', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  const warns = []; page.on('console', (m) => { const t = m.text(); if (t.includes('[sanitize]')) warns.push(t.slice(0, 200)); });
  await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addTextBlock('body', { content: '글' }); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addFrameGrid({ cols: 2, rows: 2 }); window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.addFrameBlock();
    window.deselectAll(); window._activeFrame = null;
  });
  await settle(page);
  const reopen = () => page.evaluate(async () => { window.deselectAll(); window._activeFrame = null; const a = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(a)); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return a; });
  await reopen();   // 지디 ⓐ — rebind 한 번 지난 기준
  const counts = [], saves = [];
  for (let i = 0; i < 3; i++) { const before = warns.length; saves.push(await reopen()); counts.push(warns.length - before); }
  const last = await page.evaluate(() => window.serializeProject());
  console.log('[S1] sanitize per reopen = ' + JSON.stringify(counts) + ' · 표본 ' + JSON.stringify(warns.slice(-3)));
  expect({ grows: counts.some((n, i) => i > 0 && n > counts[0]), same: saves[1] === saves[2] && saves[2] === last }, `S1 열 때마다 [sanitize] ${JSON.stringify(counts)} · 표본 ${JSON.stringify(warns.slice(-2))}`).toEqual({ grows: false, same: true });
  expect(errs).toEqual([]);
});
test('S2 자유 배치 프레임 고른 채 툴바 «Frame 추가» = 새 프레임이 그 프레임 안(옛 동작 판정 뒤 확정)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  const fid = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addFrameBlock(); const F = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].pop(); window.updateFrameBlock(F.id, { width: 600, height: 360 });
    F.dataset.freeLayout = 'true'; window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; F.scrollIntoView({ block: 'center', behavior: 'instant' });
    return F.id;
  });
  await settle(page);
  expect(await page.evaluate((id) => document.getElementById(id).dataset.freeLayout === 'true', fid), '[전제] 자유 배치 프레임').toBe(true);
  const r = await waitStableRect(page, `#${fid}`); await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), fid), '[전제] 진짜 클릭 = 프레임 고름').toBe(true);
  const before = await page.evaluate(() => new Set([...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].map((f) => f.id)).size);
  const btn = page.locator('#floating-panel button[onclick^="addFrameBlock"]'); expect(await btn.count(), '[전제] 툴바 Frame 추가').toBe(1);
  const b = await btn.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page);
  const got = await page.evaluate(({ fid, before }) => { const all = [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')]; const nw = all.filter((f) => f.id !== fid).pop(); return { added: all.length > before, inside: !!(nw && document.getElementById(fid).contains(nw)) }; }, { fid, before });
  expect(got, 'S2 새 프레임 = 고른 자유 프레임 안').toEqual({ added: true, inside: true });
  expect(errs).toEqual([]);
});
test('S3 1440×900 · 그리드 고름 · 행 [+] 상자 ∩ 하단 툴바 상자 = 0', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2 }); window.deselectAll(); window._activeFrame = null; return id;
  });
  await settle(page);
  const k = await page.evaluate((host) => { const c = document.getElementById(host).children[0]; const b = c.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, host);
  await page.mouse.click(k.cx, k.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]'));
  const r = await page.evaluate(() => { const a = document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]').getBoundingClientRect(), t = document.getElementById('floating-panel').getBoundingClientRect();
    const ix = Math.max(0, Math.min(a.right, t.right) - Math.max(a.left, t.left)), iy = Math.max(0, Math.min(a.bottom, t.bottom) - Math.max(a.top, t.top));
    return { area: Math.round(ix * iy), add: [a.left, a.top, a.width, a.height].map(Math.round), bar: [t.left, t.top, t.width, t.height].map(Math.round) }; });
  expect(r.area, `S3 [+] ${JSON.stringify(r.add)} · 툴바 ${JSON.stringify(r.bar)}`).toBe(0);
  expect(errs).toEqual([]);
});
