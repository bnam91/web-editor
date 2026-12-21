/* ng-373b-scratch-drop-frame-empty-red.dom.spec.js — #373 곁(번호 대성 곧) «칸 밖 틀 빈 곳 스크래치 놓기 = 그 틀 자식» 빨 먼저(intel-탑-b-245 · 탑-b 261219 · 지디 OK · 바탕 ng 9c80d0e53 · 앱 0)
 *   지금 = canvas-scratch-drop 케이스 B: rowLike(.frame-block 포함) 위면 inner = 섹션 몸 → 섹션 흐름에 새 에셋(틀 밖)
 *   장면 = 섹션 하나 · 칸 없는 자유 배치 프레임 G(꽉 폭 · 높이 400 · 빈) · 스크래치 그림(섹션 오른쪽 빈 데 · 차림만 앱 함수) → G 빈 가운데로 진짜 끌어 놓기
 *     [전제] 놓는 점 맨 위 = G(빈 자리) · 스크래치 그림 누를 수 있음 · 놓기 전 가이드 뜸(아밍)
 *   R1 새 에셋 하나 · 부모 틀 = G(섹션 몸 직속 0)
 *   R2 (지디 #406 (ㄱ) 261219) 새 그리드 호스트 위 패딩(오른 칸 01 위) 놓기 = 가장 가까운 칸 01 안
 *   R3 (같은 판) 거터 가운데(두 칸 같은 거리) 놓기 = 앞(왼) 칸 00 안
 *   R4 (지디 #406 «가장 안쪽 틀» · 샤샤 가벼움 · 탑-b 261220) 바깥 사용자 틀 G(자유 · 안 고름) 안 안쪽 사용자 틀 I(빈 · 절대 자리) 빈 곳 놓기 = 새 에셋 I 자식(바깥 G 아님 · Figma = 점 아래 가장 안쪽)
 *   R5 (샤샤 · 탑-b 261220) 안 고른 바깥 사용자 틀 G 안 «부품 틀» 빈 곳 놓기 = 새 에셋 G 자식(부품 속 0 · G 밖 0) — ① 배너 프리셋 frame_8(속에 표식 없는 frame 있음) ② 버즈(속 틀 없음)
 *   R6 (미카사3 실앱 · 탑-b 261220) G 안 버즈(부품) 위 놓기 = 새 에셋 가운데 = 놓은 점 ±4(지금 윗변 = 점 · 50px 아래)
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
/* R4 — 가장 안쪽 사용자 틀(안 고른 바깥 틀이 속 포인터를 막아도) */
test('R4 ★바깥 틀 G 안 안쪽 틀 I 빈 곳 놓기 = 새 에셋 I 자식', async ({ page }) => {
  const s = await scene(page);
  const iid = await page.evaluate(({ gid, sid }) => {
    const G = document.getElementById(gid), S = document.getElementById(sid), c = document.getElementById('canvas');
    const bf = new Set(c.querySelectorAll('.frame-block')); window.deselectAll(); window.selectSection(S); window._activeFrame = null; window.addFrameBlock();
    const I = [...c.querySelectorAll('.frame-block')].find((e) => !bf.has(e) && !e.dataset.textFrame); I.id = I.id || 'i406';
    [...I.children].filter((e) => /-block|row/.test(e.className)).forEach((e) => e.remove());
    let u = I; while (u.parentElement && u.parentElement !== G && !u.parentElement.classList.contains('section-inner')) u = u.parentElement;
    G.appendChild(I); if (u !== I && !u.querySelector('[class*="-block"]')) u.remove();
    I.style.position = 'absolute'; I.style.left = '200px'; I.style.top = '100px'; I.style.width = '300px'; I.style.height = '200px';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); window.pushHistory?.();
    return I.id;
  }, s);
  await settle(page);
  const p = await page.evaluate(({ gid, iid }) => { const G = document.getElementById(gid), I = document.getElementById(iid), r = I.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y);
    return { x, y, inG: I.parentElement === G, top: t === G ? 'G' : t === I ? 'I' : (t?.id || String(t?.className).split(' ')[0]), empty: !I.querySelector('[class*="-block"]') }; }, { gid: s.gid, iid });
  expect({ inG: p.inG, empty: p.empty, top: p.top }, `[전제] I = G 직속 · 빈 틀 · 점 맨 위 = G(안 고른 G 가 속 포인터 막음 = 샤샤 꼴) ${JSON.stringify(p)}`).toEqual({ inG: true, empty: true, top: 'G' });
  await realDrop(page, p);
  await expect.poll(async () => (await fresh(page, s)).length, { message: '[전제] 새 에셋 하나', timeout: 5000 }).toBe(1);
  const par = await page.evaluate((iid) => { const e = [...document.querySelectorAll('#canvas .asset-block')].find((a) => !a.dataset.pre), f = e?.parentElement?.closest('.frame-block'); return f?.id === iid ? 'I' : (f?.id || null); }, iid);
  expect(par, 'R4 가장 안쪽 틀 = I').toBe('I');
  expect(s.errs).toEqual([]);
});
/* R5 — 부품 틀(배너 프리셋 · 버즈) 빈 곳 = 바깥 사용자 틀 G 자식 */
async function partDrop(page, kind, opt = {}) {   // R5·R6 한 몸 — 부품(배너/버즈) 빈 곳 진짜 놓기 · 돌려줌 = 장면·점·결과
    const s = await scene(page);
    const cid = await page.evaluate(({ gid, sid, kind }) => {
      const G = document.getElementById(gid), S = document.getElementById(sid), c = document.getElementById('canvas');
      G.style.height = '900px'; G.dataset.height = '900';   // dataset 도 — 부품 넣은 뒤 다시 그림이 dataset(400)으로 되돌림(ngopen 진단 · 아래 글이 점 밑으로 옴)
      const bf = new Set(c.querySelectorAll('.frame-block')); window.deselectAll(); window.selectSection(S); window._activeFrame = null;
      if (kind === 'banner') window.addBannerBlock('frame_8'); else window.addBuzzBlock();
      const C = [...c.querySelectorAll(kind === 'banner' ? '.frame-block[data-banner-preset]' : '.frame-block[data-buzz="1"]')].find((e) => !bf.has(e)); if (!C) return null; C.id = C.id || `c406${kind}`;
      let u = C; while (u.parentElement && u.parentElement !== G && !u.parentElement.classList.contains('section-inner')) u = u.parentElement;
      G.appendChild(C); if (u !== C && !u.querySelector('[class*="-block"]')) u.remove();
      C.style.position = 'absolute'; C.style.left = '40px'; C.style.top = '40px';
      window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); window.pushHistory?.();
      document.querySelectorAll('#canvas .asset-block').forEach((e) => { e.dataset.pre = '1'; });   // 부품이 제 속에 넣은 에셋(배너 frame_8)은 «새 에셋» 셈 밖
      return C.id;
    }, { ...s, kind });
    expect(cid, `[전제] ${kind} 부품 틀 생김`).not.toBe(null);
    await settle(page);
    /* 빈 곳 = 부품 상자 안 · 속 모든 것 상자 밖 · 맨 위 = G(안 고른 G) — 상자를 8×8 로 훑어 첫 점(나눔 수 · 화면 px 견줌 아님) */
    const p = await page.evaluate(({ gid, cid }) => { const G = document.getElementById(gid), C = document.getElementById(cid), r = C.getBoundingClientRect(), kids = [...C.querySelectorAll('*')].map((k) => k.getBoundingClientRect());   // 속 모든 것 상자 밖(버즈 글은 제 블럭 밖으로 넘침)
      const innerFrame = !!C.querySelector('.frame-block:not([data-banner-preset]):not([data-buzz]):not([data-group])');
      for (let j = 1; j < 8; j++) for (let i = 1; i < 8; i++) { const x = r.left + r.width * i / 8, y = r.top + r.height * j / 8;
        if (kids.some((k) => k.width && x >= k.left - 2 && x <= k.right + 2 && y >= k.top - 2 && y <= k.bottom + 2)) continue;
        const t = document.elementFromPoint(x, y); if (t === G) return { x, y, ok: true, innerFrame, inG: C.parentElement === G, r: { left: r.left, top: r.top, width: r.width, height: r.height } }; }
      return { ok: false, innerFrame, inG: C.parentElement === G }; }, { gid: s.gid, cid });
    expect({ ok: p.ok, inG: p.inG, innerFrame: p.innerFrame }, `[전제] 부품 = G 직속 · 빈 곳 점 있음(맨 위 = G) · 속 frame ${kind === 'banner' ? '있음' : '없음'} ${JSON.stringify(p)}`).toEqual({ ok: true, inG: true, innerFrame: kind === 'banner' });
    /* 놓기 = 진짜 끌기 · 가이드(아밍) 뜸은 [전제] 아닌 기대 몫(버즈 빈 곳 = 지금 가이드 0 · 놓아도 아무것도 안 생김 = 빨 꼴 그 자체) */
    /* ngopen 진단(탑-b 261220) — 버즈 판만 끌기 중 캔버스 자동 굴림(+815) → 놓을 점이 G 밖 · 고침 = 놓을 점을 창 가운데 띠로 굴리고 스크래치 장도 같은 높이에 새로 둠 · 끌기 중 scrollTop 무변 [전제] */
    const sp = await page.evaluate(async ({ cid, SRC, rx, ry }) => { const C = document.getElementById(cid); let sc = C.parentElement; while (sc && !(sc.scrollHeight > sc.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      let r = C.getBoundingClientRect(); const y0 = r.top + r.height * ry; if (sc) sc.scrollTop += y0 - innerHeight / 2;
      await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
      r = C.getBoundingClientRect(); const x = r.left + r.width * rx, y = r.top + r.height * ry;
      const S = C.closest('.section-block'), Q = document.getElementById('canvas-scaler').getBoundingClientRect(), z = window._getScale?.() || 1, SR = S.getBoundingClientRect(), W = document.getElementById('canvas-wrap').getBoundingClientRect();
      await window._scratchAddAndSave(SRC, (Math.min(SR.right + 40, W.right - 150) - Q.left) / z, (y - 40 - Q.top) / z, 120);
      return { x, y, st: sc ? sc.scrollTop : null, sel: sc ? (sc.id || sc.className) : null }; }, { cid, SRC: opt.png || PNG2, rx: (p.x - p.r.left) / p.r.width, ry: (p.y - p.r.top) / p.r.height });
    await settle(page);
    if (opt.held) await page.evaluate((u) => { [...document.querySelectorAll('.scratch-item')].pop().querySelector('img').src = u; }, opt.held);   // R6 — 장 img 를 붙잡은 주소로(놓기 뒤 답 · #245 R13 꼴)
    p.x = sp.x; p.y = sp.y;
    const stNow = () => page.evaluate((sel) => { let e = document.getElementById(sel) || document.querySelector('.' + String(sel).split(' ')[0]); return e ? e.scrollTop : null; }, sp.sel);
    const top2 = await page.evaluate(({ gid, x, y }) => document.elementFromPoint(x, y) === document.getElementById(gid), { gid: s.gid, x: p.x, y: p.y });
    expect(top2, '[전제] 놓기 직전 점 맨 위 = G 다시').toBe(true);
    const it = await page.evaluate(() => { const e = [...document.querySelectorAll('.scratch-item')].pop(), r = e?.getBoundingClientRect(); if (!r) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return { x, y, ok: !!h && e.contains(h) }; });
    expect(it?.ok, '[전제] 스크래치 그림 누를 수 있음').toBe(true);
    await page.mouse.move(it.x, it.y); await page.mouse.down(); await page.mouse.move(it.x - 10, it.y + 6, { steps: 3 });
    await page.mouse.move(p.x, p.y, { steps: 20 }); await page.mouse.move(p.x, p.y + 1); await page.mouse.move(p.x, p.y);
    expect(await stNow(), '[전제] 끌기 중 캔버스 굴림 무변').toBe(sp.st);
    const armed = await expect.poll(() => page.evaluate(() => !!document.querySelector('.sp2c-insert-indicator, .sp2c-replace-target, .sp2c-section-target')), { timeout: 3000 }).toBe(true).then(() => true, () => false);
    const pre = opt.beforeUp ? await opt.beforeUp() : null;
    await page.mouse.up();
    if (opt.afterUp) await opt.afterUp();
    if (armed) await expect.poll(async () => (await fresh(page, s)).length, { message: '[전제] 가이드 뜬 놓기 = 새 에셋 하나', timeout: 5000 }).toBe(1);
    const at = await page.evaluate(({ gid, cid }) => { const e = [...document.querySelectorAll('#canvas .asset-block')].find((a) => !a.dataset.pre), f = e?.parentElement?.closest('.frame-block'); return { par: f?.id === gid ? 'G' : (f?.id || null), inC: !!e && document.getElementById(cid).contains(e) }; }, { gid: s.gid, cid });
    return { s, p, armed, at, pre };
}
for (const kind of ['banner', 'buzz']) {
  test(`R5 ★G 안 ${kind === 'banner' ? '배너 프리셋(속 표식 없는 frame 있음)' : '버즈(속 틀 없음)'} 빈 곳 놓기 = 새 에셋 G 자식`, async ({ page }) => {
    const { s, armed, at } = await partDrop(page, kind);
    expect({ armed, ...at }, `R5 ${kind}`).toEqual({ armed: true, par: 'G', inC: false });
    expect(s.errs).toEqual([]);
  });
}
/* R6(미카사3 실앱 · 탑-b 261220 판 ⓑ · #406 곁): G 안 버즈(부품) 위 놓기 = 새 에셋 G 자식(맞음) 이나 자리 = 윗변이 놓은 점(가운데보다 50px 아래 · 틀 바닥 넘침)
   짐작(탑-b) = #245 R13 꼴 «첫 놓기 장 그림 안 풀림(naturalWidth 0 → 기본 높이로 가운데 셈)» · 그 고침(#245 f2dc034bb)은 #245 머지 전이라 ng 에 없음
   장면 = R5 버즈 그대로 + 장 그림 = 새 400×250 PNG · 장 img 를 붙잡은 주소(page.route 가 놓기 뒤에야 답)로 → [전제] 놓는 순간 naturalWidth 0 · 그림 뜬 뒤 가운데 = 놓은 점 ±4 */
const HELD = 'http://held-406.test/img/';
const freshPng = (page) => page.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 250; const g = c.getContext('2d');
  g.fillStyle = `hsl(${Math.floor(Math.random() * 360)},70%,50%)`; g.fillRect(0, 0, 400, 250); return c.toDataURL('image/png'); });
