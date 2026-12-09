/* frame-grid-9470-mikasa120.dom.spec.js — 미카사 120 덧(/tmp/GRADE-120-ng9470.md) · 다음 판 시트 113 덧 · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   S1 ② 열기 → 저장 → 다시 열기 × 3 = 콘솔 [sanitize] 경고 수 늘지 않음 · 저장 바이트 같음(rebind 한 번 지난 기준 · 지디 ⓐ) — 미카사: 다시 열 때마다 6→8 늘어남(데이터 잃음이면 맨 앞)
 *   S2 ① (지디 판정 · H11 설계 옛부터) 자유 배치 프레임 한 번 진짜 클릭 고른 채 툴바 «Frame 추가» = 새 프레임이 그 프레임의 다음 형제(안 아님) · 근거 block-factory.js:498 H11 · drag-utils.js:547 frameTakesInsert
 *   S3 ③ (지디 ⓐ) 창 낮춤(1440×700) · 그리드 아래 끝이 하단 툴바 근처로 오게 스크롤 · 행 [+] ∩ #floating-panel = 0 · [+] 는 호스트 상자 안쪽 · 진짜 클릭이 [+] 를 맞힘(행 +1) — 숨김 아님
 *   S3b 열 [+] ∩ 오른쪽 패널(#panel-right) = 0 · 호스트 안쪽 · 진짜 클릭이 [+] 를 맞힘(열 +1)
 *   ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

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
  expect(Math.abs(near.hb - near.tt) <= near.tb - near.tt, `[전제] 호스트 아래 끝이 툴바 근처(툴바 높이 안 · 화면 px 절댓값 0 · UNIT9 #6 Z3 상대 판정) ${JSON.stringify(near)}`).toBe(true);
  const { r, grew } = await plusCheck(page, host, 'row', '#floating-panel');
  expect({ area: r.area, inHost: r.inHost, hits: r.hits, grew }, `S3 [+] ${JSON.stringify(r.add)} · 툴바 ${JSON.stringify(r.bar)} · 호스트 ${JSON.stringify(r.host)}`).toEqual({ area: 0, inHost: true, hits: true, grew: true });
  expect(errs).toEqual([]);
});
test('S3b 호스트 오른쪽 끝 = 오른쪽 패널 근처 · 열 [+] ∩ #panel-right = 0 · 호스트 안쪽 · 진짜 클릭 맞힘', async ({ page }) => {
  const { errs, host } = await gridScene(page, { width: 1440, height: 900 });
  /* UNIT9 #6(dom-screen-px Z3 · 지디 261210): 화면 px 절댓값(±10 · 배율 300) 대신 상대 판정 — 배율 걸음 목록을 돌고 «근처» = 배율 한 걸음이 늘린 폭 안(자·배율 무관) */
  const near = await page.evaluate(async (host) => { const p = document.getElementById('panel-right').getBoundingClientRect(); const ZS = Array.from({ length: 21 }, (_, k) => k * 10 + 100); let z, b, prevR = null, step = 0;
    for (z of ZS) { window.applyZoom?.(z); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); b = document.getElementById(host).getBoundingClientRect(); if (prevR !== null) step = b.right - prevR; prevR = b.right; if (b.right >= p.left - step) break; }
    document.getElementById(host).scrollIntoView({ block: 'center', behavior: 'instant' }); b = document.getElementById(host).getBoundingClientRect();
    return { z, hr: Math.round(b.right), pl: Math.round(p.left), step: Math.round(step) }; }, host);
  await settle(page);
  expect(near.hr >= near.pl - near.step, `[전제] 호스트 오른쪽 끝이 오른쪽 패널 근처·밑(배율 한 걸음 폭 안 · 상대 판정) ${JSON.stringify(near)}`).toBe(true);
  const { r, grew } = await plusCheck(page, host, 'col', '#panel-right');
  expect({ area: r.area, inHost: r.inHost, hits: r.hits, grew }, `S3b [+] ${JSON.stringify(r.add)} · 패널 ${JSON.stringify(r.bar)} · 호스트 ${JSON.stringify(r.host)}`).toEqual({ area: 0, inHost: true, hits: true, grew: true });
  expect(errs).toEqual([]);
});

