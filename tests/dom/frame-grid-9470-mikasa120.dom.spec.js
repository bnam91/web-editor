/* frame-grid-9470-mikasa120.dom.spec.js — 미카사 120 덧(/tmp/GRADE-120-ng9470.md) · 다음 판 시트 113 덧 · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   S1 ② 열기 → 저장 → 다시 열기 × 3 = 콘솔 [sanitize] 경고 수 늘지 않음 · 저장 바이트 같음(rebind 한 번 지난 기준 · 지디 ⓐ) — 미카사: 다시 열 때마다 6→8 늘어남(데이터 잃음이면 맨 앞)
 *   S2 ① (지디 판정 · H11 설계 옛부터) 자유 배치 프레임 한 번 진짜 클릭 고른 채 툴바 «Frame 추가» = 새 프레임이 그 프레임의 다음 형제(안 아님) · 근거 block-factory.js:498 H11 · drag-utils.js:547 frameTakesInsert
 *   S3 ③ (지디 ⓐ) 창 낮춤(1440×700) · 그리드 아래 끝이 하단 툴바 근처로 오게 스크롤 · 행 [+] ∩ #floating-panel = 0 · [+] 는 호스트 상자 안쪽 · 진짜 클릭이 [+] 를 맞힘(행 +1) — 숨김 아님
 *   S3b 열 [+] ∩ 오른쪽 패널(#panel-right) = 0 · 호스트 안쪽 · 진짜 클릭이 [+] 를 맞힘(열 +1)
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
test('S2 자유 배치 프레임 한 번 클릭 고른 채 툴바 «Frame 추가» = 그 프레임의 다음 형제(H11 · 지디 판정)', async ({ page }) => {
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
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), fid), '[전제] 한 번 진짜 클릭 = 프레임 고름(오브젝트)').toBe(true);
  const before = await page.evaluate(() => [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].map((f) => f.id));
  const btn = page.locator('#floating-panel button[onclick^="addFrameBlock"]'); expect(await btn.count(), '[전제] 툴바 Frame 추가').toBe(1);
  const b = await btn.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page);
  const got = await page.evaluate(({ fid, before }) => { const F = document.getElementById(fid); const nw = [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].find((f) => !before.includes(f.id));
    return { added: !!nw, inside: !!(nw && F.contains(nw)), nextSibling: !!(nw && F.nextElementSibling && (F.nextElementSibling === nw || F.nextElementSibling.contains(nw))) }; }, { fid, before });
  expect(got, 'S2 새 프레임 = 고른 자유 프레임의 다음 형제').toEqual({ added: true, inside: false, nextSibling: true });
  expect(errs).toEqual([]);
});

/* S3/S3b 공통: 그리드 진짜 클릭 고름 → [+] 상자 ∩ 막는 상자 = 0 · [+] 중심 = 호스트 상자 안 · 그 점 elementFromPoint = [+] · 진짜 클릭 = 축 트랙 +1 */
async function plusCheck(page, host, axis, blocker) {
  const k = await page.evaluate((host) => { const c = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x)); const b = c.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, host);
  await page.mouse.click(k.cx, k.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  await page.waitForFunction((ax) => !!document.querySelector(`#ss-handles-overlay .fg-add[data-axis="${ax}"]`), axis);
  const r = await page.evaluate(({ host, axis, blocker }) => { const el = document.querySelector(`#ss-handles-overlay .fg-add[data-axis="${axis}"]`), a = el.getBoundingClientRect(), t = document.querySelector(blocker).getBoundingClientRect(), h = document.getElementById(host).getBoundingClientRect();
    const ix = Math.max(0, Math.min(a.right, t.right) - Math.max(a.left, t.left)), iy = Math.max(0, Math.min(a.bottom, t.bottom) - Math.max(a.top, t.top));
    const cx = a.left + a.width / 2, cy = a.top + a.height / 2, hit = document.elementFromPoint(cx, cy);
    const n = () => JSON.parse(document.getElementById(host).dataset[axis === 'row' ? 'gridRows' : 'gridCols'] || '[]').length;
    return { area: Math.round(ix * iy), inHost: cx >= h.left && cx <= h.right && cy >= h.top && cy <= h.bottom, hits: !!(hit && (hit === el || el.contains(hit))), n0: n(), cx, cy,
      add: [a.left, a.top, a.width, a.height].map(Math.round), bar: [t.left, t.top, t.width, t.height].map(Math.round), host: [h.left, h.top, h.right, h.bottom].map(Math.round) }; }, { host, axis, blocker });
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  const n1 = await page.evaluate(({ host, axis }) => JSON.parse(document.getElementById(host).dataset[axis === 'row' ? 'gridRows' : 'gridCols'] || '[]').length, { host, axis });
  return { r, grew: n1 === r.n0 + 1 };
}
async function gridScene(page, vp) {
  await page.setViewportSize(vp);
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2 }); window.deselectAll(); window._activeFrame = null; return id;
  });
  await settle(page);
  return { errs, host };
}