test('R6 ★G 안 버즈(부품) 위 첫 놓기(장 그림 안 풀림) = 그림 뜬 뒤 새 에셋 가운데 = 놓은 점 ±4', async ({ page }) => {
  const held = []; await page.route(HELD + '**', (r) => { held.push(r); });
  const url = await freshPng(page);   // 첫 빈 쪽(about:blank)에서 그림 만듦 — 앱 열기 전
  const { s, p, armed, at, pre } = await partDrop(page, 'buzz', {
    png: url, held: HELD + 'a.png',
    beforeUp: () => page.evaluate(() => [...document.querySelectorAll('.scratch-item')].pop()?.querySelector('img')?.naturalWidth ?? -1),
    afterUp: async () => { held.forEach((r) => r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from(url.split(',')[1], 'base64') })); held.length = 0; },
  });
  expect({ armed, par: at.par, nw0: pre }, '[전제] 가이드 뜬 놓기 · 새 에셋 G 자식 · 놓는 순간 장 img naturalWidth 0').toEqual({ armed: true, par: 'G', nw0: 0 });
  const box = async () => page.evaluate(() => { const e = [...document.querySelectorAll('#canvas .asset-block')].find((a) => !a.dataset.pre); const img = e?.querySelector('img');
    const r = e.getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height, done: !img || (img.complete && img.naturalWidth > 0), top: e.style.top, left: e.style.left }; });
  await expect.poll(async () => { const a = await box(); await settle(page); const b = await box(); return a.done && a.cx === b.cx && a.cy === b.cy && a.h === b.h; }, { message: '[전제] 그림 뜬 뒤 새 에셋 자리 굳음', timeout: 5000 }).toBe(true);
  const g = await box(); const d = { dx: Math.round(g.cx - p.x), dy: Math.round(g.cy - p.y) }; console.log('#406 R6', JSON.stringify({ p: { x: p.x, y: p.y }, g, d }));
  expect(Math.abs(d.dx) <= 4 && Math.abs(d.dy) <= 4, `★R6 그림 뜬 뒤 새 에셋 가운데 = 놓은 점 ±4 ${JSON.stringify({ d, g })}`).toBe(true);
  expect(s.errs).toEqual([]);
});