/* S3c — 미카사 121 120 ③ 덧(/tmp/GRADE-121-ng9470.md 25행: 줌 150 · 행 [+] y 867~885 · 툴바 828~872 = 5px 겹침) · 네갭 87f80641c·2330620a9 구멍 · 대성 261208 · 바탕 688a01057
   판38 판정: 옛 S3c(호스트 아래 = 툴바 아래 + 40)는 옮겨도 툴바 아래 + 16 = 겹침 0 → 고침 전에도 초록(증명 실패)
   네갭 계산(대성 전달): 행 [+] 처음 y = 호스트 아래 끝 + 6 · 옮김 = 보이는 캔버스 밖이거나 툴바·패널 겹칠 때만 · 옮긴 자리 = min(호스트 아래 끝, 보이는 캔버스 아래 끝) − 24
     · 미카사 = 처음 자리 897 이 보이는 캔버스 밖 → 옮김 → 툴바 안으로(고침 전 툴바는 처음 자리와 안 겹쳐 막는 상자 목록에 안 듦)
   장면: 줌 150 · 호스트 아래 끝 = 툴바 아래 끝 + 16(12~20 창) · [전제] 처음 자리(호스트 아래 + 6) > 툴바 아래 · 처음 자리 + 18 > 보이는 캔버스 아래(옮김 섬) · 옮긴 자리(min − 24)가 툴바 안(고침 전 겹침)
   단언 뜻 그대로: 실제 [+] ∩ 툴바 = 0 · 호스트 안 · 진짜 클릭 맞힘(행 +1) · 누름 점 = 실제 [+] 가운데 */
test('S3c 줌 150% · 호스트 아래 끝 = 툴바 아래 + 16 · [+] 처음 자리 보이는 캔버스 밖(미카사 121 꼴) · 행 [+] ∩ 툴바 = 0 · 호스트 안쪽 · 진짜 클릭 맞힘', async ({ page }) => {
  const { errs, host } = await gridScene(page, { width: 1440, height: 900 });
  /* 판40 차림 고침: hb 938(뜻 888) — 줌 150 은 캔버스 확대 애니메이션 뒤에 높이가 섬 → 줌·높이 먼저 settle 뒤 재고 굴림 · 굴릴 자리 모자람 막으려 섹션 하나 더(아래 여유) · 굴린 뒤 settle 다시 재 한 번 더 맞춤 */
  await page.evaluate(async (host) => { window.applyZoom?.(150); const h = document.getElementById(host); h.dataset.gridRows = JSON.stringify([{ s: '240px' }, { s: '240px' }]); window.applyFrameGrid(h);
    const sec = h.closest('.section-block'); window.deselectAll(); window.selectSection(sec); await window.addSection(); window.deselectAll(); window._activeFrame = null; }, host);
  await settle(page);
  const roll = () => page.evaluate((host) => { const h = document.getElementById(host), t = document.getElementById('floating-panel').getBoundingClientRect(), sc = h.closest('#canvas-wrap, .canvas-wrap') || document.scrollingElement;
    sc.scrollTop += h.getBoundingClientRect().bottom - (t.bottom + 16); }, host);
  await roll(); await settle(page); await roll(); await settle(page);
  const nat = await page.evaluate((host) => { const h = document.getElementById(host), t = document.getElementById('floating-panel').getBoundingClientRect(), sc = h.closest('#canvas-wrap, .canvas-wrap') || document.scrollingElement;
    const hb = h.getBoundingClientRect().bottom, ht = h.getBoundingClientRect().top, cr = sc.getBoundingClientRect(), cvb = cr.top + sc.clientTop + sc.clientHeight;
    const first = hb + 6, moved = Math.min(hb, cvb) - 24;
    return { hb: Math.round(hb), ht: Math.round(ht), tt: Math.round(t.top), tb: Math.round(t.bottom), cvb: Math.round(cvb), first: Math.round(first), moved: Math.round(moved) };
  }, host);
  await settle(page);
  expect({ hbWin: nat.hb - nat.tb >= 12 && nat.hb - nat.tb <= 20, firstBelowBar: nat.first > nat.tb, firstOffCanvas: nat.first + 18 > nat.cvb, movedIntoBar: nat.moved < nat.tb && nat.moved + 18 > nat.tt, hostTopAbove: nat.ht < nat.tt - 60 },
    `[전제] 미카사 121 꼴(네갭 계산) ${JSON.stringify(nat)}`).toEqual({ hbWin: true, firstBelowBar: true, firstOffCanvas: true, movedIntoBar: true, hostTopAbove: true });
  const { r, grew } = await plusCheck(page, host, 'row', '#floating-panel');
  expect({ area: r.area, inHost: r.inHost, hits: r.hits, grew }, `S3c [+] ${JSON.stringify(r.add)} · 툴바 ${JSON.stringify(r.bar)} · 호스트 ${JSON.stringify(r.host)} · 계산 ${JSON.stringify(nat)}`).toEqual({ area: 0, inHost: true, hits: true, grew: true });
  expect(errs).toEqual([]);
});