test('S3 창 1440×700 · 그리드 아래 끝 = 하단 툴바 근처 · 행 [+] ∩ 하단 툴바 = 0 · 호스트 안쪽 · 진짜 클릭 맞힘', async ({ page }) => {
  const { errs, host } = await gridScene(page, { width: 1440, height: 700 });
  const near = await page.evaluate((host) => { const h = document.getElementById(host), t = document.getElementById('floating-panel').getBoundingClientRect();
    const sc = h.closest('#canvas-wrap, .canvas-wrap') || document.scrollingElement; const want = h.getBoundingClientRect().bottom - (t.top + 6); sc.scrollTop += want;   // 호스트 아래 끝 = 툴바 위 끝 + 6
    const b = h.getBoundingClientRect(); return { hb: Math.round(b.bottom), tt: Math.round(t.top), tb: Math.round(t.bottom) }; }, host);
  await settle(page);
  expect(Math.abs(near.hb - near.tt) <= 40, `[전제] 호스트 아래 끝이 툴바 근처 ${JSON.stringify(near)}`).toBe(true);
  const { r, grew } = await plusCheck(page, host, 'row', '#floating-panel');
  expect({ area: r.area, inHost: r.inHost, hits: r.hits, grew }, `S3 [+] ${JSON.stringify(r.add)} · 툴바 ${JSON.stringify(r.bar)} · 호스트 ${JSON.stringify(r.host)}`).toEqual({ area: 0, inHost: true, hits: true, grew: true });
  expect(errs).toEqual([]);
});
test('S3b 호스트 오른쪽 끝 = 오른쪽 패널 근처 · 열 [+] ∩ #panel-right = 0 · 호스트 안쪽 · 진짜 클릭 맞힘', async ({ page }) => {
  const { errs, host } = await gridScene(page, { width: 1440, height: 900 });
  const near = await page.evaluate(async (host) => { const p = document.getElementById('panel-right').getBoundingClientRect(); let z = 100, b;
    for (; z <= 300; z += 10) { window.applyZoom?.(z); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); b = document.getElementById(host).getBoundingClientRect(); if (b.right >= p.left - 10) break; }
    document.getElementById(host).scrollIntoView({ block: 'center', behavior: 'instant' }); b = document.getElementById(host).getBoundingClientRect();
    return { z, hr: Math.round(b.right), pl: Math.round(p.left) }; }, host);
  await settle(page);
  expect(near.hr >= near.pl - 10, `[전제] 호스트 오른쪽 끝이 오른쪽 패널 근처·밑 ${JSON.stringify(near)}`).toBe(true);
  const { r, grew } = await plusCheck(page, host, 'col', '#panel-right');
  expect({ area: r.area, inHost: r.inHost, hits: r.hits, grew }, `S3b [+] ${JSON.stringify(r.add)} · 패널 ${JSON.stringify(r.bar)} · 호스트 ${JSON.stringify(r.host)}`).toEqual({ area: 0, inHost: true, hits: true, grew: true });
  expect(errs).toEqual([]);
});

/* S3c — 미카사 121 120 ③ 덧(실앱 5px 겹침) · 네갭 87f80641c·2330620a9 구멍 = [+] 처음 자리가 툴바 «밖»(아래)이라 막는 상자 목록에 안 듦 · 대성 261208 · 바탕 688a01057
   줌 150% · 호스트 아래 끝이 하단 툴바 아래 끝보다 아래(호스트 위 끝은 툴바 위 끝보다 위) → 행 [+] ∩ #floating-panel = 0 · 호스트 안 · 진짜 클릭 맞힘(행 +1) */
test('S3c 줌 150% · 그리드 아래 끝 > 하단 툴바 아래 끝 · 행 [+] ∩ 하단 툴바 = 0 · 호스트 안쪽 · 진짜 클릭 맞힘', async ({ page }) => {
  const { errs, host } = await gridScene(page, { width: 1440, height: 900 });
  const near = await page.evaluate(async (host) => {
    window.applyZoom?.(150); const h = document.getElementById(host);
    h.dataset.gridRows = JSON.stringify([{ s: '240px' }, { s: '240px' }]); window.applyFrameGrid(h);   // 차림 — 줌 150 에서 툴바 위·아래 끝을 다 걸칠 높이
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const t = document.getElementById('floating-panel').getBoundingClientRect();
    const sc = h.closest('#canvas-wrap, .canvas-wrap') || document.scrollingElement; sc.scrollTop += h.getBoundingClientRect().bottom - (t.bottom + 40);   // 호스트 아래 끝 = 툴바 아래 끝 + 40
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const b = h.getBoundingClientRect(); return { ht: Math.round(b.top), hb: Math.round(b.bottom), tt: Math.round(t.top), tb: Math.round(t.bottom), vh: innerHeight };
  }, host);
  await settle(page);
  expect({ below: near.hb > near.tb, topAbove: near.ht < near.tt - 60 }, `[전제] 호스트 아래 끝 > 툴바 아래 끝 · 위 끝은 툴바 위 ${JSON.stringify(near)}`).toEqual({ below: true, topAbove: true });
  const { r, grew } = await plusCheck(page, host, 'row', '#floating-panel');
  expect({ area: r.area, inHost: r.inHost, hits: r.hits, grew }, `S3c [+] ${JSON.stringify(r.add)} · 툴바 ${JSON.stringify(r.bar)} · 호스트 ${JSON.stringify(r.host)}`).toEqual({ area: 0, inHost: true, hits: true, grew: true });
  expect(errs).toEqual([]);
});