/* F5c — 지디 F5 덧(대성 261208 · 네갭 안 OK: 행 [+] 처음 y = max(호스트 아래 + 6, 끝 손잡이 아래 + 4) · 안으로 옮길 땐 그대로 · 열 [+] 손 0) · 바탕 5f3ae5100 · 빨강 먼저
   간격 16 · 줌 100 · 그리드 진짜 클릭 고름 → 끝 경계 손잡이(.fg-gutter-end · row) 가운데 점 elementFromPoint = 그 손잡이(행 [+] 아님) · 그 점 진짜 끌기 = 마지막 행 높이 바뀜 · 행 [+] 진짜 클릭 = 행 +1(지킴) */
test('F5c 간격 16 · 줌 100 · 끝 경계 손잡이 가운데 점 = 손잡이(행 [+] 아님) · 진짜 끌기 = 마지막 행 높이 바뀜 · 행 [+] 진짜 클릭 = 행 +1', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); window.deselectAll(); window._activeFrame = null;
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }); return id;
  });
  await settle(page);
  const k = await page.evaluate((host) => { const c = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x)); const b = c.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, host);
  await page.mouse.click(k.cx, k.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-gutter-end[data-axis="row"]') && !!document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]'));
  const lastRow = () => page.evaluate((host) => { const r = JSON.parse(document.getElementById(host).dataset.gridRows || '[]'); return { n: r.length, last: r[r.length - 1]?.s ?? null }; }, host);
  const g = await page.evaluate(() => { const e = document.querySelector('#ss-handles-overlay .fg-gutter-end[data-axis="row"]'), b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, hit = document.elementFromPoint(x, y);
    const add = document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]');
    return { x, y, end: [b.left, b.top, b.width, b.height].map(Math.round), hitEnd: !!(hit && (hit === e || e.contains(hit))), hitAdd: !!(hit && add && (hit === add || add.contains(hit))), hit: hit ? hit.className : null }; });
  expect({ hitEnd: g.hitEnd, hitAdd: g.hitAdd }, `F5c 끝 손잡이 가운데 점 ${JSON.stringify(g)}`).toEqual({ hitEnd: true, hitAdd: false });
  const r0 = await lastRow();
  await page.mouse.move(g.x, g.y); await page.mouse.down(); await page.mouse.move(g.x, g.y + 10, { steps: 3 }); await page.mouse.move(g.x, g.y + 40, { steps: 10 }); await frames2(page);
  await page.mouse.up(); await frames2(page);
  const r1 = await lastRow();
  expect({ n: r1.n, changed: r1.last !== r0.last }, `F5c 끌기 뒤 마지막 행 ${JSON.stringify(r0)} → ${JSON.stringify(r1)}`).toEqual({ n: r0.n, changed: true });
  // 지킴 — 행 [+] 진짜 클릭 = 행 +1(고름 유지 · 다시 고름은 plusCheck 꼴)
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-add[data-axis="row"]'));
  const add = await waitStableRect(page, '#ss-handles-overlay .fg-add[data-axis="row"]'); await page.mouse.click(add.cx, add.cy); await frames2(page);
  expect((await lastRow()).n, 'F5c [지킴] 행 [+] 진짜 클릭 = 행 +1').toBe(r1.n + 1);
  expect(errs).toEqual([]);
});
